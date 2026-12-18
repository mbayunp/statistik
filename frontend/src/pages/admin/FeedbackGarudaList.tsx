import React, { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import {
  MessageSquareText,
  Download,
  Search,
  Star,
  Trash2,
  Eye,
  X,
  Loader2,
  Inbox,
  Monitor,
  Smartphone
} from 'lucide-react';
import { API_BASE_URL } from '../../config';
import {
  GARUDA_CATEGORIES,
  GARUDA_STATUSES,
  getCategoryLabel,
  type GarudaStatus
} from '../../utils/garudaFeedbackConfig';

interface FeedbackRow {
  id: number;
  category: string;
  rating: number | null;
  message: string;
  query_topic: string | null;
  expected_dataset: string | null;
  screenshot_path: string | null;
  reporter_name: string | null;
  reporter_contact: string | null;
  user_role: string | null;
  consent_accepted: number;
  source_page: string | null;
  app_version: string | null;
  device_type: string | null;
  user_agent: string | null;
  status: GarudaStatus;
  admin_notes: string | null;
  created_at: string;
}

interface FeedbackKpi {
  total: number;
  avg_rating: number;
  new_count: number;
  top_category: string | null;
}

const FeedbackGarudaList: React.FC = () => {
  const [rows, setRows] = useState<FeedbackRow[]>([]);
  const [kpi, setKpi] = useState<FeedbackKpi>({
    total: 0,
    avg_rating: 0,
    new_count: 0,
    top_category: null
  });
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [filterCategory, setFilterCategory] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRating, setFilterRating] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal detail
  const [selectedItem, setSelectedItem] = useState<FeedbackRow | null>(null);
  const [editStatus, setEditStatus] = useState<GarudaStatus>('baru');
  const [editNotes, setEditNotes] = useState('');
  const [isSavingDetail, setIsSavingDetail] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  const fetchFeedback = useCallback(async () => {
    setIsLoading(true);
    try {
      const params: Record<string, string> = {};
      if (filterCategory) params.category = filterCategory;
      if (filterStatus) params.status = filterStatus;
      if (filterRating) params.rating = filterRating;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await axios.get(`${API_BASE_URL}/api/feedback-garuda`, {
        headers: getAuthHeaders(),
        params
      });
      if (res.data?.success) {
        setRows(res.data.data || []);
        if (res.data.kpi) setKpi(res.data.kpi);
      }
    } catch (error) {
      console.error('Gagal memuat masukan GARUDA AI:', error);
      Swal.fire('Error', 'Gagal memuat data masukan GARUDA AI', 'error');
    } finally {
      setIsLoading(false);
    }
  }, [filterCategory, filterStatus, filterRating, searchTerm]);

  useEffect(() => {
    fetchFeedback();
  }, [fetchFeedback]);

  const openDetail = (item: FeedbackRow) => {
    setSelectedItem(item);
    setEditStatus(item.status || 'baru');
    setEditNotes(item.admin_notes || '');
  };

  const handleSaveDetail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItem) return;

    setIsSavingDetail(true);
    try {
      await axios.patch(
        `${API_BASE_URL}/api/feedback-garuda/${selectedItem.id}`,
        { status: editStatus, admin_notes: editNotes },
        { headers: getAuthHeaders() }
      );
      Swal.fire({
        icon: 'success',
        title: 'Tersimpan',
        text: 'Status dan catatan admin diperbarui.',
        timer: 1400,
        showConfirmButton: false
      });
      setSelectedItem(null);
      fetchFeedback();
    } catch {
      Swal.fire('Gagal', 'Tidak dapat menyimpan perubahan.', 'error');
    } finally {
      setIsSavingDetail(false);
    }
  };

  const handleDelete = async (id: number) => {
    const confirm = await Swal.fire({
      title: 'Hapus Masukan?',
      text: 'Data masukan dan screenshot terkait akan dihapus permanen.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      confirmButtonText: 'Ya, Hapus'
    });
    if (!confirm.isConfirmed) return;

    try {
      await axios.delete(`${API_BASE_URL}/api/feedback-garuda/${id}`, {
        headers: getAuthHeaders()
      });
      if (selectedItem?.id === id) setSelectedItem(null);
      fetchFeedback();
    } catch {
      Swal.fire('Gagal', 'Terjadi kesalahan saat menghapus data.', 'error');
    }
  };

  const handleExportCsv = async () => {
    try {
      const params: Record<string, string> = {};
      if (filterCategory) params.category = filterCategory;
      if (filterStatus) params.status = filterStatus;
      if (filterRating) params.rating = filterRating;
      if (searchTerm.trim()) params.search = searchTerm.trim();

      const res = await axios.get(`${API_BASE_URL}/api/feedback-garuda/export`, {
        headers: getAuthHeaders(),
        params,
        responseType: 'blob'
      });

      const blobUrl = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `rekap-feedback-garuda-ai-${Date.now()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      Swal.fire('Gagal', 'Gagal mengekspor CSV.', 'error');
    }
  };

  const getStatusBadge = (status: string) => {
    const found = GARUDA_STATUSES.find((s) => s.id === status);
    return (
      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase border ${found?.badgeClass || 'bg-slate-100 text-slate-600 border-slate-200'}`}>
        {found?.label || status}
      </span>
    );
  };

  return (
    <div className="p-4 sm:p-6 lg:p-10 bg-slate-50 min-h-screen text-left">

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-6 gap-4">
        <div>
          <h1 className="text-2xl lg:text-3xl font-black text-brand-dark tracking-tight flex items-center gap-3">
            <MessageSquareText size={30} className="text-brand-primary" /> Masukan GARUDA AI
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm font-medium mt-1">
            Rekapitulasi saran, laporan akurasi data, dan kendala pengguna GARUDA AI.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center gap-2 transition-colors shadow-sm cursor-pointer shrink-0"
        >
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Total Masukan</div>
          <div className="text-2xl font-black text-slate-800 mt-1">{kpi.total}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Rata-Rata Rating</div>
          <div className="text-2xl font-black text-amber-500 mt-1 flex items-center gap-1.5">
            <Star size={20} className="fill-amber-400 text-amber-400" />
            {kpi.avg_rating ? kpi.avg_rating.toFixed(1) : '—'}
          </div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Status Baru</div>
          <div className="text-2xl font-black text-blue-600 mt-1">{kpi.new_count}</div>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">Kategori Terbanyak</div>
          <div className="text-sm font-black text-brand-dark mt-2 truncate">
            {kpi.top_category ? getCategoryLabel(kpi.top_category) : '—'}
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs mb-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari uraian, topik, atau nama..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-xs font-medium text-slate-700 outline-none focus:bg-white focus:border-brand-primary"
          />
        </div>

        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
        >
          <option value="">Semua Kategori</option>
          {GARUDA_CATEGORIES.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
        >
          <option value="">Semua Status</option>
          {GARUDA_STATUSES.map((s) => (
            <option key={s.id} value={s.id}>{s.label}</option>
          ))}
        </select>

        <select
          value={filterRating}
          onChange={(e) => setFilterRating(e.target.value)}
          className="bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-700 outline-none cursor-pointer"
        >
          <option value="">Semua Rating</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>{r} Bintang</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-black uppercase tracking-wider text-slate-500">
              <tr>
                <th className="p-4">Tanggal</th>
                <th className="p-4">Kategori</th>
                <th className="p-4">Uraian Masukan</th>
                <th className="p-4 text-center">Rating</th>
                <th className="p-4 text-center">Status</th>
                <th className="p-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-slate-400">
                    <Loader2 className="animate-spin mx-auto text-brand-primary mb-2" size={28} />
                    Memuat data masukan...
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-16 text-center text-slate-400">
                    <Inbox className="mx-auto text-slate-300 mb-2" size={36} />
                    Belum ada data masukan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                rows.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 whitespace-nowrap text-slate-500 font-medium">
                      {new Date(item.created_at).toLocaleDateString('id-ID', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                      })}
                    </td>
                    <td className="p-4 font-bold text-slate-800 whitespace-nowrap">
                      {getCategoryLabel(item.category)}
                    </td>
                    <td className="p-4 max-w-md">
                      <p className="text-slate-700 line-clamp-2 leading-relaxed">{item.message}</p>
                      {(item.reporter_name || item.user_role) && (
                        <p className="text-[11px] text-slate-400 mt-1">
                          Pelapor: {item.reporter_name || 'Anonim'}{item.user_role ? ` (${item.user_role})` : ''}
                        </p>
                      )}
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      {item.rating ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-600">
                          <Star size={13} className="fill-amber-400 text-amber-400" /> {item.rating}
                        </span>
                      ) : (
                        <span className="text-slate-300">—</span>
                      )}
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      {getStatusBadge(item.status)}
                    </td>
                    <td className="p-4 text-center whitespace-nowrap">
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openDetail(item)}
                          className="p-2 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
                          title="Lihat Detail & Tindak Lanjut"
                        >
                          <Eye size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="p-2 rounded-lg bg-rose-50 text-rose-500 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                          title="Hapus Masukan"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail & Tindak Lanjut */}
      {selectedItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-slate-200 p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs font-mono font-bold text-slate-400">#{selectedItem.id}</span>
                  {getStatusBadge(selectedItem.status)}
                </div>
                <h2 className="text-lg font-black text-slate-800">
                  {getCategoryLabel(selectedItem.category)}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedItem(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Isi Masukan */}
            <div className="space-y-3 text-xs">
              <div>
                <div className="font-bold text-slate-400 uppercase mb-1">Uraian Masukan</div>
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-slate-800 leading-relaxed whitespace-pre-wrap">
                  {selectedItem.message}
                </div>
              </div>

              {selectedItem.query_topic && (
                <div>
                  <span className="font-bold text-slate-500">Topik Query AI: </span>
                  <span className="text-slate-800">{selectedItem.query_topic}</span>
                </div>
              )}

              {selectedItem.expected_dataset && (
                <div>
                  <span className="font-bold text-slate-500">Dataset Diharapkan: </span>
                  <span className="text-slate-800">{selectedItem.expected_dataset}</span>
                </div>
              )}

              {selectedItem.screenshot_path && (
                <div>
                  <div className="font-bold text-slate-400 uppercase mb-1.5">Screenshot Lampiran</div>
                  <a
                    href={`${API_BASE_URL}${selectedItem.screenshot_path}`}
                    target="_blank"
                    rel="noreferrer"
                    className="block"
                  >
                    <img
                      src={`${API_BASE_URL}${selectedItem.screenshot_path}`}
                      alt="Screenshot masukan"
                      className="max-h-64 rounded-xl border border-slate-200 object-contain bg-slate-100"
                    />
                  </a>
                </div>
              )}

              {/* Identitas & Metadata Perangkat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px]">
                <div>
                  <div className="font-bold text-slate-400 uppercase mb-1">Pelapor</div>
                  <div className="text-slate-700 font-semibold">{selectedItem.reporter_name || 'Anonim'}</div>
                  <div className="text-slate-500">{selectedItem.reporter_contact || 'Tanpa kontak'}</div>
                  {selectedItem.user_role && <div className="text-slate-500">Peran: {selectedItem.user_role}</div>}
                </div>
                <div>
                  <div className="font-bold text-slate-400 uppercase mb-1">Metadata Perangkat</div>
                  <div className="flex items-center gap-1.5 text-slate-700 font-semibold">
                    {selectedItem.device_type === 'mobile' ? <Smartphone size={13} /> : <Monitor size={13} />}
                    <span className="capitalize">{selectedItem.device_type || 'desktop'}</span>
                    {selectedItem.app_version && <span className="text-slate-400">({selectedItem.app_version})</span>}
                  </div>
                  <div className="text-slate-500 truncate" title={selectedItem.source_page || ''}>
                    Sumber: {selectedItem.source_page || '/feedback-garuda'}
                  </div>
                  <div className="text-slate-400 truncate" title={selectedItem.user_agent || ''}>
                    UA: {selectedItem.user_agent || '-'}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Update Status & Catatan Admin */}
            <form onSubmit={handleSaveDetail} className="pt-4 border-t border-slate-100 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Status Tindak Lanjut</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as GarudaStatus)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 outline-none focus:border-brand-primary"
                  >
                    {GARUDA_STATUSES.map((s) => (
                      <option key={s.id} value={s.id}>{s.label}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Catatan Admin</label>
                  <textarea
                    rows={2}
                    placeholder="Tambahkan catatan tindak lanjut tim statistik..."
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-800 outline-none focus:bg-white focus:border-brand-primary"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedItem(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Tutup
                </button>
                <button
                  type="submit"
                  disabled={isSavingDetail}
                  className="px-5 py-2 rounded-xl bg-brand-primary hover:bg-brand-dark text-white text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                >
                  {isSavingDetail ? 'Menyimpan...' : 'Simpan Perubahan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default FeedbackGarudaList;
