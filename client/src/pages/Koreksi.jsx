import { useState } from 'react';
import { ScanLine, UploadCloud } from 'lucide-react';
import { api } from '../api/client';

export default function Koreksi() {
  const [preview, setPreview] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const onPickFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setErr('');
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api('/api/corrections', { method: 'POST', body: fd });
      setResult(res);
    } catch (ex) {
      setErr(ex.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-5">
      <div>
        <p className="text-[10px] font-bold tracking-[1.7px] text-[#6e9a86] uppercase mb-1.5">EVALUASI AI</p>
        <h1 className="text-2xl font-bold text-[#193732]">Koreksi Tulisan Arab</h1>
        <p className="text-xs text-[#778780] mt-1">
          Unggah foto tulisan tangan Bahasa Arab untuk memeriksa ketepatan harakat, imla&rsquo;, nahwu, dan sharaf.
        </p>
      </div>

      <div className="q-card p-6 space-y-4">
        <div className="h-64 rounded-xl bg-[#f8f7f0] border-2 border-dashed border-[#cadccf] flex flex-col items-center justify-center overflow-hidden gap-2">
          {preview ? (
            <img src={preview} alt="Pratinjau tulisan Arab" className="w-full h-full object-contain" />
          ) : (
            <>
              <span className="w-12 h-12 rounded-xl bg-[#e7f0e9] text-[#397766] flex items-center justify-center">
                <UploadCloud className="w-6 h-6" />
              </span>
              <span className="text-xs font-medium text-[#778780]">Pilih atau potret foto tulisan Arab</span>
            </>
          )}
        </div>

        <label className="q-btn-primary w-full cursor-pointer">
          <ScanLine className="w-4 h-4" />
          <span>{busy ? 'Memeriksa tulisan...' : 'Unggah / Pindai Foto'}</span>
          <input type="file" accept="image/*" capture="environment" onChange={onPickFile} className="hidden" />
        </label>

        {err && (
          <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5 text-center">
            {err}
          </p>
        )}
      </div>

      {result && (
        <div className="q-card p-6 space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#e8ebe2]">
            <div>
              <p className="text-[10px] font-bold tracking-[1.5px] text-[#778780] uppercase">HASIL EVALUASI</p>
              <h2 className="text-lg font-bold text-[#193732] mt-0.5">Skor Koreksi Tulisan</h2>
            </div>
            <span className="px-4 py-1.5 rounded-full bg-[#e7f0e9] text-[#397766] font-display font-bold text-xl">
              {result.score} <small className="font-sans text-xs font-normal text-[#778780]">/ 100</small>
            </span>
          </div>

          {result.corrected_text && (
            <div className="p-4 rounded-xl bg-[#f0f3e9] text-right">
              <p className="text-[10px] font-bold text-[#6e9a86] uppercase mb-1 text-left">Teks Terkoreksi</p>
              <p className="font-arabic text-2xl text-[#193732] leading-loose" dir="rtl">
                {result.corrected_text}
              </p>
            </div>
          )}

          {result.feedback && <p className="text-xs text-[#4a5d55] leading-relaxed">{result.feedback}</p>}
        </div>
      )}
    </div>
  );
}
