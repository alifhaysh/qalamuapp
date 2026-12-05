import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trophy, LogOut } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

const ROLE_LABEL = { siswa: 'Mahasiswa', dosen: 'Guru / Dosen' };

export default function Profil() {
  const { user, logout } = useAuth();
  const [report, setReport] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    api('/api/report').then(setReport).catch(() => {});
  }, []);

  return (
    <div className="max-w-2xl space-y-5">
      <div>
        <p className="text-[10px] font-bold tracking-[1.7px] text-[#6e9a86] uppercase mb-1.5">AKUN &amp; LAPORAN</p>
        <h1 className="text-2xl font-bold text-[#193732]">Profil &amp; Laporan Skor</h1>
      </div>

      <div className="q-card p-5 flex items-center justify-between gap-4">
        <div>
          <p className="text-base font-bold text-[#193732]">{user?.name}</p>
          <p className="text-xs text-[#778780] mt-0.5">{user?.email}</p>
        </div>
        <span className="px-3 py-1 rounded-full bg-[#e7f0e9] text-[#397766] text-xs font-bold">
          {ROLE_LABEL[user?.role] || user?.role}
        </span>
      </div>

      <div className="rounded-xl bg-[#eaf1e5] border border-[#dce9dd] p-6 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#4d826e]">Skor Rata-rata Keseluruhan</p>
          <p className="font-display text-4xl font-bold text-[#1e5748] mt-1">
            {report?.average_score ?? '–'}
            <span className="font-sans text-sm font-normal text-[#678274]"> / 100</span>
          </p>
        </div>
        <span className="w-12 h-12 rounded-xl bg-[#fffef9] text-[#397766] flex items-center justify-center border border-[#dce9dd]">
          <Trophy className="w-6 h-6" />
        </span>
      </div>

      <button
        type="button"
        onClick={() => {
          logout();
          navigate('/login');
        }}
        className="w-full h-11 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold inline-flex items-center justify-center gap-2 transition"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
}
