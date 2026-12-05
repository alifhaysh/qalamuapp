import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  PencilLine,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ROLE_LABEL = { siswa: 'Mahasiswa', dosen: 'Guru / Dosen' };
const BANNER_ILLUSTRATION =
  'https://images.hostinger.com/cafed2c3-e085-443a-b8ff-974704acfbe7/6243b13b-1993-4859-9737-337d2c81b7d4.png';

export default function Dashboard({ onNavigate }) {
  const { user } = useAuth();
  const [rem, setRem] = useState(null);
  const [report, setReport] = useState(null);
  const [totalCorrections, setTotalCorrections] = useState(0);

  useEffect(() => {
    api('/api/reminder/today').then(setRem).catch(() => {});
    api('/api/report').then(setReport).catch(() => {});
    api('/api/corrections')
      .then((rows) => setTotalCorrections(Array.isArray(rows) ? rows.length : 0))
      .catch(() => {});
  }, []);

  const isDosen = user?.role === 'dosen';
  const avgScore = report?.average_score ?? 0;
  const progressPct = Math.min(100, Math.round((totalCorrections / 10) * 100));

  const quickCards = [
    {
      id: 'koreksi',
      no: 'MENU 01',
      arabic: 'قَلَم',
      tag: 'AI MULTIMODAL',
      title: 'Koreksi Tulisan Arab',
      desc: 'Pindai foto tulisan tangan untuk cek harakat, imla’, nahwu, dan sharaf.',
      action: 'Mulai pindai',
    },
    {
      id: 'riwayat',
      no: 'MENU 02',
      arabic: 'تَارِيخ',
      tag: 'ARSIP BELAJAR',
      title: 'Riwayat Koreksi',
      desc: 'Lihat kembali seluruh catatan perbaikan dan perkembangan skormu.',
      action: 'Buka riwayat',
    },
    {
      id: 'video',
      no: 'MENU 03',
      arabic: 'فِيدِيُو',
      tag: 'MATERI VISUAL',
      title: 'Kelas Video',
      desc: isDosen
        ? 'Unggah dan kelola video pembelajaran Bahasa Arab untuk mahasiswa.'
        : 'Tonton materi video Bahasa Arab pilihan untuk memperdalam pemahaman.',
      action: 'Tonton kelas',
    },
    ...(isDosen
      ? [
          {
            id: 'dosen',
            no: 'MENU 04',
            arabic: 'طُلَّاب',
            tag: 'KHUSUS DOSEN',
            title: 'Pantau Mahasiswa',
            desc: 'Tinjau daftar mahasiswa, jumlah latihan, dan hasil koreksi AI mereka.',
            action: 'Lihat progres',
          },
        ]
      : []),
    {
      id: 'profil',
      no: isDosen ? 'MENU 05' : 'MENU 04',
      arabic: 'تَقْرِير',
      tag: 'EVALUASI DIRI',
      title: 'Profil & Laporan Skor',
      desc: 'Pantau ringkasan nilai rata-rata dan kelola informasi akunmu.',
      action: 'Buka laporan',
    },
  ];

  return (
    <div className="space-y-7">
      {/* Welcome Heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[10px] font-bold tracking-[1.7px] text-[#6e9a86] uppercase mb-2">
            SELAMAT DATANG DI QALAMU
          </p>
          <h1 className="text-2xl sm:text-[31px] font-bold text-[#193732] tracking-tight leading-snug">
            Assalamu&rsquo;alaikum, {user?.username || user?.name}
          </h1>
          <p className="text-xs text-[#778780] mt-1.5">
            {isDosen
              ? 'Senang bertemu kembali. Siap memantau progres Bahasa Arab mahasiswa hari ini?'
              : 'Senang bertemu denganmu. Siap belajar dan berlatih menulis Bahasa Arab hari ini?'}
          </p>
        </div>
        <span className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-[9px] bg-[#f0f4ec] border border-[#e2ebe0] text-[10px] font-semibold text-[#638375] tracking-wider uppercase">
          PERAN <strong className="font-display text-sm text-[#397766] normal-case">{ROLE_LABEL[user?.role] || user?.role}</strong>
        </span>
      </div>

      {/* Welcome Banner */}
      <section className="q-welcome-banner">
        <img
          src={BANNER_ILLUSTRATION}
          onError={(e) => {
            e.currentTarget.src = '/assets/hero-qalamu.jpg';
          }}
          alt="Ilustrasi buku terbuka untuk belajar Bahasa Arab"
        />
        <div className="q-banner-copy">
          <span className="inline-flex w-fit items-center gap-1.5 px-3 py-1 rounded-full bg-[#f6f9f0] border border-[#d7e6d8] text-[#4d826e] text-[10px] font-bold tracking-[1.2px]">
            <Sparkles className="w-3.5 h-3.5" /> BELAJAR BERSAMA QALAMU
          </span>
          <h2 className="text-2xl sm:text-[36px] font-bold text-[#1e5748] leading-[1.2] mt-4 mb-2.5 tracking-tight">
            Langkah kecil,<br />ilmu yang besar.
          </h2>
          <p className="text-xs text-[#678274] leading-relaxed max-w-[320px] mb-5">
            {isDosen
              ? 'Pantau latihan tulisan tangan mahasiswa dan bagikan materi Kelas Video dengan nyaman.'
              : 'Belajar huruf, harakat, dan kaidah Bahasa Arab dengan koreksi AI yang ramah dan jelas.'}
          </p>
          <div>
            <button
              type="button"
              onClick={() => onNavigate(isDosen ? 'dosen' : 'koreksi')}
              className="q-btn-primary"
            >
              <span>{isDosen ? 'Pantau mahasiswa' : 'Mulai koreksi tulisan'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Stats Row */}
      <section className="q-stats-row" aria-label="Ringkasan belajar">
        <div className="flex items-start gap-3.5 p-5 relative">
          <span className="inline-flex items-center justify-center bg-[#e8f1e8] text-[#397766] rounded-[9px] p-2.5">
            <BookOpen className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] text-[#778780]">Perjalanan belajarmu</span>
            <strong className="block font-display text-[26px] text-[#193732] leading-none my-2">
              {totalCorrections}
              <small className="font-sans text-[11px] font-normal text-[#778780]"> / 10 target</small>
            </strong>
            <div className="h-1 bg-[#eee9e4] max-w-[180px] rounded-full overflow-hidden mt-3">
              <div className="h-full bg-[#397766]" style={{ width: `${progressPct}%` }} />
            </div>
          </div>
          <ArrowUpRight className="w-4 h-4 text-[#778780] absolute right-4 top-4" />
        </div>

        <div className="flex items-start gap-3.5 p-5">
          <span className="inline-flex items-center justify-center bg-[#e8f1e8] text-[#397766] rounded-[9px] p-2.5">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] text-[#778780]">Koreksi selesai</span>
            <strong className="block font-display text-[26px] text-[#193732] leading-none my-2">
              {totalCorrections}
              <small className="font-sans text-[11px] font-normal text-[#778780]"> latihan</small>
            </strong>
            <p className="text-[10px] text-[#778780]">Pelan-pelan, kamu pasti bisa!</p>
          </div>
        </div>

        <div className="flex items-start gap-3.5 p-5">
          <span className="inline-flex items-center justify-center bg-[#e8f1e8] text-[#397766] rounded-[9px] p-2.5">
            <Trophy className="w-5 h-5" />
          </span>
          <div className="flex-1 min-w-0">
            <span className="text-[11px] text-[#778780]">Nilai rata-rata</span>
            <strong className="block font-display text-[26px] text-[#193732] leading-none my-2">
              {avgScore}
              <small className="font-sans text-[11px] font-normal text-[#778780]"> / 100</small>
            </strong>
            <p className="text-[10px] text-[#778780]">
              {totalCorrections ? 'Hebat! Teruskan semangatmu.' : 'Ayo, kumpulkan nilai pertamamu.'}
            </p>
          </div>
        </div>
      </section>

      {/* Main 2-Column Area: Quick Access Cards + Word/Reminder Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold tracking-[1.7px] text-[#778780] uppercase">RUANG BELAJAR</p>
              <h2 className="text-xl font-bold text-[#233e36] mt-1">Fitur Utama Qalamu</h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('koreksi')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#397766] hover:text-[#285e50]"
            >
              Mulai latihan <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {quickCards.map((c) => (
              <button key={c.id} type="button" onClick={() => onNavigate(c.id)} className="q-chapter-card">
                <div className="q-chapter-art">
                  <span className="absolute left-3 top-2.5 text-[9px] tracking-wider font-bold border border-white bg-white/75 text-[#193732] rounded px-1.5 py-0.5">
                    {c.no}
                  </span>
                  <span className="font-arabic text-[44px] font-semibold text-[#397766] relative z-10 pt-2" lang="ar" dir="rtl">
                    {c.arabic}
                  </span>
                  <span className="q-art-line" />
                </div>
                <div className="p-4">
                  <p className="text-[9px] font-semibold tracking-wider text-[#778780] uppercase">{c.tag}</p>
                  <h3 className="text-sm font-bold text-[#193732] mt-1.5">{c.title}</h3>
                  <p className="text-[11px] text-[#778780] leading-relaxed mt-1">{c.desc}</p>
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-[#e8ebe2] text-[#397766] text-xs font-semibold">
                    <span>{c.action}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Panel: Pengingat Hari Ini + Practice Callout */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="q-card p-5">
            <p className="inline-flex items-center gap-1.5 text-[10px] font-bold tracking-[1.5px] text-[#778780] uppercase">
              <Lightbulb className="w-3.5 h-3.5 text-[#397766]" /> PENGINGAT HARI INI
            </p>
            <p
              className="font-arabic text-2xl sm:text-[28px] text-center leading-loose text-[#397766] mt-4"
              lang="ar"
              dir="rtl"
            >
              {rem?.arabic || 'مُدَرِّسٌ'}
            </p>
            <h3 className="text-center text-sm font-bold text-[#233e36] mt-2">
              {rem?.source || 'Mudarris'}
            </h3>
            <p className="text-center text-[11px] text-[#778780] mt-1">
              {rem?.latin || 'Guru'}
            </p>
            <div className="h-px bg-[#e8ebe2] my-4" />
            <p className="text-[11px] text-[#778780] leading-relaxed">
              {rem?.translation ||
                'Tahukah kamu? Nama Qalamu terinspirasi dari kata qalam (pena). Dari pena, ilmu bermula.'}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('video')}
              className="w-full flex items-center justify-between text-xs font-semibold text-[#397766] hover:text-[#285e50] mt-4"
            >
              <span>Buka Kelas Video</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="rounded-xl bg-[#e8f1e8] border border-[#dce9dd] p-5 text-[#397766]">
            <PencilLine className="w-5 h-5" />
            <h3 className="text-sm font-bold mt-2.5 text-[#1e5748]">Sudah siap mencoba?</h3>
            <p className="text-xs text-[#678274] leading-relaxed mt-1.5">
              Unggah foto tulisan tangan Bahasa Arabmu dan dapatkan evaluasi harakat serta nahwu dalam hitungan detik.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('koreksi')}
              className="w-full flex items-center justify-between text-xs font-bold text-[#397766] hover:text-[#285e50] mt-4"
            >
              <span>Ayo berlatih</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
