import React, { useState, useEffect, useMemo } from 'react';
import axios from 'axios';
import Swal from 'sweetalert2';
import * as XLSX from 'xlsx';
import {
  Database,
  FileSpreadsheet,
  Printer,
  Filter,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Inbox,
  Loader2,
  Image as ImageIcon,
  TrendingUp,
  TrendingDown,
  BarChart3
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import logoGarut from '../../assets/images/logo.png';
import logoGsd from '../../assets/images/logo-gsd.png';
import { API_BASE_URL } from '../../config';

interface PermohonanItem {
  tahun: number | string;
  bulan: string;
  dalam_pengajuan: number;
  jumlah_diproses: number;
  jumlah_ditolak: number;
  jumlah_selesai: number;
}

const BULAN_LIST = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

const MONTH_ORDER: Record<string, number> = {
  januari: 1,
  februari: 2,
  maret: 3,
  april: 4,
  mei: 5,
  juni: 6,
  juli: 7,
  agustus: 8,
  september: 9,
  oktober: 10,
  november: 11,
  desember: 12
};

function loadHtmlImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

const RekapanPermohonan: React.FC = () => {
  const [data, setData] = useState<PermohonanItem[]>([]);
  const [loading, setLoading] = useState(true);

  // State Filter & Pagination
  const [filterTahun, setFilterTahun] = useState<string>('');
  const [filterBulan, setFilterBulan] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // State Grafik & Export Gambar
  const [showChart, setShowChart] = useState(true);
  const [isExportingImage, setIsExportingImage] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await axios.get(`${API_BASE_URL}/api/satudata/request-data/total`)
        .catch(() => axios.get('/api-garut/api/request-data/total'))
        .catch(() => axios.get('https://satudata-api.garutkab.go.id/api/request-data/total'));
      setData(res.data?.data || res.data || []);
    } catch (err) {
      console.error(err);
      Swal.fire('Error', 'Gagal memuat data dari server API', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Logika
  const filteredData = useMemo(() => {
    return data.filter((d) => {
      const matchTahun = filterTahun === '' || String(d.tahun) === filterTahun;
      const matchBulan = filterBulan === '' || String(d.bulan).toLowerCase() === filterBulan.toLowerCase();
      return matchTahun && matchBulan;
    });
  }, [data, filterTahun, filterBulan]);

  // Data Terurut Kronologis untuk Grafik (Kenaikan & Penurunan)
  const chartData = useMemo(() => {
    return [...filteredData]
      .sort((a, b) => {
        const yearDiff = Number(a.tahun) - Number(b.tahun);
        if (yearDiff !== 0) return yearDiff;
        const mA = MONTH_ORDER[String(a.bulan).toLowerCase()] || 0;
        const mB = MONTH_ORDER[String(b.bulan).toLowerCase()] || 0;
        return mA - mB;
      })
      .map((item) => {
        const pengajuan = Number(item.dalam_pengajuan || 0);
        const diproses = Number(item.jumlah_diproses || 0);
        const ditolak = Number(item.jumlah_ditolak || 0);
        const selesai = Number(item.jumlah_selesai || 0);
        const total = pengajuan + diproses + ditolak + selesai;
        const shortMonth = String(item.bulan).slice(0, 3);
        return {
          periode: `${shortMonth} ${item.tahun}`,
          fullPeriode: `${item.bulan} ${item.tahun}`,
          pengajuan,
          diproses,
          ditolak,
          selesai,
          total
        };
      });
  }, [filteredData]);

  // Hitung Tren Kenaikan/Penurunan (periode terakhir vs sebelumnya)
  const trendInfo = useMemo(() => {
    if (chartData.length < 2) return null;
    const prev = chartData[chartData.length - 2].total;
    const curr = chartData[chartData.length - 1].total;
    const diff = curr - prev;
    const percent = prev > 0 ? Math.round((diff / prev) * 100) : curr > 0 ? 100 : 0;
    return {
      diff,
      percent,
      isUp: diff > 0,
      isDown: diff < 0,
      fromLabel: chartData[chartData.length - 2].periode,
      toLabel: chartData[chartData.length - 1].periode
    };
  }, [chartData]);

  // Pagination Logika
  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = filteredData.slice(indexOfFirstItem, indexOfLastItem);

  // Dapatkan daftar tahun unik untuk dropdown
  const uniqueYears = useMemo(() => {
    return Array.from(new Set(data.map((d) => d.tahun))).sort((a, b) => Number(b) - Number(a));
  }, [data]);

  // Hitung Total dari data yang difilter
  const totalSelesai = filteredData.reduce((sum, item) => sum + Number(item.jumlah_selesai || 0), 0);
  const totalDitolak = filteredData.reduce((sum, item) => sum + Number(item.jumlah_ditolak || 0), 0);
  const totalDiproses = filteredData.reduce((sum, item) => sum + Number(item.jumlah_diproses || 0), 0);
  const totalPengajuan = filteredData.reduce((sum, item) => sum + Number(item.dalam_pengajuan || 0), 0);
  const grandTotal = totalSelesai + totalDitolak + totalDiproses + totalPengajuan;

  // ================= EXPORT EXCEL =================
  const handleExportExcel = () => {
    if (filteredData.length === 0) return Swal.fire('Peringatan', 'Tidak ada data untuk diekspor!', 'warning');

    const excelData = filteredData.map((item, index) => ({
      'No': index + 1,
      'Tahun': item.tahun,
      'Bulan': item.bulan,
      'Dalam Pengajuan': item.dalam_pengajuan,
      'Diproses': item.jumlah_diproses,
      'Ditolak': item.jumlah_ditolak,
      'Selesai': item.jumlah_selesai,
      'Total Request': Number(item.dalam_pengajuan || 0) + Number(item.jumlah_diproses || 0) + Number(item.jumlah_ditolak || 0) + Number(item.jumlah_selesai || 0)
    }));

    excelData.push({
      'No': '' as unknown as number,
      'Tahun': 'TOTAL',
      'Bulan': 'KESELURUHAN',
      'Dalam Pengajuan': totalPengajuan,
      'Diproses': totalDiproses,
      'Ditolak': totalDitolak,
      'Selesai': totalSelesai,
      'Total Request': grandTotal
    });

    const worksheet = XLSX.utils.json_to_sheet(excelData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Rekapan Permohonan');
    XLSX.writeFile(workbook, `Rekapan_Permohonan_Data_${filterTahun || 'Semua'}_${filterBulan || 'SemuaBulan'}.xlsx`);
  };

  // ================= EXPORT / PRINT PDF =================
  const handlePrint = () => {
    if (filteredData.length === 0) {
      return Swal.fire('Peringatan', 'Tidak ada data untuk dicetak!', 'warning');
    }
    window.print();
  };

  // ================= EXPORT GAMBAR (PNG + GRAFIK + KALKULASI) =================
  const handleExportImage = async () => {
    if (filteredData.length === 0) {
      return Swal.fire('Peringatan', 'Tidak ada data untuk diekspor menjadi gambar!', 'warning');
    }

    setIsExportingImage(true);
    try {
      const [imgGarut, imgGsd] = await Promise.all([
        loadHtmlImage(logoGarut),
        loadHtmlImage(logoGsd)
      ]);

      const width = 1400;
      const padding = 56;
      const contentWidth = width - padding * 2;

      // Hitung tinggi dinamis berdasarkan jumlah baris tabel (maks 18 baris ditampilkan di gambar)
      const maxTableRows = Math.min(chartData.length, 24);
      const headerHeight = 140;
      const summaryHeight = 120;
      const chartHeight = 420;
      const tableHeaderHeight = 46;
      const rowHeight = 38;
      const tableTotalHeight = 46;
      const tableHeight = tableHeaderHeight + maxTableRows * rowHeight + tableTotalHeight + 40;
      const footerHeight = 60;

      const totalHeight = padding + headerHeight + summaryHeight + chartHeight + tableHeight + footerHeight + padding;

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = totalHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Gagal menginisialisasi canvas 2D');

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // Background
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, totalHeight);

      let y = padding;

      // 1. HEADER INSTANSI & PERIODE FILTER
      if (imgGarut) {
        const aspect = imgGarut.width / imgGarut.height || 1;
        const h = 76;
        ctx.drawImage(imgGarut, padding, y, h * aspect, h);
      }
      if (imgGsd) {
        const aspect = imgGsd.width / imgGsd.height || 1;
        const h = 62;
        const w = h * aspect;
        ctx.drawImage(imgGsd, width - padding - w, y + 7, w, h);
      }

      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 24px system-ui, -apple-system, sans-serif';
      ctx.fillText('LAPORAN REKAPITULASI PERMOHONAN DATA', width / 2, y + 26);

      ctx.fillStyle = '#475569';
      ctx.font = '600 15px system-ui, -apple-system, sans-serif';
      ctx.fillText('Dinas Komunikasi dan Informatika Kabupaten Garut — Bidang Penyelenggaraan Statistik Sektoral', width / 2, y + 54);

      const periodeLabel = `Periode Filter: ${filterBulan || 'Semua Bulan'} ${filterTahun || 'Semua Tahun'}`;
      ctx.fillStyle = '#008374';
      ctx.font = '700 15px system-ui, -apple-system, sans-serif';
      ctx.fillText(periodeLabel, width / 2, y + 80);

      // Garis pembatas header
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(padding, y + 106);
      ctx.lineTo(width - padding, y + 106);
      ctx.stroke();

      y += headerHeight;

      // 2. KARTU RINGKASAN TOTAL
      const cards = [
        { label: 'DALAM PENGAJUAN', value: totalPengajuan, bg: '#f8fafc', border: '#cbd5e1', text: '#475569' },
        { label: 'DIPROSES', value: totalDiproses, bg: '#fffbeb', border: '#fde68a', text: '#d97706' },
        { label: 'DITOLAK', value: totalDitolak, bg: '#fef2f2', border: '#fecaca', text: '#dc2626' },
        { label: 'SELESAI', value: totalSelesai, bg: '#ecfdf5', border: '#a7f3d0', text: '#059669' },
        { label: 'TOTAL PERMOHONAN', value: grandTotal, bg: '#0f172a', border: '#0f172a', text: '#ffffff' },
      ];

      const cardGap = 16;
      const cardW = (contentWidth - cardGap * (cards.length - 1)) / cards.length;
      const cardH = 88;

      cards.forEach((c, idx) => {
        const cx = padding + idx * (cardW + cardGap);
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cx, y, cardW, cardH, 16);
        ctx.fillStyle = c.bg;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = c.border;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = c.bg === '#0f172a' ? '#94a3b8' : '#64748b';
        ctx.font = '700 11px system-ui, -apple-system, sans-serif';
        ctx.fillText(c.label, cx + cardW / 2, y + 28);

        ctx.fillStyle = c.text;
        ctx.font = '800 28px system-ui, -apple-system, sans-serif';
        ctx.fillText(String(c.value), cx + cardW / 2, y + 66);
        ctx.restore();
      });

      y += summaryHeight;

      // 3. GRAFIK KENAIKAN & PENURUNAN JUMLAH PERMOHONAN
      const chartBoxX = padding;
      const chartBoxY = y;
      const chartBoxW = contentWidth;
      const chartBoxH = 380;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(chartBoxX, chartBoxY, chartBoxW, chartBoxH, 20);
      ctx.fillStyle = '#f8fafc';
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = '#e2e8f0';
      ctx.stroke();

      // Judul Grafik
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 16px system-ui, -apple-system, sans-serif';
      ctx.fillText('Grafik Kenaikan & Penurunan Jumlah Permohonan', chartBoxX + 28, chartBoxY + 34);

      // Legend Grafik
      const legends = [
        { label: 'Total Permohonan (Tren)', color: '#0f172a' },
        { label: 'Selesai', color: '#10b981' },
        { label: 'Diproses', color: '#f59e0b' },
      ];
      let lx = chartBoxX + chartBoxW - 28;
      ctx.textAlign = 'right';
      ctx.font = '600 12px system-ui, -apple-system, sans-serif';
      for (let i = legends.length - 1; i >= 0; i--) {
        const lg = legends[i];
        const textW = ctx.measureText(lg.label).width;
        ctx.fillStyle = '#475569';
        ctx.fillText(lg.label, lx, chartBoxY + 33);
        ctx.fillStyle = lg.color;
        ctx.beginPath();
        ctx.arc(lx - textW - 10, chartBoxY + 29, 5, 0, Math.PI * 2);
        ctx.fill();
        lx -= textW + 32;
      }

      const plotLeft = chartBoxX + 68;
      const plotRight = chartBoxX + chartBoxW - 36;
      const plotTop = chartBoxY + 72;
      const plotBottom = chartBoxY + chartBoxH - 54;
      const plotW = plotRight - plotLeft;
      const plotH = plotBottom - plotTop;

      const maxVal = Math.max(
        10,
        ...chartData.map((d) => Math.max(d.total, d.selesai, d.diproses))
      );
      const niceMax = Math.ceil(maxVal / 5) * 5;

      // Grid horizontal & Y axis
      const gridSteps = 5;
      ctx.textAlign = 'right';
      ctx.font = '600 11px system-ui, -apple-system, sans-serif';
      for (let s = 0; s <= gridSteps; s++) {
        const val = Math.round((niceMax / gridSteps) * s);
        const gy = plotBottom - (val / niceMax) * plotH;
        ctx.strokeStyle = s === 0 ? '#cbd5e1' : '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(plotLeft, gy);
        ctx.lineTo(plotRight, gy);
        ctx.stroke();

        ctx.fillStyle = '#64748b';
        ctx.fillText(String(val), plotLeft - 10, gy + 4);
      }

      if (chartData.length === 1) {
        // Jika hanya 1 bulan difilter: gambar diagram batang status
        const single = chartData[0];
        const bars = [
          { label: 'Pengajuan', val: single.pengajuan, color: '#64748b' },
          { label: 'Diproses', val: single.diproses, color: '#f59e0b' },
          { label: 'Ditolak', val: single.ditolak, color: '#ef4444' },
          { label: 'Selesai', val: single.selesai, color: '#10b981' },
          { label: 'Total', val: single.total, color: '#0f172a' },
        ];
        const slotW = plotW / bars.length;
        const barW = Math.min(80, slotW * 0.5);
        bars.forEach((b, i) => {
          const bx = plotLeft + i * slotW + (slotW - barW) / 2;
          const bh = (b.val / niceMax) * plotH;
          const by = plotBottom - bh;

          ctx.fillStyle = b.color;
          ctx.beginPath();
          ctx.roundRect(bx, by, barW, bh, [8, 8, 0, 0]);
          ctx.fill();

          ctx.textAlign = 'center';
          ctx.fillStyle = '#0f172a';
          ctx.font = '700 13px system-ui, -apple-system, sans-serif';
          ctx.fillText(String(b.val), bx + barW / 2, by - 8);

          ctx.fillStyle = '#475569';
          ctx.font = '600 12px system-ui, -apple-system, sans-serif';
          ctx.fillText(`${b.label} (${single.periode})`, bx + barW / 2, plotBottom + 22);
        });
      } else {
        // Multi-periode: Gambar bar Selesai & Diproses + Garis Tren Total
        const slotW = plotW / chartData.length;
        const subBarW = Math.min(22, Math.max(8, slotW * 0.25));
        const totalPoints: { x: number; y: number; val: number }[] = [];

        chartData.forEach((d, i) => {
          const centerX = plotLeft + i * slotW + slotW / 2;

          // Bar Selesai
          const hSelesai = (d.selesai / niceMax) * plotH;
          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.roundRect(centerX - subBarW - 2, plotBottom - hSelesai, subBarW, hSelesai, [4, 4, 0, 0]);
          ctx.fill();

          // Bar Diproses
          const hDiproses = (d.diproses / niceMax) * plotH;
          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.roundRect(centerX + 2, plotBottom - hDiproses, subBarW, hDiproses, [4, 4, 0, 0]);
          ctx.fill();

          // Titik Tren Total
          const ty = plotBottom - (d.total / niceMax) * plotH;
          totalPoints.push({ x: centerX, y: ty, val: d.total });

          // Label X axis (batasi agar tidak bertumpuk jika banyak data)
          const step = chartData.length > 14 ? Math.ceil(chartData.length / 12) : 1;
          if (i % step === 0 || i === chartData.length - 1) {
            ctx.textAlign = 'center';
            ctx.fillStyle = '#475569';
            ctx.font = '600 11px system-ui, -apple-system, sans-serif';
            ctx.fillText(d.periode, centerX, plotBottom + 22);
          }
        });

        // Garis Tren Total
        if (totalPoints.length > 0) {
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          totalPoints.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.stroke();

          // Titik dan angka total di atas titik
          totalPoints.forEach((pt) => {
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#0f172a';
            ctx.lineWidth = 2.5;
            ctx.stroke();

            ctx.textAlign = 'center';
            ctx.fillStyle = '#0f172a';
            ctx.font = '800 11px system-ui, -apple-system, sans-serif';
            ctx.fillText(String(pt.val), pt.x, pt.y - 11);
          });
        }
      }
      ctx.restore();

      y += chartHeight;

      // 4. TABEL RINGKASAN & KALKULASI TOTAL BAWAH
      const cols = [
        { label: 'NO', w: 60, align: 'center' as const },
        { label: 'PERIODE', w: 280, align: 'left' as const },
        { label: 'PENGAJUAN', w: 180, align: 'center' as const },
        { label: 'DIPROSES', w: 180, align: 'center' as const },
        { label: 'DITOLAK', w: 180, align: 'center' as const },
        { label: 'SELESAI', w: 200, align: 'center' as const },
        { label: 'TOTAL', w: contentWidth - 1080, align: 'center' as const },
      ];

      // Header Tabel
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.roundRect(padding, y, contentWidth, tableHeaderHeight, [12, 12, 0, 0]);
      ctx.fill();

      let cx = padding;
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 12px system-ui, -apple-system, sans-serif';
      cols.forEach((col) => {
        ctx.textAlign = col.align;
        const tx = col.align === 'center' ? cx + col.w / 2 : cx + 16;
        ctx.fillText(col.label, tx, y + 28);
        cx += col.w;
      });
      y += tableHeaderHeight;

      // Baris Data
      const rowsToDraw = chartData.slice(0, maxTableRows);
      rowsToDraw.forEach((row, idx) => {
        ctx.fillStyle = idx % 2 === 0 ? '#ffffff' : '#f8fafc';
        ctx.fillRect(padding, y, contentWidth, rowHeight);

        ctx.strokeStyle = '#e2e8f0';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padding, y + rowHeight);
        ctx.lineTo(padding + contentWidth, y + rowHeight);
        ctx.stroke();

        const values = [
          String(idx + 1),
          row.fullPeriode,
          String(row.pengajuan),
          String(row.diproses),
          String(row.ditolak),
          String(row.selesai),
          String(row.total)
        ];

        let rx = padding;
        cols.forEach((col, cIdx) => {
          ctx.textAlign = col.align;
          ctx.fillStyle = cIdx === 5 ? '#059669' : cIdx === 6 ? '#0f172a' : '#334155';
          ctx.font = cIdx >= 5 || cIdx === 1 ? '700 13px system-ui, -apple-system, sans-serif' : '500 13px system-ui, -apple-system, sans-serif';
          const tx = col.align === 'center' ? rx + col.w / 2 : rx + 16;
          ctx.fillText(values[cIdx], tx, y + 24);
          rx += col.w;
        });

        y += rowHeight;
      });

      // Baris Total Keseluruhan di paling bawah
      ctx.fillStyle = '#ecfdf5';
      ctx.beginPath();
      ctx.roundRect(padding, y, contentWidth, tableTotalHeight, [0, 0, 12, 12]);
      ctx.fill();

      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(padding, y, contentWidth, tableTotalHeight);

      const totalVals = [
        '',
        'TOTAL KESELURUHAN',
        String(totalPengajuan),
        String(totalDiproses),
        String(totalDitolak),
        String(totalSelesai),
        String(grandTotal)
      ];
      let fx = padding;
      cols.forEach((col, cIdx) => {
        ctx.textAlign = col.align;
        ctx.fillStyle = '#065f46';
        ctx.font = '800 14px system-ui, -apple-system, sans-serif';
        const tx = col.align === 'center' ? fx + col.w / 2 : fx + 16;
        ctx.fillText(totalVals[cIdx], tx, y + 28);
        fx += col.w;
      });

      y += tableTotalHeight + 28;

      // Footer
      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748b';
      ctx.font = '500 12px system-ui, -apple-system, sans-serif';
      ctx.fillText(
        `Dicetak dari Portal Satu Data Garut pada ${new Date().toLocaleDateString('id-ID', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })}`,
        padding,
        y + 12
      );

      // Download PNG
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `Grafik_Rekapan_Permohonan_${filterTahun || 'SemuaTahun'}_${filterBulan || 'SemuaBulan'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      Swal.fire({
        icon: 'success',
        title: 'Gambar Berhasil Diekspor!',
        text: `Laporan & grafik periode ${filterBulan || 'Semua Bulan'} ${filterTahun || 'Semua Tahun'} telah diunduh.`,
        timer: 2000,
        showConfirmButton: false
      });
    } catch (err) {
      console.error('Export image error:', err);
      Swal.fire('Gagal', 'Terjadi kesalahan saat membuat gambar laporan.', 'error');
    } finally {
      setIsExportingImage(false);
    }
  };

  return (
    <div className="p-6 lg:p-10 bg-slate-50 min-h-screen text-left">

      {/* CSS Stylesheet Khusus Mode Print / Cetak PDF */}
      <style dangerouslySetInnerHTML={{__html: `
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm 15mm 15mm 15mm;
          }
          header, nav, aside, button, .no-print, select, input, .swal2-container {
            display: none !important;
          }
          body, .min-h-screen, .p-6, .p-8, .lg\\:p-10, main, .flex-1 {
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            overflow: visible !important;
            width: 100% !important;
          }
          .print-only {
            display: block !important;
          }
          .screen-only {
            display: none !important;
          }
          .print-table {
            width: 100% !important;
            border-collapse: collapse !important;
            margin-top: 1rem !important;
          }
          .print-table th, .print-table td {
            border: 1px solid #1e293b !important;
            padding: 6px 8px !important;
            color: #0f172a !important;
            font-size: 10pt !important;
          }
          .print-table th {
            background-color: #f1f5f9 !important;
            font-weight: 800 !important;
            text-transform: uppercase !important;
            letter-spacing: 0.5px !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          .print-table tr {
            page-break-inside: avoid !important;
          }
          .print-signatures {
            display: flex !important;
            justify-content: space-between !important;
            margin-top: 2.5rem !important;
            page-break-inside: avoid !important;
          }
          .signature-box {
            text-align: center !important;
            width: 240px !important;
          }
          .signature-space {
            height: 4.5rem !important;
          }
          .signature-line {
            border-top: 1px solid #0f172a !important;
            font-weight: bold !important;
            padding-top: 0.25rem !important;
          }
        }
        @media screen {
          .print-only {
            display: none !important;
          }
        }
      `}} />

      {/* ================= SECTION KHUSUS PRINT / CETAK FORMAL ================= */}
      <div className="print-only">
        <div className="flex items-center justify-between pb-2">
          <img src={logoGarut} alt="Logo Kab Garut" className="h-20 w-auto object-contain" />
          <div className="text-center flex-1 px-4">
            <h2 className="text-sm font-bold tracking-wide uppercase text-slate-800 leading-tight">Pemerintah Kabupaten Garut</h2>
            <h1 className="text-lg font-black tracking-wider uppercase text-slate-900 leading-tight">Dinas Komunikasi dan Informatika</h1>
            <p className="text-xs font-bold text-slate-700 mt-0.5">Bidang Penyelenggaraan Statistik Sektoral</p>
            <p className="text-[9pt] text-slate-600 leading-tight">Jl. Pembangunan No. 181, Sukagalih, Kec. Tarogong Kidul, Kabupaten Garut, Jawa Barat 44151</p>
            <p className="text-[8.5pt] text-slate-500 leading-tight">Portal: garutsatudata.garutkab.go.id | Email: diskominfo@garutkab.go.id</p>
          </div>
          <img src={logoGsd} alt="Logo Garut Satu Data" className="h-16 w-auto object-contain" />
        </div>

        <div className="border-b-2 border-slate-900 mb-0.5"></div>
        <div className="border-b-[1px] border-slate-900 mb-5"></div>

        <div className="text-center mb-4">
          <h3 className="text-base font-black uppercase text-slate-900 tracking-wide underline underline-offset-4">
            Laporan Rekapitulasi Permohonan Data
          </h3>
          <p className="text-xs font-semibold text-slate-700 mt-1">
            Periode: {filterBulan || 'Semua Bulan'} {filterTahun || 'Semua Tahun'}
          </p>
          <p className="text-[9pt] text-slate-500">
            Dicetak pada: {new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </p>
        </div>

        <div className="grid grid-cols-5 border border-slate-700 text-center py-2 mb-3 text-xs font-bold bg-slate-50">
          <div>Pengajuan: <span className="font-extrabold">{totalPengajuan}</span></div>
          <div>Diproses: <span className="font-extrabold">{totalDiproses}</span></div>
          <div>Ditolak: <span className="font-extrabold">{totalDitolak}</span></div>
          <div>Selesai: <span className="font-extrabold">{totalSelesai}</span></div>
          <div>Total Permohonan: <span className="font-extrabold">{grandTotal}</span></div>
        </div>

        <table className="print-table">
          <thead>
            <tr>
              <th style={{ width: '35px', textAlign: 'center' }}>No</th>
              <th style={{ textAlign: 'center' }}>Tahun</th>
              <th>Bulan</th>
              <th style={{ textAlign: 'center' }}>Pengajuan</th>
              <th style={{ textAlign: 'center' }}>Diproses</th>
              <th style={{ textAlign: 'center' }}>Ditolak</th>
              <th style={{ textAlign: 'center' }}>Selesai</th>
              <th style={{ textAlign: 'center' }}>Total</th>
            </tr>
          </thead>
          <tbody>
            {filteredData.length > 0 ? (
              filteredData.map((item, idx) => {
                const rowTotal = Number(item.dalam_pengajuan || 0) + Number(item.jumlah_diproses || 0) + Number(item.jumlah_ditolak || 0) + Number(item.jumlah_selesai || 0);
                return (
                  <tr key={idx}>
                    <td style={{ textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ textAlign: 'center' }}>{item.tahun}</td>
                    <td style={{ fontWeight: 600 }}>{item.bulan}</td>
                    <td style={{ textAlign: 'center' }}>{item.dalam_pengajuan}</td>
                    <td style={{ textAlign: 'center' }}>{item.jumlah_diproses}</td>
                    <td style={{ textAlign: 'center' }}>{item.jumlah_ditolak}</td>
                    <td style={{ textAlign: 'center', fontWeight: 600 }}>{item.jumlah_selesai}</td>
                    <td style={{ textAlign: 'center', fontWeight: 700 }}>{rowTotal}</td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} style={{ textAlign: 'center', padding: '15px' }}>Tidak ada data permohonan</td>
              </tr>
            )}
          </tbody>
          <tfoot>
            <tr style={{ fontWeight: 'bold', backgroundColor: '#f1f5f9' }}>
              <td colSpan={3} style={{ textAlign: 'center', textTransform: 'uppercase' }}>Total Keseluruhan</td>
              <td style={{ textAlign: 'center' }}>{totalPengajuan}</td>
              <td style={{ textAlign: 'center' }}>{totalDiproses}</td>
              <td style={{ textAlign: 'center' }}>{totalDitolak}</td>
              <td style={{ textAlign: 'center' }}>{totalSelesai}</td>
              <td style={{ textAlign: 'center' }}>{grandTotal}</td>
            </tr>
          </tfoot>
        </table>

        <div className="print-signatures">
          <div className="signature-box">
            <p className="text-xs font-semibold text-slate-700">Mengetahui,</p>
            <p className="text-xs font-black text-slate-900 uppercase mt-0.5">Kepala Bidang PSS</p>
            <div className="signature-space"></div>
            <div className="signature-line">
              ( ............................................ )
            </div>
            <p className="text-[9pt] text-slate-600 mt-0.5">NIP. ............................................</p>
          </div>

          <div className="signature-box">
            <p className="text-xs font-semibold text-slate-700">Garut, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
            <p className="text-xs font-black text-slate-900 uppercase mt-0.5">Pengelola Satu Data Garut</p>
            <div className="signature-space"></div>
            <div className="signature-line">
              ( ............................................ )
            </div>
            <p className="text-[9pt] text-slate-600 mt-0.5">Diskominfo Kabupaten Garut</p>
          </div>
        </div>
      </div>

      {/* ================= SCREEN UI (NO-PRINT) ================= */}
      <div className="screen-only">
        {/* HEADER */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end mb-8 gap-4 no-print">
          <div>
            <h1 className="text-3xl lg:text-4xl font-black text-slate-800 uppercase tracking-tight flex items-center gap-3">
              <Database size={36} className="text-brand-primary" /> Rekapan Permohonan
            </h1>
            <p className="text-slate-500 font-medium mt-1">Laporan rekapitulasi data dari Portal Satu Data Garut.</p>
          </div>

          {/* TOMBOL AKSI: LIHAT GRAFIK & EXPORT */}
          <div className="flex flex-wrap items-center gap-3 no-print">
            <button
              type="button"
              onClick={() => setShowChart((prev) => !prev)}
              className={`flex items-center gap-2 px-4 py-3 rounded-2xl text-xs font-bold border transition-all cursor-pointer shadow-xs ${
                showChart
                  ? 'bg-brand-dark text-white border-brand-dark'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <BarChart3 size={16} />
              {showChart ? 'Sembunyikan Grafik' : 'Lihat Grafik'}
            </button>

            <div className="flex flex-wrap bg-white rounded-2xl p-1.5 shadow-sm border border-slate-200">
              <button
                type="button"
                onClick={handleExportImage}
                disabled={isExportingImage}
                className="flex items-center gap-2 px-4 py-2.5 hover:bg-teal-50 hover:text-teal-700 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer disabled:opacity-50"
                title="Unduh Gambar PNG Beserta Grafik Sesuai Filter"
              >
                {isExportingImage ? <Loader2 size={16} className="animate-spin" /> : <ImageIcon size={16} />}
                Export Gambar
              </button>
              <div className="w-px h-7 bg-slate-200 mx-1 my-auto"></div>
              <button
                type="button"
                onClick={handlePrint}
                className="flex items-center gap-2 px-4 py-2.5 hover:bg-red-50 hover:text-red-600 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer"
                title="Cetak Laporan / Simpan PDF"
              >
                <Printer size={16} /> Export PDF
              </button>
              <div className="w-px h-7 bg-slate-200 mx-1 my-auto"></div>
              <button
                type="button"
                onClick={handleExportExcel}
                className="flex items-center gap-2 px-4 py-2.5 hover:bg-emerald-50 hover:text-emerald-600 rounded-xl text-xs font-bold text-slate-600 transition-colors cursor-pointer"
              >
                <FileSpreadsheet size={16} /> Excel
              </button>
            </div>
          </div>
        </div>

        {/* FILTER & STATISTIK CARD */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6 no-print">
          {/* Kolom Filter */}
          <div className="bg-white p-6 rounded-4xl shadow-sm border border-slate-200 flex flex-col justify-center gap-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-widest">
                <Filter size={16} /> Filter Data
              </div>
              {(filterTahun || filterBulan) && (
                <button
                  type="button"
                  onClick={() => {
                    setFilterTahun('');
                    setFilterBulan('');
                    setCurrentPage(1);
                  }}
                  className="text-[11px] font-bold text-brand-primary hover:underline cursor-pointer"
                >
                  Reset Filter
                </button>
              )}
            </div>
            <div className="flex gap-3">
              <div className="flex-1 bg-slate-50 rounded-xl p-2 border border-slate-100">
                <select
                  className="w-full bg-transparent border-none outline-none text-sm font-bold text-slate-700 cursor-pointer"
                  value={filterTahun}
                  onChange={(e) => { setFilterTahun(e.target.value); setCurrentPage(1); }}
                >
                  <option value="">Semua Tahun</option>
                  {uniqueYears.map((yr) => <option key={String(yr)} value={String(yr)}>{yr}</option>)}
                </select>
              </div>
              <div className="flex-1 bg-slate-50 rounded-xl p-2 border border-slate-100">
                <select
                  className="w-full bg-transparent border-none outline-none text-sm font-bold text-slate-700 cursor-pointer"
                  value={filterBulan}
                  onChange={(e) => { setFilterBulan(e.target.value); setCurrentPage(1); }}
                >
                  <option value="">Semua Bulan</option>
                  {BULAN_LIST.map((bln) => (
                    <option key={bln} value={bln}>{bln}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Kolom Summary Statistik */}
          <div className="lg:col-span-2 bg-brand-dark p-6 rounded-4xl shadow-xl text-white flex flex-col justify-center relative overflow-hidden">
            <div className="relative z-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-brand-primary mb-1">
                  Total Akumulasi ({filterBulan || 'Semua Bulan'} {filterTahun || 'Semua Tahun'})
                </p>
                <div className="text-3xl font-black">
                  {grandTotal} <span className="text-sm font-medium text-slate-400 normal-case">Permohonan</span>
                </div>
              </div>
              <div className="grid grid-cols-4 gap-4 sm:gap-6 text-right w-full sm:w-auto">
                <div>
                  <div className="text-xs font-bold text-slate-400 mb-1">Pengajuan</div>
                  <div className="text-xl font-black text-slate-200">{totalPengajuan}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 mb-1">Diproses</div>
                  <div className="text-xl font-black text-amber-400">{totalDiproses}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 mb-1">Ditolak</div>
                  <div className="text-xl font-black text-red-400">{totalDitolak}</div>
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-400 mb-1">Selesai</div>
                  <div className="text-xl font-black text-emerald-400">{totalSelesai}</div>
                </div>
              </div>
            </div>
            <Database size={120} className="absolute -right-6 -bottom-6 text-white opacity-5" />
          </div>
        </div>

        {/* GRAFIK KENAIKAN & PENURUNAN PERMOHONAN */}
        {showChart && (
          <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 p-6 sm:p-8 mb-6 no-print">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h2 className="text-lg font-black text-slate-800 flex items-center gap-2">
                  <BarChart3 size={20} className="text-brand-primary" />
                  Grafik Kenaikan & Penurunan Permohonan
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Menampilkan tren jumlah permohonan secara kronologis untuk periode:{' '}
                  <span className="font-bold text-slate-700">
                    {filterBulan || 'Semua Bulan'} {filterTahun || 'Semua Tahun'}
                  </span>
                </p>
              </div>

              {trendInfo && (
                <div
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border ${
                    trendInfo.isUp
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : trendInfo.isDown
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-slate-50 text-slate-600 border-slate-200'
                  }`}
                >
                  {trendInfo.isUp ? (
                    <TrendingUp size={16} />
                  ) : trendInfo.isDown ? (
                    <TrendingDown size={16} />
                  ) : null}
                  <span>
                    {trendInfo.isUp
                      ? `Naik +${trendInfo.diff} (${trendInfo.percent}%)`
                      : trendInfo.isDown
                      ? `Turun ${trendInfo.diff} (${trendInfo.percent}%)`
                      : 'Stabil (0%)'}{' '}
                    <span className="font-medium opacity-75">
                      ({trendInfo.fromLabel} → {trendInfo.toLabel})
                    </span>
                  </span>
                </div>
              )}
            </div>

            {loading ? (
              <div className="h-72 flex items-center justify-center text-slate-400 text-xs font-bold">
                <Loader2 className="animate-spin mr-2 text-brand-primary" size={20} /> Memuat grafik...
              </div>
            ) : chartData.length === 0 ? (
              <div className="h-64 flex flex-col items-center justify-center text-slate-400">
                <Inbox size={36} className="text-slate-200 mb-2" />
                <p className="text-xs font-bold uppercase tracking-wider">Tidak ada data untuk grafik</p>
              </div>
            ) : (
              <div className="w-full h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                    <defs>
                      <linearGradient id="totalTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0f172a" stopOpacity={0.18} />
                        <stop offset="95%" stopColor="#0f172a" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis
                      dataKey="periode"
                      tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                      axisLine={{ stroke: '#cbd5e1' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748b', fontWeight: 600 }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '16px',
                        border: '1px solid #e2e8f0',
                        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', fontWeight: 700, paddingTop: '12px' }} />
                    <Area
                      type="monotone"
                      dataKey="total"
                      name="Total Permohonan"
                      fill="url(#totalTrendGrad)"
                      stroke="none"
                    />
                    <Bar dataKey="selesai" name="Selesai" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="diproses" name="Diproses" fill="#f59e0b" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="pengajuan" name="Pengajuan" fill="#64748b" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Bar dataKey="ditolak" name="Ditolak" fill="#ef4444" radius={[6, 6, 0, 0]} maxBarSize={28} />
                    <Line
                      type="monotone"
                      dataKey="total"
                      name="Tren Total"
                      stroke="#0f172a"
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#ffffff', stroke: '#0f172a', strokeWidth: 2 }}
                      activeDot={{ r: 6 }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        )}

        {/* TABEL DATA SCREEN */}
        <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-200 overflow-hidden relative z-10 no-print">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50/80 border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <tr>
                  <th className="p-6 text-center w-16">No</th>
                  <th className="p-6">Periode</th>
                  <th className="p-6 text-center">Pengajuan</th>
                  <th className="p-6 text-center">Diproses</th>
                  <th className="p-6 text-center">Ditolak</th>
                  <th className="p-6 text-center text-emerald-600">Selesai</th>
                  <th className="p-6 text-center text-brand-dark bg-slate-100/50">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {loading ? (
                  <tr><td colSpan={7} className="p-20 text-center"><Loader2 className="animate-spin mx-auto text-brand-primary" size={40} /><p className="mt-4 font-bold text-slate-400 text-xs uppercase tracking-widest">Menghubungkan ke API...</p></td></tr>
                ) : currentItems.length > 0 ? (
                  currentItems.map((item, index) => {
                    const barisTotal = Number(item.dalam_pengajuan || 0) + Number(item.jumlah_diproses || 0) + Number(item.jumlah_ditolak || 0) + Number(item.jumlah_selesai || 0);
                    return (
                      <tr key={index} className="hover:bg-slate-50/80 group transition-colors">
                        <td className="p-6 text-center font-bold text-slate-400">{indexOfFirstItem + index + 1}</td>
                        <td className="p-6">
                          <div className="font-bold text-slate-800 text-sm flex items-center gap-2">
                            <Calendar size={14} className="text-brand-primary" /> {item.bulan} {item.tahun}
                          </div>
                        </td>
                        <td className="p-6 text-center font-bold text-slate-500">{item.dalam_pengajuan}</td>
                        <td className="p-6 text-center font-bold text-amber-500">{item.jumlah_diproses}</td>
                        <td className="p-6 text-center font-bold text-red-500">{item.jumlah_ditolak}</td>
                        <td className="p-6 text-center font-black text-emerald-500 text-lg">{item.jumlah_selesai}</td>
                        <td className="p-6 text-center font-black text-brand-dark bg-slate-50/50">{barisTotal}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan={7} className="p-20 text-center"><Inbox size={48} className="mx-auto text-slate-200 mb-4"/><p className="font-bold text-slate-400 uppercase tracking-widest">Tidak Ada Rekapan Data</p></td></tr>
                )}
              </tbody>

              {/* KALKULASI TOTAL KESELURUHAN DI PALING BAWAH */}
              {!loading && filteredData.length > 0 && (
                <tfoot className="bg-slate-100/90 border-t-2 border-slate-200">
                  <tr>
                    <td colSpan={2} className="p-6 text-left sm:text-right font-black text-xs uppercase tracking-widest text-slate-700">
                      Total Keseluruhan ({filteredData.length} Periode)
                    </td>
                    <td className="p-6 text-center font-black text-slate-700 text-base">{totalPengajuan}</td>
                    <td className="p-6 text-center font-black text-amber-600 text-base">{totalDiproses}</td>
                    <td className="p-6 text-center font-black text-red-600 text-base">{totalDitolak}</td>
                    <td className="p-6 text-center font-black text-emerald-600 text-lg">{totalSelesai}</td>
                    <td className="p-6 text-center font-black text-white bg-brand-dark text-lg">{grandTotal}</td>
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        {/* PAGINATION SCREEN */}
        <div className="mt-6 flex justify-between items-center px-4 no-print">
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Menampilkan halaman {currentPage} dari {totalPages || 1}
          </p>
          <div className="flex gap-2">
            <button onClick={() => setCurrentPage((p) => Math.max(1, p - 1))} disabled={currentPage === 1} className="p-3 rounded-xl bg-white border border-slate-200 disabled:opacity-30 shadow-sm hover:bg-slate-50 cursor-pointer"><ChevronLeft size={16} /></button>
            <button onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0} className="p-3 rounded-xl bg-white border border-slate-200 disabled:opacity-30 shadow-sm hover:bg-slate-50 cursor-pointer"><ChevronRight size={16} /></button>
          </div>
        </div>
      </div>

    </div>
  );
};

export default RekapanPermohonan;
