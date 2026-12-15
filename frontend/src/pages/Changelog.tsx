import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  History,
  GitBranch,
  Calendar,
  CheckCircle2,
  Layers,
  ShieldCheck,
  Search,
  Sparkles
} from 'lucide-react';

interface VersionRelease {
  version: string;
  date: string;
  monthGroup: string;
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
    date: '10 Desember 2026',
    monthGroup: 'Desember 2026',
    type: 'minor',
    title: 'Analitik Grafik & Export Gambar Rekapan Permohonan',
    summary: 'Peningkatan visualisasi tren permohonan data dari Portal Satu Data Garut serta ekspor laporan bergambar.',
    features: [
      'Penambahan grafik interaktif (Recharts) untuk memantau kenaikan dan penurunan jumlah permohonan data secara kronologis.',
      'Indikator tren otomatis (Naik / Turun / Stabil) beserta selisih angka dan persentase antar periode.',
      'Kalkulasi total keseluruhan pada baris paling bawah tabel (tfoot) dan baris akhir Export Excel.',
      'Fitur Export Gambar (PNG) komposit yang menggabungkan kop instansi, ringkasan angka, grafik tren, dan tabel sesuai filter tahun/bulan aktif.'
    ]
  },
  {
    version: 'v2.2.0',
    date: '12 – 17 November 2026',
    monthGroup: 'November 2026',
    type: 'minor',
    title: 'QR Code Generator & Portal Microsite (Linktree Kedinasan)',
    summary: 'Penambahan alat konversi tautan ke QR Code siap cetak serta portal microsite terpusat untuk kegiatan kedinasan.',
    features: [
      'Menu QR Code Generator (/admin/qr-generator) dengan dukungan input URL bebas maupun pilih cepat dari Formulir, Shortlink, dan Microsite.',
      'Kustomisasi bingkai kartu QR, warna tema, logo instansi di tengah (excavate), serta ekspor PNG komposit hingga resolusi 2048px, salin ke clipboard, dan cetak langsung.',
      'Portal Microsite (/admin/microsites & /p/:slug) dengan Admin Builder 2 kolom dan Live Mobile Preview ala layar smartphone.',
      'Optimasi performa microsite publik dengan In-Memory Cache (TTL 60 detik), rate limiter, dan deteksi otomatis status aktif formulir tertaut.'
    ]
  },
  {
    version: 'v2.1.0',
    date: '14 – 19 Oktober 2026',
    monthGroup: 'Oktober 2026',
    type: 'minor',
    title: 'Absensi AI Face Recognition & Kepatuhan UU PDP',
    summary: 'Implementasi sistem presensi pintar Tenaga Ahli berbasis pengenalan wajah, geofencing GPS, dan kepatuhan regulasi privasi data.',
    features: [
      'Halaman Presensi Publik Tenaga Ahli (/presensi-ta) menggunakan deteksi wajah AI (@vladmandic/face-api) dan validasi jarak lokasi GPS Geofencing (Formula Haversine).',
      'Panel Admin Absensi (/admin/absensi-ta) untuk rekapitulasi harian/bulanan, pendaftaran wajah (Face Enrollment), pengaturan titik koordinat & radius kantor, dan ekspor Excel.',
      'Optimasi performa Formulir Publik: kompresi gambar di sisi klien, pengurangan unggahan tanda tangan digital, MySQL connection pooling, dan rate limiter publik.',
      'Halaman resmi Kebijakan Privasi (/kebijakan-privasi) dan pengaturan persetujuan wajib sesuai UU No. 27 Tahun 2022 (UU PDP).'
    ]
  },
  {
    version: 'v2.0.0',
    date: '28 Juli – 14 September 2026',
    monthGroup: 'Juli – September 2026',
    type: 'major',
    title: 'Keamanan API, Kalender Utama & Form Builder Modern',
    summary: 'Pembaruan arsitektur besar pada sistem keamanan, penjadwalan agenda bidang, serta kapabilitas Form Builder dan manajemen respon.',
    features: [
      'Penguatan keamanan backend: rate limiter autentikasi, pembatasan CORS, serta penanganan otomatis sesi login kedaluwarsa (Error 403).',
      'Menu Kalender Utama (/admin/kalender) untuk penjadwalan agenda dan kegiatan bidang.',
      'Form Builder Modern: dukungan input tanda tangan digital, tangkapan kamera/webcam, lokasi GPS, unggah berkas, serta elemen tata letak/banner.',
      'Halaman Rekapitulasi Respon Formulir modern dengan hapus massal, ekspor ke Microsoft Word (.docx), dan perbaikan ekspor PDF.',
      'Perluasan sistem pencatatan Riwayat Aktivitas (Activity Log) ke seluruh modul backend.'
    ]
  },
  {
    version: 'v1.3.0',
    date: '4 – 29 Juni 2026',
    monthGroup: 'Juni 2026',
    type: 'minor',
    title: 'Ekosistem Formulir Publik, Shortlink & Activity Log Awal',
    summary: 'Penambahan layanan pembuat formulir daring, pemendek tautan internal, dan sistem audit aktivitas admin.',
    features: [
      'Modul Pembuat Formulir awal (/admin/formulir) dan halaman pengisian formulir publik (/form/:slug).',
      'Modul Tautan Pendek / Shortlink (/admin/tautan & /s/:code) lengkap dengan statistik jumlah klik.',
      'Modul Riwayat Aktivitas (/admin/riwayat-aktivitas) untuk mencatat log perubahan data admin.',
      'Optimalisasi tampilan responsif pada perangkat mobile, pembaruan modul Aset Bidang, dan kategori Zoom.'
    ]
  },
  {
    version: 'v1.2.0',
    date: '25 – 26 Mei 2026',
    monthGroup: 'Mei 2026',
    type: 'minor',
    title: 'Pembaruan UI/UX 2.0 & Pelaporan Tenaga Ahli',
    summary: 'Perombakan antarmuka portal publik dan panel admin serta penambahan fitur pelaporan kinerja.',
    features: [
      'Pembaruan desain antarmuka Beranda, Halaman Kegiatan, Navbar, Sidebar Admin, dan Dashboard statistik interaktif.',
      'Fitur Reset Password akun admin (/reset-password).',
      'Modul Laporan Bulanan Tenaga Ahli dan Laporan Kinerja Pegawai lengkap dengan fitur unduh laporan.',
      'Penambahan fitur sematkan (pin) kegiatan dan penanda versi aplikasi pada Footer.'
    ]
  },
  {
    version: 'v1.1.0',
    date: '2 April 2026',
    monthGroup: 'April 2026',
    type: 'minor',
    title: 'Rekapan Visual & Slide Dokumentasi Kegiatan',
    summary: 'Pengembangan fitur dokumentasi visual berbasis slide foto untuk laporan kegiatan internal.',
    features: [
      'Fitur unggah dan tampilan slide gambar dokumentasi pada modul Rekapan Kegiatan Internal.',
      'Penyempurnaan galeri foto kegiatan dan perbaikan warning pada build frontend.'
    ]
  },
  {
    version: 'v1.0.0',
    date: '5 – 11 Maret 2026',
    monthGroup: 'Maret 2026',
    type: 'major',
    title: 'Rilis Awal & Sistem Administrasi Inti Bidang',
    summary: 'Peluncuran perdana Portal Publik dan Sistem Informasi Administrasi Bidang Penyelenggaraan Statistik Sektoral.',
    features: [
      'Portal Publik: Beranda, Tentang Kami, Daftar Kegiatan Publik, dan Halaman Kontak.',
      'Autentikasi Admin (Login & Register) dengan pengamanan registrasi.',
      'Modul Administrasi Inti: Surat Masuk/Keluar, Data Pegawai, Aset Bidang, Keuangan & PBJ, Penugasan Kepala Bidang, dan Berkas Arsip.',
      'Daftar Statistik Sektoral, Rekapan Kegiatan Internal, serta Rekapan Permohonan Data terintegrasi API Satu Data Garut.'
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
      'Membangun fitur Export Gambar (PNG) komposit yang otomatis mengikuti filter tahun dan bulan.'
    ]
  },
  {
    month: 'November 2026',
    focus: 'QR Code Generator & Portal Microsite (Linktree Kedinasan)',
    versions: ['v2.2.0'],
    deliverables: [
      'Membangun menu QR Code Generator dengan sumber URL bebas, Formulir, Shortlink, dan Microsite serta ekspor PNG hingga 2048px.',
      'Membangun fitur Portal Microsite secara end-to-end (tabel database, API dengan In-Memory Cache, Admin Builder dengan Live Mobile Preview, dan halaman publik /p/:slug).'
    ]
  },
  {
    month: 'Oktober 2026',
    focus: 'Sistem Presensi AI Face Recognition & Kepatuhan UU PDP',
    versions: ['v2.1.0'],
    deliverables: [
      'Mengembangkan sistem presensi modern Tenaga Ahli menggunakan pengenalan wajah AI dan GPS Geofencing.',
      'Mengoptimalkan performa Formulir Publik (kompresi media di browser, connection pool MySQL, dan rate limiter).',
      'Membangun halaman resmi Kebijakan Privasi dan fitur persetujuan data pribadi sesuai UU PDP No. 27 Tahun 2022.'
    ]
  },
  {
    month: 'September 2026',
    focus: 'Penyempurnaan Stabilitas & Pemeliharaan Sistem',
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
      'Upgrade besar Form Builder (tanda tangan digital, kamera, lokasi GPS, lampiran) dan ekspor respon ke Word (.docx).',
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

  const filteredVersions = VERSION_RELEASES.filter((v) => {
    const q = searchQuery.toLowerCase();
    return (
      v.version.toLowerCase().includes(q) ||
      v.title.toLowerCase().includes(q) ||
      v.summary.toLowerCase().includes(q) ||
      v.features.some((f) => f.toLowerCase().includes(q))
    );
  });

  const filteredMonthly = MONTHLY_WORKS.filter((m) => {
    const q = searchQuery.toLowerCase();
    return (
      m.month.toLowerCase().includes(q) ||
      m.focus.toLowerCase().includes(q) ||
      m.deliverables.some((d) => d.toLowerCase().includes(q))
    );
  });

  return (
    <div className="min-h-screen bg-slate-50 pb-24 font-sans text-slate-800">

      {/* Hero Header */}
      <section className="bg-brand-dark text-white py-16 sm:py-20 relative overflow-hidden">
        <div className="container mx-auto px-6 relative max-w-4xl text-center z-10">
          <button
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 px-4 py-2 rounded-xl mb-6 transition-colors cursor-pointer border border-white/10"
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/20 border border-brand-primary/30 text-brand-primary text-xs font-black uppercase tracking-widest mb-4">
            <GitBranch size={14} /> Transparansi Pengembangan Sistem
          </div>

          <h1 className="text-3xl sm:text-5xl font-black mb-4 tracking-tight">
            Dokumentasi <span className="text-brand-primary">Riwayat Versi</span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-2xl mx-auto">
            Catatan resmi rilis versi, penambahan fitur, dan progres pengerjaan bulanan Portal Bidang Penyelenggaraan Statistik Sektoral Diskominfo Kabupaten Garut.
          </p>
        </div>
      </section>

      <main className="container mx-auto px-4 sm:px-6 max-w-4xl -mt-8 relative z-20">

        {/* Ringkasan Statistik */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8">
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Versi Terkini</div>
            <div className="text-xl sm:text-2xl font-black text-brand-primary mt-1">v2.3.0</div>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total Rilis</div>
            <div className="text-xl sm:text-2xl font-black text-slate-800 mt-1">{VERSION_RELEASES.length} Versi</div>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Rentang Waktu</div>
            <div className="text-sm sm:text-base font-black text-slate-800 mt-2">Mar – Des 2026</div>
          </div>
          <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm text-center">
            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Pembaruan Akhir</div>
            <div className="text-sm sm:text-base font-black text-slate-800 mt-2">10 Des 2026</div>
          </div>
        </div>

        {/* Kontrol Tab & Pencarian */}
        <div className="bg-white p-3 sm:p-4 rounded-2xl border border-slate-200 shadow-xs mb-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="grid grid-cols-2 gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('versions')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'versions'
                  ? 'bg-white text-brand-dark shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Layers size={15} /> Per Versi (v1.0 – v2.3)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('monthly')}
              className={`px-4 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                activeTab === 'monthly'
                  ? 'bg-white text-brand-dark shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Calendar size={15} /> Per Bulan (2026)
            </button>
          </div>

          <div className="relative sm:w-64">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Cari fitur atau versi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 pl-9 pr-3 text-xs font-medium text-slate-700 outline-none focus:bg-white focus:border-brand-primary"
            />
          </div>
        </div>

        {/* KONTEN TAB 1: TIMELINE PER VERSI */}
        {activeTab === 'versions' && (
          <div className="space-y-6">
            {filteredVersions.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-sm text-slate-500 font-medium">
                Tidak ada catatan versi yang cocok dengan kata kunci "{searchQuery}".
              </div>
            ) : (
              filteredVersions.map((release, idx) => (
                <article
                  key={release.version}
                  className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs relative overflow-hidden"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-black tracking-wide ${
                          idx === 0 && !searchQuery
                            ? 'bg-brand-primary text-slate-950'
                            : release.type === 'major'
                            ? 'bg-brand-dark text-white'
                            : 'bg-slate-100 text-slate-800'
                        }`}
                      >
                        {release.version}
                      </span>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {release.type === 'major' ? 'Rilis Mayor' : 'Rilis Minor'}
                      </span>
                      {idx === 0 && !searchQuery && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                          <Sparkles size={11} /> Terbaru
                        </span>
                      )}
                    </div>

                    <span className="text-xs font-semibold text-slate-500 flex items-center gap-1.5">
                      <Calendar size={14} className="text-slate-400" /> {release.date}
                    </span>
                  </div>

                  <h2 className="text-lg sm:text-xl font-black text-slate-800 mb-1.5">
                    {release.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-500 font-medium mb-4 leading-relaxed">
                    {release.summary}
                  </p>

                  <ul className="space-y-2.5">
                    {release.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}

        {/* KONTEN TAB 2: REKAPAN PENGERJAAN PER BULAN */}
        {activeTab === 'monthly' && (
          <div className="space-y-5">
            {filteredMonthly.length === 0 ? (
              <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 text-sm text-slate-500 font-medium">
                Tidak ada catatan bulanan yang cocok dengan kata kunci "{searchQuery}".
              </div>
            ) : (
              filteredMonthly.map((item) => (
                <article
                  key={item.month}
                  className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3 pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-brand-primary/15 text-brand-dark flex items-center justify-center">
                        <History size={16} />
                      </div>
                      <h2 className="text-base sm:text-lg font-black text-slate-800">{item.month}</h2>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {item.versions.map((ver) => (
                        <span
                          key={ver}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-xs font-bold"
                        >
                          {ver}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="text-xs font-bold uppercase tracking-wider text-brand-primary mb-3">
                    Fokus: {item.focus}
                  </p>

                  <ul className="space-y-2">
                    {item.deliverables.map((deliv, dIdx) => (
                      <li key={dIdx} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                        <CheckCircle2 size={15} className="text-emerald-600 shrink-0 mt-0.5" />
                        <span>{deliv}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              ))
            )}
          </div>
        )}

        {/* Catatan Transparansi Bawah */}
        <div className="mt-10 bg-white border border-slate-200 rounded-2xl p-5 flex items-start gap-3 text-xs text-slate-600 leading-relaxed">
          <ShieldCheck size={18} className="text-brand-primary shrink-0 mt-0.5" />
          <p>
            Halaman ini disusun sebagai bentuk akuntabilitas dan transparansi pengembangan perangkat lunak di lingkungan{' '}
            <strong>Bidang Penyelenggaraan Statistik Sektoral, Diskominfo Kabupaten Garut</strong>. Seluruh pembaruan fitur tercatat sesuai riwayat repositori pengembangan sistem.
          </p>
        </div>

      </main>
    </div>
  );
};

export default Changelog;
