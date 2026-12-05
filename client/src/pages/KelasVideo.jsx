import { useEffect, useState } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function KelasVideo() {
  const { user } = useAuth();
  const [videos, setVideos] = useState([]);
  const [q, setQ] = useState('');
  const [title, setTitle] = useState('');
  const [link, setLink] = useState('');
  const [showAdd, setShowAdd] = useState(false);

  const canManage = user?.role === 'dosen';

  const load = () => api('/api/videos').then(setVideos).catch(() => {});
  useEffect(() => { load(); }, []);

  const addVideo = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append('title', title);
    fd.append('link', link);
    await api('/api/videos', { method: 'POST', body: fd });
    setTitle('');
    setLink('');
    setShowAdd(false);
    load();
  };

  const delVideo = async (id) => {
    await api(`/api/videos/${id}`, { method: 'DELETE' });
    load();
  };

  const filtered = videos.filter((v) => v.title.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-xl font-bold text-navy">Kelas Video</h1>
        {canManage && (
          <button type="button" onClick={() => setShowAdd(!showAdd)} className="px-3 py-1.5 rounded-xl bg-tealbrand-500 text-white text-xs font-semibold flex items-center gap-1">
            <Plus className="w-4 h-4" /> Tambah Video
          </button>
        )}
      </div>

      {showAdd && canManage && (
        <form onSubmit={addVideo} className="bg-white rounded-2xl p-4 border border-[#EAE3D5] space-y-3">
          <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Judul Video" className="w-full h-10 px-3 rounded-xl border border-[#DFD8C8] text-sm" />
          <input type="url" value={link} onChange={(e) => setLink(e.target.value)} required placeholder="Tautan YouTube / Video" className="w-full h-10 px-3 rounded-xl border border-[#DFD8C8] text-sm" />
          <button type="submit" className="w-full h-10 rounded-xl bg-navy text-white text-xs font-semibold">Simpan Video</button>
        </form>
      )}

      <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari judul video..."
        className="w-full h-11 px-4 rounded-2xl border border-[#DFD8C8] bg-white text-sm" />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {filtered.map((v) => (
          <div key={v.id} className="bg-white rounded-2xl p-4 border border-[#EAE3D5] flex items-start justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-navy">{v.title}</h3>
              {v.link_url && <a href={v.link_url} target="_blank" rel="noreferrer" className="text-xs text-tealbrand-600 hover:underline mt-1 inline-block">Buka Video →</a>}
            </div>
            {canManage && (
              <button type="button" onClick={() => delVideo(v.id)} className="text-slate-400 hover:text-red-600 p-1">
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
