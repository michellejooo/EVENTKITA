import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Image as ImageIcon,
  Plus,
  Video,
  FileText,
  Users,
  ExternalLink,
  X,
} from 'lucide-react';

export const DocumentationScreen = () => {
  const { documentations, saveDocumentationItem, currentUser, events } = useApp();

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

  const [eventId, setEventId] = useState(events[0]?.id || '');
  const [summary, setSummary] = useState('');
  const [attendeeCount, setAttendeeCount] = useState(120);
  const [photosInput, setPhotosInput] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [presentationUrl, setPresentationUrl] = useState('');

  const canUpload = currentUser?.role === 'panitia' || currentUser?.role === 'admin';

  const handleUploadSubmit = (e) => {
    e.preventDefault();
    if (!summary.trim()) return;

    const targetEvent = events.find((ev) => ev.id === eventId);

    const photosList = photosInput
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const newDoc = {
      id: `doc-${Date.now()}`,
      eventId,
      eventTitle: targetEvent?.title || 'Kegiatan Mahasiswa',
      summary,
      attendeeCount: Number(attendeeCount),
      photos:
        photosList.length > 0
          ? photosList
          : [
              'https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=800&q=80',
              'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
            ],
      videoUrl: videoUrl || undefined,
      presentationUrl: presentationUrl || undefined,
      uploadedBy: currentUser ? `${currentUser.name} (${currentUser.role})` : 'Panitia Kegiatan',
      uploadedAt: new Date().toISOString(),
    };

    saveDocumentationItem(newDoc);
    setIsUploadModalOpen(false);
    setSummary('');
    setPhotosInput('');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#F1EDFF] text-[#7048E8]">
                <ImageIcon className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                Galeri & Rekapitulasi
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Dokumentasi Kegiatan Kampus
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Jelajahi memori, galeri foto, cuplikan video kegiatan, dan materi presentasi kegiatan yang telah terlaksana.
            </p>
          </div>

          {canUpload && (
            <button
              onClick={() => setIsUploadModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center gap-2 shadow-md shadow-[#7048E8]/20 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> + Unggah Dokumentasi
            </button>
          )}
        </div>

        <div className="space-y-8">
          {documentations.map((doc) => (
            <div
              key={doc.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-sm space-y-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
                <div>
                  <span className="text-[11px] font-bold text-[#7048E8] uppercase tracking-wider block">
                    Dokumentasi Resmi
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display mt-0.5">{doc.eventTitle}</h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Diunggah oleh: <strong>{doc.uploadedBy}</strong> •{' '}
                    {new Date(doc.uploadedAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#EBF1FF] text-[#4169E1]">
                    <Users className="w-3.5 h-3.5" /> {doc.attendeeCount} Peserta Hadir
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">{doc.summary}</p>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  Galeri Foto ({doc.photos.length})
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {doc.photos.map((photo, pIdx) => (
                    <div
                      key={pIdx}
                      onClick={() => setSelectedPhoto(photo)}
                      className="aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 cursor-pointer group relative"
                    >
                      <img
                        src={photo}
                        alt="Dokumentasi"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white">
                        <span className="text-xs font-bold px-2.5 py-1 bg-black/60 rounded-full backdrop-blur-xs">
                          Perbesar
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {(doc.videoUrl || doc.presentationUrl) && (
                <div className="flex flex-wrap gap-3 pt-3 border-t border-slate-100">
                  {doc.videoUrl && (
                    <a
                      href={doc.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 transition"
                    >
                      <Video className="w-4 h-4 text-rose-500" />
                      <span>Tonton Rekaman Video Kegiatan</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}
                  {doc.presentationUrl && (
                    <a
                      href={doc.presentationUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 border border-slate-200 transition"
                    >
                      <FileText className="w-4 h-4 text-[#7048E8]" />
                      <span>Unduh Slide Materi (PDF)</span>
                      <ExternalLink className="w-3 h-3 text-slate-400" />
                    </a>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {selectedPhoto && (
        <div
          onClick={() => setSelectedPhoto(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
        >
          <div className="relative max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden shadow-2xl">
            <button
              onClick={() => setSelectedPhoto(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/60 text-white hover:bg-black/80 transition"
            >
              <X className="w-5 h-5" />
            </button>
            <img src={selectedPhoto} alt="Full preview" className="w-full h-auto max-h-[85vh] object-contain" />
          </div>
        </div>
      )}

      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 font-display">Unggah Dokumentasi Event</h3>
              <button
                onClick={() => setIsUploadModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Event Selesai</label>
                <select
                  value={eventId}
                  onChange={(e) => setEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Jumlah Peserta Hadir Riil</label>
                <input
                  type="number"
                  min="1"
                  value={attendeeCount}
                  onChange={(e) => setAttendeeCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ringkasan Kegiatan & Dampak</label>
                <textarea
                  rows={3}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Ceritakan jalannya acara, antusiasme peserta, dan output kegiatan..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Tautan Foto Dokumentasi (Satu URL per baris)
                </label>
                <textarea
                  rows={3}
                  value={photosInput}
                  onChange={(e) => setPhotosInput(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono text-[11px]"
                />
                <span className="text-[11px] text-slate-400">Kosongkan untuk menggunakan foto default beresolusi tinggi</span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tautan Video YouTube (Opsional)</label>
                <input
                  type="url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Tautan Materi / Handbook PDF (Opsional)</label>
                <input
                  type="url"
                  value={presentationUrl}
                  onChange={(e) => setPresentationUrl(e.target.value)}
                  placeholder="https://campus.ac.id/materials/handbook.pdf"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white font-bold"
                >
                  Publikasikan Dokumentasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
