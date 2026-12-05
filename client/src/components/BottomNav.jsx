import { NavLink } from 'react-router-dom';
import { Home, ScanLine, Clock, User } from 'lucide-react';

const items = [
  { to: '/app/dashboard', label: 'Beranda', icon: Home },
  { to: '/app/koreksi', label: 'Koreksi', icon: ScanLine },
  { to: '/app/riwayat', label: 'Riwayat', icon: Clock },
  { to: '/app/profil', label: 'Profil', icon: User },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-2xl z-30 bg-white/95 backdrop-blur-md border-t border-[#EAE3D5] px-4 py-2 flex items-center justify-around">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-4 py-1.5 rounded-xl text-[11px] transition ${
              isActive ? 'text-tealbrand-600 bg-tealbrand-50 font-semibold' : 'text-slate-400 hover:text-navy'
            }`
          }
        >
          <Icon className="w-5 h-5" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
