import { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import {
  LayoutDashboard,
  ScanLine,
  Clock,
  Video,
  User,
  Users,
  BookOpen,
  ChevronRight,
  CircleHelp,
  ArrowUpRight,
  LogOut,
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Koreksi from './pages/Koreksi';
import Riwayat from './pages/Riwayat';
import Profil from './pages/Profil';
import KelasVideo from './pages/KelasVideo';
import DosenPanel from './pages/DosenPanel';

const ROLE_LABEL = { siswa: 'Mahasiswa', dosen: 'Guru / Dosen' };

function SinglePageWorkspace() {
  const { user, loading, logout } = useAuth();
  const [tab, setTab] = useState('dashboard');

  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center text-sm text-[#778780] bg-[#f8f7f0]">
        Memuat ruang belajar Qalamu...
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  const isDosen = user.role === 'dosen';
  const initials = (user.username || user.name || 'Q')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  const menus = [
    { id: 'dashboard', label: 'Beranda', icon: LayoutDashboard, show: true },
    { id: 'koreksi', label: 'Koreksi', icon: ScanLine, show: true },
    { id: 'riwayat', label: 'Riwayat', icon: Clock, show: true },
    { id: 'video', label: 'Kelas Video', icon: Video, show: true },
    { id: 'dosen', label: 'Mahasiswa', icon: Users, show: isDosen },
    { id: 'profil', label: 'Profil', icon: User, show: true },
  ].filter((m) => m.show);

  const activeMenu = menus.find((m) => m.id === tab) || menus[0];

  return (
    <div className="app-shell">
      {/* Sidebar Kiri */}
      <aside className="q-sidebar">
        <button type="button" onClick={() => setTab('dashboard')} className="q-brand text-left">
          <span className="q-brand-mark" lang="ar">ق</span>
          <span>
            <span className="q-brand-title block">Qalamu</span>
            <small className="q-brand-sub">RUANG BELAJAR BAHASA ARAB</small>
          </span>
        </button>

        <div className="q-sidebar-label">MENU UTAMA</div>

        <nav aria-label="Navigasi utama" className="grid gap-1.5">
          {menus.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`q-nav-link ${tab === id ? 'selected' : ''}`}
            >
              <Icon className="w-[18px] h-[18px] shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {/* Guide Box */}
        <div className="q-sidebar-guide">
          <span className="inline-flex text-[#397766] mb-2.5">
            <CircleHelp className="w-5 h-5" />
          </span>
          <h3 className="text-[13px] font-bold text-[#193732] leading-snug">
            Belajar bersama,<br />tumbuh bersama.
          </h3>
          <p className="text-[11px] text-[#778780] leading-relaxed mt-1.5 mb-3">
            Pindai tulisan Arab &amp; pantau perkembangan belajarmu setiap hari.
          </p>
          <button
            type="button"
            onClick={() => setTab('koreksi')}
            className="w-full flex items-center justify-between text-[11px] font-bold text-[#397766] hover:text-[#285e50]"
          >
            <span>Mulai koreksi</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Role Badge */}
        <div className="q-class-label">
          <span className="q-class-badge">{isDosen ? 'D' : 'M'}</span>
          <div className="min-w-0">
            <p className="text-xs font-bold text-[#193732] truncate">{ROLE_LABEL[user.role] || user.role}</p>
            <small className="block text-[10px] text-[#778780] mt-0.5 truncate">Bahasa Arab · Qalamu AI</small>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="q-app-main">
        <header className="q-app-header">
          <div className="flex items-center gap-2.5 text-xs text-[#778780]">
            <BookOpen className="w-4 h-4 text-[#397766] hidden sm:block" />
            <button type="button" onClick={() => setTab('dashboard')} className="hover:text-[#193732]">
              Ruang Belajar
            </button>
            <ChevronRight className="w-3.5 h-3.5" />
            <strong className="font-semibold text-[#193732]">{activeMenu.label}</strong>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-full bg-[#e7f0e9] text-[#397766] font-bold text-xs flex items-center justify-center">
                {initials}
              </span>
              <div className="hidden sm:block leading-tight">
                <p className="text-xs font-semibold text-[#193732]">{user.username || user.name}</p>
                <p className="text-[10px] text-[#778780]">{ROLE_LABEL[user.role] || user.role}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#e8ebe2] bg-[#fffef9] hover:border-[#397766] hover:text-[#397766] text-xs font-semibold text-[#667d73] transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        <main className="q-dashboard">
          {tab === 'dashboard' && <Dashboard onNavigate={setTab} />}
          {tab === 'koreksi' && <Koreksi />}
          {tab === 'riwayat' && <Riwayat />}
          {tab === 'video' && <KelasVideo />}
          {tab === 'dosen' && isDosen && <DosenPanel />}
          {tab === 'profil' && <Profil />}
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-3 px-6 sm:px-9 py-5 border-t border-[#e8ebe2] text-[11px] text-[#778780]">
          <span>Qalamu · Ruang Belajar &amp; Koreksi Tulisan Bahasa Arab Berbasis AI</span>
          <span>Langkah kecil, ilmu yang besar.</span>
        </footer>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/app/*" element={<SinglePageWorkspace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
