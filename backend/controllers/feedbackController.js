const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const { logActivity } = require('../utils/logger');

const ALLOWED_CATEGORIES = [
    'akurasi_data',
    'kelengkapan_dataset',
    'ui_ux',
    'bug_teknis',
    'usulan_fitur',
    'lainnya'
];

const ALLOWED_STATUSES = ['baru', 'ditinjau', 'diproses', 'selesai', 'ditolak'];

function removeUploadedFile(file) {
    if (file && file.path && fs.existsSync(file.path)) {
        fs.unlink(file.path, () => {});
    }
}

function buildFilterQuery(query) {
    const conditions = [];
    const params = [];

    if (query.category && ALLOWED_CATEGORIES.includes(query.category)) {
        conditions.push('category = ?');
        params.push(query.category);
    }
    if (query.status && ALLOWED_STATUSES.includes(query.status)) {
        conditions.push('status = ?');
        params.push(query.status);
    }
    if (query.rating && /^[1-5]$/.test(String(query.rating))) {
        conditions.push('rating = ?');
        params.push(Number(query.rating));
    }
    if (query.search && String(query.search).trim()) {
        const like = `%${String(query.search).trim()}%`;
        conditions.push('(message LIKE ? OR query_topic LIKE ? OR expected_dataset LIKE ? OR reporter_name LIKE ? OR reporter_contact LIKE ? OR admin_notes LIKE ?)');
        params.push(like, like, like, like, like, like);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    return { whereClause, params };
}

function csvEscape(val) {
    if (val === null || val === undefined) return '';
    const str = String(val).replace(/\r?\n/g, ' ');
    if (/[",]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

const feedbackController = {
    // 1. POST /api/feedback-garuda (Publik)
    submitFeedback: async (req, res) => {
        try {
            // Cek honeypot tersembunyi untuk anti-spam
            if (req.body.website || req.body.hp_field) {
                removeUploadedFile(req.file);
                return res.status(200).json({ success: true, message: 'Terima kasih atas masukan Anda.' });
            }

            const {
                category,
                rating,
                message,
                query_topic,
                expected_dataset,
                reporter_name,
                reporter_contact,
                user_role,
                consent_accepted,
                source_page,
                app_version
            } = req.body;

            if (!category || !ALLOWED_CATEGORIES.includes(category)) {
                removeUploadedFile(req.file);
                return res.status(400).json({ success: false, message: 'Kategori masukan wajib dipilih dan valid.' });
            }

            const trimmedMessage = String(message || '').trim();
            if (trimmedMessage.length < 10) {
                removeUploadedFile(req.file);
                return res.status(400).json({ success: false, message: 'Uraian masukan minimal 10 karakter.' });
            }

            let parsedRating = null;
            if (rating !== undefined && rating !== null && rating !== '') {
                const num = Number(rating);
                if (!Number.isInteger(num) || num < 1 || num > 5) {
                    removeUploadedFile(req.file);
                    return res.status(400).json({ success: false, message: 'Rating harus berupa angka 1 sampai 5.' });
                }
                parsedRating = num;
            }

            const contactTrimmed = String(reporter_contact || '').trim();
            const consentFlag = consent_accepted === true || consent_accepted === 'true' || consent_accepted === '1' || consent_accepted === 1 ? 1 : 0;
            if (contactTrimmed && consentFlag !== 1) {
                removeUploadedFile(req.file);
                return res.status(400).json({
                    success: false,
                    message: 'Persetujuan pemrosesan kontak wajib dicentang jika mengisi kontak pelapor.'
                });
            }

            const ua = String(req.headers['user-agent'] || '');
            const deviceType = /mobile|android|iphone|ipad|ipod/i.test(ua) ? 'mobile' : 'desktop';
            const cleanSourcePage = String(source_page || req.headers.referer || '/feedback-garuda').slice(0, 120);
            const cleanAppVersion = String(app_version || 'v2.3.0').slice(0, 32);
            const screenshotPath = req.file ? `/uploads/feedback/${req.file.filename}` : null;

            const [result] = await db.execute(
                `INSERT INTO garuda_ai_feedback (
                    category, rating, message, query_topic, expected_dataset, screenshot_path,
                    reporter_name, reporter_contact, user_role, consent_accepted,
                    source_page, app_version, device_type, user_agent
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [
                    category,
                    parsedRating,
                    trimmedMessage,
                    query_topic ? String(query_topic).trim().slice(0, 255) : null,
                    expected_dataset ? String(expected_dataset).trim().slice(0, 255) : null,
                    screenshotPath,
                    reporter_name ? String(reporter_name).trim().slice(0, 120) : null,
                    contactTrimmed ? contactTrimmed.slice(0, 120) : null,
                    user_role ? String(user_role).trim().slice(0, 80) : null,
                    consentFlag,
                    cleanSourcePage,
                    cleanAppVersion,
                    deviceType,
                    ua.slice(0, 255)
                ]
            );

            res.status(201).json({
                success: true,
                message: 'Masukan berhasil dikirim.',
                data: { id: result.insertId, category }
            });
        } catch (error) {
            removeUploadedFile(req.file);
            console.error('Error submitFeedback:', error);
            res.status(500).json({ success: false, message: 'Gagal menyimpan masukan ke server.' });
        }
    },

    // 2. GET /api/feedback-garuda (Admin)
    getAllFeedback: async (req, res) => {
        try {
            const { whereClause, params } = buildFilterQuery(req.query);
            const [rows] = await db.execute(
                `SELECT * FROM garuda_ai_feedback ${whereClause} ORDER BY created_at DESC`,
                params
            );

            const [kpiRows] = await db.execute(`
                SELECT
                    COUNT(*) AS total,
                    ROUND(AVG(rating), 1) AS avg_rating,
                    SUM(CASE WHEN status = 'baru' THEN 1 ELSE 0 END) AS new_count
                FROM garuda_ai_feedback
            `);
            const [topCatRows] = await db.execute(`
                SELECT category, COUNT(*) AS cnt
                FROM garuda_ai_feedback
                GROUP BY category
                ORDER BY cnt DESC
                LIMIT 1
            `);

            const kpiBase = kpiRows[0] || { total: 0, avg_rating: null, new_count: 0 };
            res.status(200).json({
                success: true,
                data: rows,
                kpi: {
                    total: Number(kpiBase.total || 0),
                    avg_rating: kpiBase.avg_rating !== null ? Number(kpiBase.avg_rating) : 0,
                    new_count: Number(kpiBase.new_count || 0),
                    top_category: topCatRows[0]?.category || null
                }
            });
        } catch (error) {
            console.error('Error getAllFeedback:', error);
            res.status(500).json({ success: false, message: 'Gagal memuat data masukan GARUDA AI.' });
        }
    },

    // 3. PATCH /api/feedback-garuda/:id (Admin)
    updateFeedback: async (req, res) => {
        try {
            const { id } = req.params;
            const { status, admin_notes } = req.body;

            if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
                return res.status(400).json({ success: false, message: 'Status tidak valid.' });
            }

            const [existing] = await db.execute('SELECT id, status, admin_notes FROM garuda_ai_feedback WHERE id = ?', [id]);
            if (existing.length === 0) {
                return res.status(404).json({ success: false, message: 'Data masukan tidak ditemukan.' });
            }

            const nextStatus = status !== undefined ? status : existing[0].status;
            const nextNotes = admin_notes !== undefined ? admin_notes : existing[0].admin_notes;

            await db.execute(
                'UPDATE garuda_ai_feedback SET status = ?, admin_notes = ? WHERE id = ?',
                [nextStatus, nextNotes || null, id]
            );

            await logActivity(
                req.user ? req.user.id : null,
                'GARUDA_FEEDBACK',
                'UPDATE',
                `Memperbarui status masukan GARUDA AI #${id} menjadi "${nextStatus}"`
            );

            res.status(200).json({ success: true, message: 'Status & catatan admin berhasil diperbarui.' });
        } catch (error) {
            console.error('Error updateFeedback:', error);
            res.status(500).json({ success: false, message: 'Gagal memperbarui masukan.' });
        }
    },

    // 4. DELETE /api/feedback-garuda/:id (Admin)
    deleteFeedback: async (req, res) => {
        try {
            const { id } = req.params;
            const [rows] = await db.execute('SELECT id, screenshot_path FROM garuda_ai_feedback WHERE id = ?', [id]);
            if (rows.length === 0) {
                return res.status(404).json({ success: false, message: 'Data masukan tidak ditemukan.' });
            }

            const screenshotPath = rows[0].screenshot_path;
            await db.execute('DELETE FROM garuda_ai_feedback WHERE id = ?', [id]);

            if (screenshotPath) {
                const absPath = path.join(__dirname, '..', screenshotPath.replace(/^\/+/, ''));
                if (fs.existsSync(absPath)) {
                    fs.unlink(absPath, () => {});
                }
            }

            await logActivity(
                req.user ? req.user.id : null,
                'GARUDA_FEEDBACK',
                'DELETE',
                `Menghapus masukan GARUDA AI #${id}`
            );

            res.status(200).json({ success: true, message: 'Data masukan berhasil dihapus.' });
        } catch (error) {
            console.error('Error deleteFeedback:', error);
            res.status(500).json({ success: false, message: 'Gagal menghapus masukan.' });
        }
    },

    // 5. GET /api/feedback-garuda/export (Admin CSV)
    exportFeedbackCsv: async (req, res) => {
        try {
            const { whereClause, params } = buildFilterQuery(req.query);
            const [rows] = await db.execute(
                `SELECT id, category, rating, status, message, query_topic, expected_dataset,
                        reporter_name, reporter_contact, user_role, device_type, source_page,
                        app_version, admin_notes, created_at
                 FROM garuda_ai_feedback ${whereClause} ORDER BY created_at DESC`,
                params
            );

            const headers = [
                'ID', 'Kategori', 'Rating', 'Status', 'Uraian', 'Topik Query', 'Dataset Diharapkan',
                'Nama Pelapor', 'Kontak', 'Peran Pengguna', 'Perangkat', 'Halaman Sumber',
                'Versi Aplikasi', 'Catatan Admin', 'Tanggal Masuk'
            ];

            const csvLines = [headers.map(csvEscape).join(',')];
            rows.forEach((r) => {
                csvLines.push([
                    r.id,
                    r.category,
                    r.rating ?? '',
                    r.status,
                    r.message,
                    r.query_topic,
                    r.expected_dataset,
                    r.reporter_name,
                    r.reporter_contact,
                    r.user_role,
                    r.device_type,
                    r.source_page,
                    r.app_version,
                    r.admin_notes,
                    r.created_at ? new Date(r.created_at).toISOString() : ''
                ].map(csvEscape).join(','));
            });

            res.setHeader('Content-Type', 'text/csv; charset=utf-8');
            res.setHeader('Content-Disposition', 'attachment; filename="rekap-feedback-garuda-ai.csv"');
            res.status(200).send('\uFEFF' + csvLines.join('\n'));
        } catch (error) {
            console.error('Error exportFeedbackCsv:', error);
            res.status(500).json({ success: false, message: 'Gagal mengekspor data CSV.' });
        }
    }
};

module.exports = feedbackController;
