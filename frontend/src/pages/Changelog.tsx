import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Calendar, Check, Layers, Search } from 'lucide-react';

interface VersionRelease {
  version: string;
  date: string;
  type: 'major' | 'minor';
  title: string;
  summary: string;
  features: string[];
}

interface MonthlyWork {
  month: string;
  focus: string;
  versions: string[];
  deliverables: string[];
}

const VERSION_RELEASES: VersionRelease[] = [
  {
    version: 'v2.3.0',
    date: '10 Des 2026',
    type: 'minor',
    title: 'Analitik Grafik & Export Gambar Rekapan Permohonan',
    summary: 'Visualisasi tren permohonan data Portal Satu Data Garut dan ekspor laporan bergambar.',
    features: [
      'Grafik interaktif (Recharts) untuk memantau kenaikan dan penurunan jumlah permohonan secara kronologis.',
      'Indikator tren otomatis (Naik / Turun / Stabil) beserta selisih angka dan persentase antar periode.',
      'Kalkulasi total keseluruhan pada baris bawah tabel (tfoot) dan baris akhir Export Excel.',
      'Export Gambar (PNG) komposit berisi kop instansi, ringkasan angka, grafik tren, dan tabel sesuai filter tahun/bulan aktif.'
    ]
  },
  {
    version: 'v2.2.0',
    date: '12 – 17 Nov 2026',
    type: 'minor',
    title: 'QR Code Generator & Portal Microsite',
    summary: 'Konversi tautan ke QR Code siap cetak dan portal microsite terpusat untuk kegiatan kedinasan.',
    features: [
      'QR Code Generator (/admin/qr-generator) dengan input URL bebas maupun pilih cepat dari Formulir, Shortlink, dan Microsite.',
      'Kustomisasi bingkai kartu, warna, logo instansi di tengah, salin ke clipboard, cetak langsung, dan ekspor PNG hingga 2048px.',
      'Portal Microsite (/admin/microsites & /p/:slug) dengan Admin Builder 2 kolom dan Live Mobile Preview.',
      'In-Memory Cache (TTL 60 detik), rate limiter, dan deteksi otomatis status aktif formulir tertaut pada halaman publik.'
    ]
  },
  {
    version: 'v2.1.0',
    date: '14 – 19 Okt 2026',
    type: 'minor',
    title: 'Absensi AI Face Recognition & Kepatuhan UU PDP',
    summary: 'Presensi Tenaga Ahli berbasis pengenalan wajah, geofencing GPS, dan kepatuhan regulasi privasi data.',
    features: [
      'Presensi Publik Tenaga Ahli (/presensi-ta) dengan deteksi wajah AI (@vladmandic/face-api) dan validasi radius GPS (Haversine).',
      'Panel Admin Absensi (/admin/absensi-ta) untuk rekap harian/bulanan, Face Enrollment, pengaturan koordinat kantor, dan ekspor Excel.',
      'Optimasi Formulir Publik: kompresi gambar di browser, pengurangan upload tanda tangan, MySQL connection pooling, dan rate limiter.',
      'Halaman Kebijakan Privasi (/kebijakan-privasi) dan opsi persetujuan wajib sesuai UU No. 27 Tahun 2022 (UU PDP).'
    ]
  },
  {
    version: 'v2.0.0',
    date: '28 Jul – 14 Sep 2026',
    type: 'major',
    title: 'Keamanan API, Kalender Utama & Form Builder Modern',
    summary: 'Pembaruan arsitektur keamanan, penjadwalan agenda bidang, serta kapabilitas Form Builder dan manajemen respon.',
    features: [
      'Rate limiter autentikasi, pembatasan CORS, serta penanganan otomatis sesi login kedaluwarsa (Error 403).',
      'Kalender Utama (/admin/kalender) untuk penjadwalan agenda dan kegiatan bidang.',
      'Form Builder Modern: tanda tangan digital, kamera/webcam, lokasi GPS, unggah berkas, serta elemen tata letak/banner.',
      'Rekapitulasi Respon Formulir dengan hapus massal, ekspor ke Microsoft Word (.docx), dan perbaikan ekspor PDF.',
      'Perluasan pencatatan Riwayat Aktivitas (Activity Log) ke seluruh modul backend.'
    ]
  },
  {
    version: 'v1.3.0',
    date: '4 – 29 Jun 2026',
    type: 'minor',
    title: 'Formulir Publik, Shortlink & Activity Log Awal',
    summary: 'Layanan pembuat formulir daring, pemendek tautan internal, dan sistem audit aktivitas admin.',
    features: [
      'Pembuat Formulir awal (/admin/formulir) dan halaman pengisian formulir publik (/form/:slug).',
      'Tautan Pendek / Shortlink (/admin/tautan & /s/:code) lengkap dengan statistik jumlah klik.',
      'Riwayat Aktivitas (/admin/riwayat-aktivitas) untuk mencatat log perubahan data admin.',
      'Perbaikan responsivitas mobile, pembaruan modul Aset Bidang, dan kategori Zoom.'
    ]
  },
  {
    version: 'v1.2.0',
    date: '25 – 26 Mei 2026',
    type: 'minor',
    title: 'Pembaruan UI/UX 2.0 & Pelaporan Tenaga Ahli',
    summary: 'Perombakan antarmuka portal publik dan panel admin serta penambahan fitur pelaporan kinerja.',
    features: [
      'Pembaruan desain Beranda, Halaman Kegiatan, Navbar, Sidebar Admin, dan Dashboard statistik interaktif.',
      'Fitur Reset Password akun admin (/reset-password).',
      'Modul Laporan Bulanan Tenaga Ahli dan Laporan Kinerja Pegawai beserta fitur unduh laporan.',
      'Fitur sematkan (pin) kegiatan dan penanda versi aplikasi pada Footer.'
    ]
  },
  {
    version: 'v1.1.0',
    date: '2 Apr 2026',
    type: 'minor',
    title: 'Rekapan Visual & Slide Dokumentasi',
    summary: 'Dokumentasi visual berbasis slide foto untuk laporan kegiatan internal.',
    features: [
      'Unggah dan tampilan slide gambar dokumentasi pada modul Rekapan Kegiatan Internal.',
      'Penyempurnaan galeri foto kegiatan dan pembersihan warning pada build frontend.'
    ]
  },
  {
    version: 'v1.0.0',
    date: '5 – 11 Mar 2026',
    type: 'major',
    title: 'Rilis Awal & Sistem Administrasi Inti',
    summary: 'Peluncuran perdana Portal Publik dan Sistem Administrasi Bidang Penyelenggaraan Statistik Sektoral.',
    features: [
      'Portal Publik: Beranda, Tentang Kami, Daftar Kegiatan Publik, dan Halaman Kontak.',
      'Autentikasi Admin (Login & Register) dengan pengamanan registrasi.',
      'Modul Administrasi: Surat Masuk/Keluar, Data Pegawai, Aset Bidang, Keuangan & PBJ, Penugasan Kepala Bidang, dan Berkas Arsip.',
      'Daftar Statistik Sektoral, Rekapan Kegiatan Internal, dan Rekapan Permohonan Data (API Satu Data Garut).'
    ]
  }
];

const MONTHLY_WORKS: MonthlyWork[] = [
  {
    month: 'Desember 2026',
    focus: 'Analitik & Visualisasi Rekapan Permohonan Data',
    versions: ['v2.3.0'],
    deliverables: [
      'Menambahkan grafik interaktif kenaikan dan penurunan permohonan data pada Rekapan Permohonan.',
      'Menambahkan kalkulasi total keseluruhan di bagian bawah tabel dan Export Excel.',
      'Membangun Export Gambar (PNG) komposit sesuai filter tahun dan bulan aktif.'
    ]
  },
  {
    month: 'November 2026',
    focus: 'QR Code Generator & Portal Microsite',
    versions: ['v2.2.0'],
    deliverables: [
      'Membangun menu QR Code Generator dengan sumber URL bebas, Formulir, Shortlink, dan Microsite serta ekspor PNG hingga 2048px.',
      'Membangun fitur Portal Microsite (tabel database, API dengan In-Memory Cache, Admin Builder, dan halaman publik /p/:slug).'
    ]
  },
  {
    month: 'Oktober 2026',
    focus: 'Presensi AI Face Recognition & Kepatuhan UU PDP',
    versions: ['v2.1.0'],
    deliverables: [
      'Mengembangkan sistem presensi Tenaga Ahli menggunakan pengenalan wajah AI dan GPS Geofencing.',
      'Mengoptimalkan performa Formulir Publik (kompresi media di browser, connection pool MySQL, dan rate limiter).',
      'Membangun halaman Kebijakan Privasi dan fitur persetujuan data pribadi sesuai UU PDP No. 27 Tahun 2022.'
    ]
  },
  {
    month: 'September 2026',
    focus: 'Stabilitas & Pemeliharaan Sistem',
    versions: ['v2.0.0'],
    deliverables: [
      'Perbaikan bug minor dan penyelarasan alur respon formulir serta tampilan admin.'
    ]
  },
  {
    month: 'Agustus 2026',
    focus: 'Keamanan API, Kalender Utama & Form Builder Modern',
    versions: ['v2.0.0'],
    deliverables: [
      'Implementasi rate limiter autentikasi dan pengamanan CORS di backend.',
      'Pembangunan menu Kalender Utama Admin untuk penjadwalan kegiatan.',
      'Upgrade Form Builder (tanda tangan digital, kamera, lokasi GPS, lampiran) dan ekspor respon ke Word (.docx).',
      'Perluasan sistem pencatatan Activity Log lintas modul.'
    ]
  },
  {
    month: 'Juli 2026',
    focus: 'Penyempurnaan Antarmuka & Penanganan Sesi',
    versions: ['v2.0.0'],
    deliverables: [
      'Pembaruan layout admin, Dashboard, dan Daftar Statistik Sektoral.',
      'Penambahan proteksi sesi login kedaluwarsa (Error 403).'
    ]
  },
  {
    month: 'Juni 2026',
    focus: 'Formulir Publik, Shortlink & Audit Log',
    versions: ['v1.3.0'],
    deliverables: [
      'Membangun versi awal Form Builder dan halaman pengisian formulir publik.',
      'Membangun fitur Tautan Pendek (Shortlink) beserta penghitung klik.',
      'Menambahkan menu Riwayat Aktivitas (Activity Log) dan optimalisasi tampilan mobile.'
    ]
  },
  {
    month: 'Mei 2026',
    focus: 'Pembaruan UI/UX 2.0 & Laporan Tenaga Ahli',
    versions: ['v1.2.0'],
    deliverables: [
      'Perombakan visual Beranda, Kegiatan, Navbar, Sidebar, dan Dashboard Admin.',
      'Penambahan fitur Reset Password, Laporan Bulanan Tenaga Ahli, dan Laporan Kinerja Pegawai.'
    ]
  },
  {
    month: 'April 2026',
    focus: 'Dokumentasi Visual & Slide Foto Kegiatan',
    versions: ['v1.1.0'],
    deliverables: [
      'Pengembangan fitur rekapan slide gambar dokumentasi kegiatan internal dan pembersihan warning build.'
    ]
  },
  {
    month: 'Maret 2026',
    focus: 'Inisialisasi Sistem & Modul Administrasi Inti',
    versions: ['v1.0.0'],
    deliverables: [
      'Membangun struktur dasar frontend dan backend API.',
      'Menyelesaikan modul Surat, Pegawai, Aset, Keuangan, Penugasan, Arsip, Statistik Sektoral, dan Rekapan Permohonan.'
    ]
  }
];

const Changelog: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'versions' | 'monthly'>('versions');
  const [searchQuery, setSearchQuery] = useState('');

  const q = searchQuery.trim().toLowerCase();

  const filteredVersions = VERSION_RELEASES.filter((v) =>
    !q ||
    v.version.toLowerCase().includes(q) ||
    v.title.toLowerCase().includes(q) ||
    v.summary.toLowerCase().includes(q) ||
    v.features.some((f) => f.toLowerCase().includes(q))
  );

  const filteredMonthly = MONTHLY_WORKS.filter((m) =>
    !q ||
    m.month.toLowerCase().includes(q) ||
    m.focus.toLowerCase().includes(q) ||
    m.deliverables.some((d) => d.toLowerCase().includes(q))
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#001D1E] text-slate-900 dark:text-slate-100 pb-16 sm:pb-24 transition-colors duration-300">

      {/* Header */}
      <header className="bg-white dark:bg-[#002B2D] border-b border-slate-200 dark:border-white/10">
        <div className="container mx-auto px-4 sm:px-6 max-w-4xl py-8 sm:py-12">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white mb-5 cursor-pointer transition-colors"
          >
            <ArrowLeft size={15} /> Kembali
          </button>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white">
                Riwayat Versi & Pengerjaan
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
                Catatan rilis dan progres pengembangan bulanan Portal Bidang Penyelenggaraan Statistik Sektoral, Diskominfo Kabupaten Garut.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono shrink-0">
              <span className="px-2.5 py-1 rounded-lg bg-brand-primary/15 text-teal-800 dark:text-brand-primary font-bold">
                v2.3.0
              </span>
              <span className="text-slate-400 dark:text-slate-400">
                Mar – Des 2026
              </span>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 sm:px-6 max-w-4xl pt-6 sm:pt-8">

        {/* Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 mb-6">
          <div className="grid grid-cols-2 gap-1 bg-slate-200/70 dark:bg-black/30 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('versions')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'versions'
                  ? 'bg-white dark:bg-[#002B2D] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Layers size={14} /> Per Versi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('monthly')}
              className={`px-3 sm:px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                activeTab === 'monthly'
                  ? 'bg-white dark:bg-[#002B2D] text-slate-900 dark:text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Calendar size={14} /> Per Bulan
            </button>
          </div>

          <div className="relative sm:w-64">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari fitur, bulan, atau versi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-[#002B2D] border border-slate-200 dark:border-white/10 rounded-xl py-2 pl-9 pr-3 text-xs text-slate-800 dark:text-slate-100 placeholder:text-slate-400 outline-none focus:border-brand-primary"
            />
          </div>
        </div>

        {/* Tab 1: Per Versi */}
        {activeTab === 'versions' && (
          <div className="space-y-4">
            {filteredVersions.length === 0 ? (
              <div className="bg-white dark:bg-[#002B2D] rounded-2xl p-10 text-center border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Tidak ada catatan versi yang cocok dengan "{searchQuery}".
              </div>
            ) : (
              filteredVersions.map((release, idx) => (
                <article
                  key={release.version}
                  className="bg-white dark:bg-[#002B2D] rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-white/10"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-md text-xs font-mono font-bold ${
                          idx === 0 && !q
                            ? 'bg-brand-primary text-slate-950'
                            : release.type === 'major'
                            ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900'
                            : 'bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {release.version}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {release.type === 'major' ? 'Mayor' : 'Minor'}
                      </span>
                    </div>

                    <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Calendar size={13} /> {release.date}
                    </span>
                  </div>

                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1">
                    {release.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-3.5 leading-relaxed">
                    {release.summary}
                  </p>

                  <ul className="space-y-2">
                    {release.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <Check size={15} className="text-emerald-600 dark:text-brand-primary shrink-0 mt-0.5" />
                        <span className="break-words min-w-0">{feat}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Per Bulan */}
        {activeTab === 'monthly' && (
          <div className="space-y-4">
            {filteredMonthly.length === 0 ? (
              <div className="bg-white dark:bg-[#002B2D] rounded-2xl p-10 text-center border border-slate-200 dark:border-white/10 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                Tidak ada catatan bulanan yang cocok dengan "{searchQuery}".
              </div>
            ) : (
              filteredMonthly.map((item) => (
                <article
                  key={item.month}
                  className="bg-white dark:bg-[#002B2D] rounded-2xl p-5 sm:p-6 border border-slate-200 dark:border-white/10"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2.5 border-b border-slate-100 dark:border-white/10">
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {item.month}
                    </h2>
                    <div className="flex items-center gap-1.5">
                      {item.versions.map((ver) => (
                        <span
                          key={ver}
                          className="px-2 py-0.5 rounded bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-mono text-xs font-semibold"
                        >
                          {ver}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs font-semibold text-teal-700 dark:text-brand-primary mb-3">
                    {item.focus}
                  </p>

                  <ul className="space-y-2">
                    {item.deliverables.map((deliv, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2 text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        <Check size={15} className="text-emerald-600 dark:text-brand-primary shrink-0 mt-0.5" />
                        <span className="break-words min-w-0">{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}

      </main>
    </div>
  );
};

export default Changelog;
