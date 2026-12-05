import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { api } from '../api/client';

export default function Riwayat() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    api('/api/corrections').then(setItems).catch(() => {});
  }, []);

  return (
    <div className="max-w-4xl space-y-5">
      <div>
        <p className="text-[10px] font-bold tracking-[1.7px] text-[#6e9a86] uppercase mb-1.5">ARSIP LATIHAN</p>
        <h1 className="text-2xl font-bold text-[#193732]">Riwayat Koreksi</h1>
      </div>

      {items.length ? (
        <div className="space-y-3">
          {items.map((r) => (
            <div key={r.id} className="q-card p-5 flex items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="font-arabic text-xl text-[#193732] truncate" dir="rtl">
                  {r.corrected_text}
                </p>
                <p className="text-[11px] text-[#778780] mt-1">{r.created_at}</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#e7f0e9] text-[#397766] text-xs font-bold shrink-0">
                Skor {r.score}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <div className="q-card p-12 text-center">
          <Clock className="w-9 h-9 text-[#397766] mx-auto mb-3" />
          <h2 className="text-lg font-bold text-[#193732]">Belum ada riwayat koreksi</h2>
          <p className="text-xs text-[#778780] mt-1.5">
            Mulai pindai tulisan Arabmu di menu Koreksi agar catatan belajarmu tersimpan di sini.
          </p>
        </div>
      )}
    </div>
  );
}
