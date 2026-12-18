export type GarudaCategory =
  | 'akurasi_data'
  | 'kelengkapan_dataset'
  | 'ui_ux'
  | 'bug_teknis'
  | 'usulan_fitur'
  | 'lainnya';

export type GarudaStatus = 'baru' | 'ditinjau' | 'diproses' | 'selesai' | 'ditolak';

export const GARUDA_CATEGORIES: {
  id: GarudaCategory;
  label: string;
  desc: string;
  placeholder: string;
}[] = [
  {
    id: 'akurasi_data',
    label: 'Akurasi Data',
    desc: 'Angka, tahun, atau jawaban AI kurang tepat',
    placeholder: 'Jelaskan pertanyaan yang Anda ajukan dan bagian data/angka yang dirasa kurang akurat...'
  },
  {
    id: 'kelengkapan_dataset',
    label: 'Kelengkapan Dataset',
    desc: 'Data yang dicari belum tersedia di GARUDA AI',
    placeholder: 'Jelaskan dataset atau topik statistik daerah yang Anda butuhkan namun belum ditemukan...'
  },
  {
    id: 'ui_ux',
    label: 'Tampilan & Kemudahan (UI/UX)',
    desc: 'Saran tata letak, navigasi, atau keterbacaan',
    placeholder: 'Bagikan kendala atau saran agar tampilan dan alur penggunaan GARUDA AI lebih nyaman...'
  },
  {
    id: 'bug_teknis',
    label: 'Bug / Gangguan Teknis',
    desc: 'Error, lambat, atau fitur tidak berjalan semestinya',
    placeholder: 'Ceritakan kronologi error yang muncul dan langkah yang dilakukan sebelum error terjadi...'
  },
  {
    id: 'usulan_fitur',
    label: 'Usulan Fitur Baru',
    desc: 'Ide pengembangan kemampuan GARUDA AI ke depan',
    placeholder: 'Jelaskan fitur baru yang Anda harapkan tersedia di GARUDA AI dan manfaatnya...'
  },
  {
    id: 'lainnya',
    label: 'Lainnya',
    desc: 'Masukan umum di luar kategori di atas',
    placeholder: 'Tuliskan saran atau masukan Anda untuk peningkatan layanan GARUDA AI...'
  }
];

export const GARUDA_STATUSES: {
  id: GarudaStatus;
  label: string;
  badgeClass: string;
}[] = [
  { id: 'baru', label: 'Baru', badgeClass: 'bg-blue-50 text-blue-700 border-blue-200' },
  { id: 'ditinjau', label: 'Ditinjau', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200' },
  { id: 'diproses', label: 'Diproses', badgeClass: 'bg-purple-50 text-purple-700 border-purple-200' },
  { id: 'selesai', label: 'Selesai', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { id: 'ditolak', label: 'Ditolak', badgeClass: 'bg-rose-50 text-rose-700 border-rose-200' }
];

export function getCategoryLabel(cat: string): string {
  return GARUDA_CATEGORIES.find((c) => c.id === cat)?.label || cat;
}
