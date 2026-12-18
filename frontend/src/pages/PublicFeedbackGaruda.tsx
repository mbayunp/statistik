import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Star, Upload, X, CheckCircle2, Loader2, AlertCircle } from 'lucide-react';
import { API_BASE_URL } from '../config';
import { GARUDA_CATEGORIES, type GarudaCategory } from '../utils/garudaFeedbackConfig';

const PublicFeedbackGaruda: React.FC = () => {
  const [searchParams] = useSearchParams();

  // Field form
  const [category, setCategory] = useState<GarudaCategory | ''>('');
  const [rating, setRating] = useState<number>(0);
  const [queryTopic, setQueryTopic] = useState('');
  const [expectedDataset, setExpectedDataset] = useState('');
  const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
  const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [reporterName, setReporterName] = useState('');
  const [reporterContact, setReporterContact] = useState('');
  const [userRole, setUserRole] = useState('');
  const [consentAccepted, setConsentAccepted] = useState(false);

  // Honeypot anti-spam (tetap kosong untuk pengguna normal)
  const [honeypot, setHoneypot] = useState('');

  // State submit
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedCategoryLabel, setSubmittedCategoryLabel] = useState<string | null>(null);

  const selectedCategoryObj = GARUDA_CATEGORIES.find((c) => c.id === category);
  const needsTopicAndScreenshot = category === 'akurasi_data' || category === 'bug_teknis';
  const needsExpectedDataset = category === 'kelengkapan_dataset';
  const hasContact = reporterContact.trim().length > 0;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(file.type)) {
      setErrorMessage('Screenshot harus berformat JPG, PNG, atau WEBP.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setErrorMessage('Ukuran file screenshot maksimal 2 MB.');
      return;
    }

    setErrorMessage(null);
    setScreenshotFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setScreenshotPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const clearScreenshot = () => {
    setScreenshotFile(null);
    setScreenshotPreview(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!category) {
      setErrorMessage('Silakan pilih kategori masukan terlebih dahulu.');
      return;
    }
    if (message.trim().length < 10) {
      setErrorMessage('Uraian lengkap minimal 10 karakter.');
      return;
    }
    if (hasContact && !consentAccepted) {
      setErrorMessage('Centang persetujuan kontak jika Anda mengisi kontak pelapor.');
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('category', category);
      if (rating > 0) formData.append('rating', String(rating));
      formData.append('message', message.trim());
      if (needsTopicAndScreenshot && queryTopic.trim()) {
        formData.append('query_topic', queryTopic.trim());
      }
      if (needsExpectedDataset && expectedDataset.trim()) {
        formData.append('expected_dataset', expectedDataset.trim());
      }
      if (needsTopicAndScreenshot && screenshotFile) {
        formData.append('screenshot', screenshotFile);
      }
      if (reporterName.trim()) formData.append('reporter_name', reporterName.trim());
      if (reporterContact.trim()) formData.append('reporter_contact', reporterContact.trim());
      if (userRole.trim()) formData.append('user_role', userRole.trim());
      formData.append('consent_accepted', consentAccepted ? '1' : '0');
      formData.append('source_page', searchParams.get('from') || '/feedback-garuda');
      formData.append('app_version', 'v2.3.0');
      if (honeypot) formData.append('website', honeypot);

      const res = await axios.post(`${API_BASE_URL}/api/feedback-garuda`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (res.data?.success) {
        setSubmittedCategoryLabel(selectedCategoryObj?.label || category);
      }
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setErrorMessage(err.response?.data?.message || 'Gagal mengirim masukan. Silakan coba lagi.');
      } else {
        setErrorMessage('Terjadi kesalahan jaringan.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setCategory('');
    setRating(0);
    setQueryTopic('');
    setExpectedDataset('');
    clearScreenshot();
    setMessage('');
    setReporterName('');
    setReporterContact('');
    setUserRole('');
    setConsentAccepted(false);
    setSubmittedCategoryLabel(null);
    setErrorMessage(null);
  };

  if (submittedCategoryLabel) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#001D1E] py-12 px-4 flex items-center justify-center">
        <div className="max-w-lg w-full bg-white dark:bg-[#002B2D] border border-slate-200 dark:border-white/10 rounded-2xl p-6 sm:p-8 text-center shadow-sm">
          <div className="w-12 h-12 rounded-full bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 size={26} />
          </div>
          <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
            Masukan Terkirim
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
            Terima kasih! Masukan Anda terkait <strong>{submittedCategoryLabel}</strong> telah kami terima untuk evaluasi GARUDA AI.
          </p>
          <button
            type="button"
            onClick={handleResetForm}
            className="px-5 py-2.5 rounded-xl bg-brand-primary text-slate-950 font-bold text-xs uppercase tracking-wider hover:opacity-90 transition-opacity cursor-pointer"
          >
            Kirim Masukan Lainnya
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#001D1E] text-slate-900 dark:text-slate-100 py-8 sm:py-12 px-4 transition-colors">
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Saran & Masukan GARUDA AI
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
            Bantu Bidang Penyelenggaraan Statistik Sektoral Diskominfo Kab. Garut meningkatkan kualitas jawaban dan dataset GARUDA AI.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-[#002B2D] border border-slate-200 dark:border-white/10 rounded-2xl p-5 sm:p-7 space-y-6 shadow-xs"
        >
          {/* Honeypot Anti-Spam (Hidden) */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website_hp">Jangan diisi</label>
            <input
              id="website_hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/30 text-rose-700 dark:text-rose-300 text-xs font-medium flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. Kategori (Wajib) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-2.5">
              1. Kategori Masukan <span className="text-rose-500">*</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {GARUDA_CATEGORIES.map((item) => {
                const selected = category === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setCategory(item.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      selected
                        ? 'border-brand-primary bg-brand-primary/10 dark:bg-brand-primary/15 ring-1 ring-brand-primary'
                        : 'border-slate-200 dark:border-white/10 bg-slate-50/70 dark:bg-black/20 hover:border-slate-300 dark:hover:border-white/20'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900 dark:text-white">{item.label}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">{item.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Rating (Opsional, Bintang 1-5) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-2">
              2. Penilaian Pengalaman (Opsional)
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(rating === star ? 0 : star)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label={`Beri rating ${star} bintang`}
                >
                  <Star
                    size={24}
                    className={
                      star <= rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-300 dark:text-slate-600'
                    }
                  />
                </button>
              ))}
              {rating > 0 && (
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 ml-2">
                  {rating} / 5
                </span>
              )}
            </div>
          </div>

          {/* 3. Input Kontekstual Otomatis */}
          {needsTopicAndScreenshot && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Topik / Pertanyaan yang Diajukan ke AI (Opsional)
                </label>
                <input
                  type="text"
                  maxLength={255}
                  placeholder="Contoh: Jumlah penduduk miskin Kab. Garut tahun 2025"
                  value={queryTopic}
                  onChange={(e) => setQueryTopic(e.target.value)}
                  className="w-full bg-white dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brand-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                  Tangkapan Layar / Screenshot (Opsional, maks 2 MB, JPG/PNG/WEBP)
                </label>
                {screenshotPreview ? (
                  <div className="relative inline-block">
                    <img
                      src={screenshotPreview}
                      alt="Pratinjau screenshot"
                      className="max-h-44 rounded-xl border border-slate-200 dark:border-white/10 object-contain"
                    />
                    <button
                      type="button"
                      onClick={clearScreenshot}
                      className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center shadow-sm cursor-pointer"
                      title="Hapus screenshot"
                    >
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <label className="flex items-center justify-center gap-2 p-4 rounded-xl border border-dashed border-slate-300 dark:border-white/20 bg-white dark:bg-[#001D1E] text-xs font-medium text-slate-600 dark:text-slate-300 hover:border-brand-primary cursor-pointer transition-colors">
                    <Upload size={16} />
                    <span>Pilih gambar tangkapan layar...</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={handleFileChange}
                    />
                  </label>
                )}
              </div>
            </div>
          )}

          {needsExpectedDataset && (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-black/20 border border-slate-200 dark:border-white/10">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
                Dataset yang Diharapkan (Opsional)
              </label>
              <input
                type="text"
                maxLength={255}
                placeholder="Contoh: Data Indeks Pembangunan Manusia per Kecamatan 2020–2025"
                value={expectedDataset}
                onChange={(e) => setExpectedDataset(e.target.value)}
                className="w-full bg-white dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brand-primary"
              />
            </div>
          )}

          {/* 4. Uraian Lengkap (Wajib) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200 mb-1.5">
              3. Uraian Lengkap <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={4}
              required
              minLength={10}
              placeholder={
                selectedCategoryObj?.placeholder ||
                'Tuliskan saran, kendala, atau masukan Anda minimal 10 karakter...'
              }
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full bg-slate-50 dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl p-3.5 text-xs sm:text-sm text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:bg-white dark:focus:bg-[#001D1E] focus:border-brand-primary resize-y"
            />
            <div className="text-[11px] text-slate-400 mt-1 text-right">
              {message.trim().length} / min. 10 karakter
            </div>
          </div>

          {/* 5. Identitas Pelapor (Opsional) */}
          <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
              4. Identitas Pelapor (Opsional)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                maxLength={120}
                placeholder="Nama (Opsional)"
                value={reporterName}
                onChange={(e) => setReporterName(e.target.value)}
                className="bg-slate-50 dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brand-primary"
              />
              <input
                type="text"
                maxLength={120}
                placeholder="Email / No. WA (Opsional)"
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                className="bg-slate-50 dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brand-primary"
              />
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="bg-slate-50 dark:bg-[#001D1E] border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-800 dark:text-slate-100 outline-none focus:border-brand-primary cursor-pointer"
              >
                <option value="">Peran (Opsional)</option>
                <option value="ASN / Perangkat Daerah">ASN / Perangkat Daerah</option>
                <option value="Akademisi / Peneliti">Akademisi / Peneliti</option>
                <option value="Mahasiswa / Pelajar">Mahasiswa / Pelajar</option>
                <option value="Masyarakat Umum">Masyarakat Umum</option>
              </select>
            </div>
          </div>

          {/* 6. Persetujuan (Otomatis wajib jika reporter_contact diisi) */}
          <label className="flex items-start gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={consentAccepted}
              onChange={(e) => setConsentAccepted(e.target.checked)}
              required={hasContact}
              className="mt-0.5 w-4 h-4 rounded text-brand-primary border-slate-300 dark:border-white/20 cursor-pointer"
            />
            <span className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Saya menyetujui masukan ini digunakan oleh Diskominfo Kab. Garut untuk evaluasi GARUDA AI
              {hasContact && <span className="text-rose-500 font-bold"> (Wajib jika mengisi kontak)</span>}.
            </span>
          </label>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 px-6 rounded-xl bg-brand-primary hover:opacity-90 text-slate-950 font-black text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-opacity cursor-pointer disabled:opacity-50"
          >
            {isSubmitting && <Loader2 size={16} className="animate-spin" />}
            {isSubmitting ? 'Mengirim Masukan...' : 'Kirim Masukan'}
          </button>
        </form>

      </div>
    </div>
  );
};

export default PublicFeedbackGaruda;
