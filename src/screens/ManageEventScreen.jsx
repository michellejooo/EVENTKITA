import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ArrowLeft,
  Calendar,
  Clock,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  Building2,
} from 'lucide-react';

const CURATED_POSTERS = [
  {
    name: 'Tech & Hackathon',
    url: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Music & Art Concert',
    url: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Career & Networking',
    url: 'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Sports Championship',
    url: 'https://images.unsplash.com/photo-1546519638-68e109498ffc?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'UI/UX & Design Workshop',
    url: 'https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80',
  },
  {
    name: 'Academic Conference',
    url: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
  },
];

export const ManageEventScreen = () => {
  const { events, selectedEventId, saveEventItem, navigateTo, currentUser, categories, venues } = useApp();

  const existingEvent = events.find((e) => e.id === selectedEventId);
  const isEditing = Boolean(existingEvent);

  const [title, setTitle] = useState(existingEvent?.title || '');
  const [tagline, setTagline] = useState(existingEvent?.tagline || '');
  const [description, setDescription] = useState(existingEvent?.description || '');
  const [category, setCategory] = useState(existingEvent?.category || categories[0]?.name || 'Teknologi & AI');
  const [posterUrl, setPosterUrl] = useState(existingEvent?.posterUrl || CURATED_POSTERS[0].url);
  const [startDate, setStartDate] = useState(existingEvent?.startDate || '2026-11-30');
  const [endDate] = useState(existingEvent?.endDate || '2026-11-30');
  const [startTime, setStartTime] = useState(existingEvent?.startTime || '09:00');
  const [endTime, setEndTime] = useState(existingEvent?.endTime || '15:00');
  const [registrationDeadline, setRegistrationDeadline] = useState(existingEvent?.registrationDeadline || '2026-11-28');
  const [location, setLocation] = useState(existingEvent?.location || 'Auditorium Kampus Utama');
  const [isOnline, setIsOnline] = useState(existingEvent?.isOnline || false);
  const [meetingLink, setMeetingLink] = useState(existingEvent?.meetingLink || '');
  const [quota, setQuota] = useState(existingEvent?.quota || 200);
  const [price, setPrice] = useState(existingEvent?.price || 0);

  const [rundown, setRundown] = useState(
    existingEvent?.rundown || [
      { time: '08:30 - 09:00', activity: 'Registrasi & Penukaran E-Tiket' },
      { time: '09:00 - 11:30', activity: 'Sesi Utama & Pemaparan Materi' },
      { time: '11:30 - 12:30', activity: 'Tanya Jawab & Penutupan' },
    ]
  );

  const [speakers, setSpeakers] = useState(
    existingEvent?.speakers || [
      {
        name: 'Pembicara Tamu Ahli',
        role: 'Keynote Speaker',
        organization: 'Industri Terkemuka',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      },
    ]
  );

  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Judul event wajib diisi';
    if (!description.trim()) errs.description = 'Deskripsi event wajib diisi';
    if (!location.trim()) errs.location = 'Lokasi atau platform event wajib diisi';
    if (quota <= 0) errs.quota = 'Kuota harus lebih besar dari 0';
    if (!startDate) errs.startDate = 'Tanggal pelaksanaan wajib diisi';
    if (!registrationDeadline) errs.registrationDeadline = 'Batas registrasi wajib diisi';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAddRundown = () => {
    setRundown([...rundown, { time: '13:00 - 14:00', activity: 'Sesi Lanjutan', speaker: '' }]);
  };

  const handleRemoveRundown = (index) => {
    setRundown(rundown.filter((_, i) => i !== index));
  };

  const handleUpdateRundown = (index, field, val) => {
    const updated = [...rundown];
    updated[index] = { ...updated[index], [field]: val };
    setRundown(updated);
  };

  const handleAddSpeaker = () => {
    setSpeakers([
      ...speakers,
      {
        name: 'Nama Pembicara',
        role: 'Praktisi / Narasumber',
        organization: 'Organisasi / Institusi',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=300&q=80',
      },
    ]);
  };

  const handleRemoveSpeaker = (index) => {
    setSpeakers(speakers.filter((_, i) => i !== index));
  };

  const handleUpdateSpeaker = (index, field, val) => {
    const updated = [...speakers];
    updated[index] = { ...updated[index], [field]: val };
    setSpeakers(updated);
  };

  const handleSave = async (status) => {
    if (!validateForm()) return;

    const eventPayload = {
      id: existingEvent ? existingEvent.id : `evt-${Date.now()}`,
      title,
      tagline,
      description,
      category,
      posterUrl,
      startDate,
      endDate,
      startTime,
      endTime,
      registrationDeadline,
      location,
      isOnline,
      meetingLink: isOnline ? meetingLink : undefined,
      quota: Number(quota),
      registeredCount: existingEvent ? existingEvent.registeredCount : 0,
      price: Number(price),
      status: currentUser?.role === 'admin' ? 'approved' : status,
      organizerId: currentUser ? currentUser.id : 'user-panitia-1',
      organizerName: currentUser?.organization || currentUser?.name || 'Himpunan Mahasiswa',
      organizerFaculty: currentUser?.faculty || 'Fakultas',
      organizerAvatar:
        currentUser?.avatar ||
        'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80',
      organizerContact: currentUser?.email || 'panitia@kampus.ac.id',
      rundown,
      speakers,
      benefits: [
        'E-Sertifikat Resmi Ber-SKPI',
        'Konsumsi / Snack untuk Peserta Luring',
        'Akses Materi & Rekaman Sesi',
      ],
      requirements: ['Mahasiswa aktif dengan KTM', 'Hadir tepat waktu dan mengisi presensi QR'],
      createdAt: existingEvent ? existingEvent.createdAt : new Date().toISOString(),
    };

    const ok = await saveEventItem(eventPayload);
    if (!ok) return;
    if (currentUser?.role === 'admin') {
      navigateTo('admin-dashboard');
    } else {
      navigateTo('panitia-dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => navigateTo('panitia-dashboard')}
            className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#7048E8] transition"
          >
            <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
          </button>
          <span className="text-xs text-slate-400">
            {isEditing ? 'Mode: Sunting Event' : 'Mode: Pembuatan Event Baru'}
          </span>
        </div>

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-sm space-y-8">
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900">
              {isEditing ? 'Sunting Data Event' : 'Buat Event & Ajukan Verifikasi'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Lengkapi informasi kegiatan mahasiswa dengan rinci. Event yang diajukan akan ditinjau oleh Biro Kemahasiswaan.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#7048E8] pb-2 border-b border-slate-100 flex items-center gap-2">
              <Sparkles className="w-4 h-4" /> 1. Informasi Utama & Branding
            </h3>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Judul Event <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Nusantara AI & Tech Summit 2026"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15"
              />
              {errors.title && <p className="text-xs text-rose-500 mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline Singkat</label>
              <input
                type="text"
                value={tagline}
                onChange={(e) => setTagline(e.target.value)}
                placeholder="Contoh: Membangun Ekosistem Generative AI untuk Talenta Muda"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kategori Event</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-[#7048E8]"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Biaya Pendaftaran (Rp)</label>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  placeholder="0 untuk gratis"
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
                <span className="text-[11px] text-slate-400 mt-0.5 block">Ketik 0 jika kegiatan gratis</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi Lengkap <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tuliskan latar belakang, tujuan acara, target audiens, dan gambaran materi kegiatan..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
              />
              {errors.description && <p className="text-xs text-rose-500 mt-1">{errors.description}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Poster Banner Event (Rasio 16:9)
              </label>
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <div className="w-full sm:w-48 aspect-video rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                  <img src={posterUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 w-full space-y-2">
                  <input
                    type="url"
                    value={posterUrl}
                    onChange={(e) => setPosterUrl(e.target.value)}
                    placeholder="Masukkan URL Gambar Poster"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                  />
                  <div className="text-[11px] text-slate-500 font-medium">Atau pilih poster template:</div>
                  <div className="flex flex-wrap gap-1.5">
                    {CURATED_POSTERS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setPosterUrl(preset.url)}
                        className={`text-[10px] px-2.5 py-1 rounded-lg border transition ${
                          posterUrl === preset.url
                            ? 'bg-[#F1EDFF] text-[#7048E8] border-[#7048E8] font-bold'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#7048E8] pb-2 border-b border-slate-100 flex items-center gap-2">
              <Calendar className="w-4 h-4" /> 2. Jadwal, Lokasi, & Kuota
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tanggal Pelaksanaan <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Batas Akhir Pendaftaran <span className="text-rose-500">*</span>
                </label>
                <input
                  type="date"
                  value={registrationDeadline}
                  onChange={(e) => setRegistrationDeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Mulai (WIB)</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Jam Selesai (WIB)</label>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kuota Maksimal Peserta <span className="text-rose-500">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={quota}
                  onChange={(e) => setQuota(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                />
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/15 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">Format Kegiatan Daring (Online Zoom/Meet)?</span>
                  <p className="text-[11px] text-slate-500">Aktifkan bila peserta bergabung melalui live video</p>
                </div>
                <input
                  type="checkbox"
                  checked={isOnline}
                  onChange={(e) => setIsOnline(e.target.checked)}
                  className="w-5 h-5 rounded text-[#7048E8] focus:ring-[#7048E8]"
                />
              </div>

              {isOnline ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Tautan Virtual Meeting</label>
                  <input
                    type="url"
                    value={meetingLink}
                    onChange={(e) => setMeetingLink(e.target.value)}
                    placeholder="https://zoom.us/j/123456789"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8] bg-white"
                  />
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <label className="block text-xs font-semibold text-slate-700">
                      Lokasi Gedung / Ruangan Kampus <span className="text-rose-500">*</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => navigateTo('proposals')}
                      className="text-[11px] font-bold text-[#4169E1] hover:underline flex items-center gap-1 self-start sm:self-auto"
                    >
                      <Building2 className="w-3.5 h-3.5" /> Ajukan Proposal, Booking Gedung &amp; Logistik &rarr;
                    </button>
                  </div>
                  {venues?.length > 0 && (
                    <select
                      value=""
                      onChange={(e) => {
                        if (e.target.value) setLocation(e.target.value);
                      }}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs bg-white text-slate-700 focus:outline-none focus:border-[#7048E8]"
                    >
                      <option value="">-- Pilih cepat dari daftar gedung kampus --</option>
                      {venues.map((v) => (
                        <option key={v.id} value={v.name}>
                          {v.name} (Kapasitas {v.capacity} • {v.building})
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Contoh: Gedung Graha Widya Lt. 2, Kampus Barat"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8] bg-white"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#7048E8] flex items-center gap-2">
                <Clock className="w-4 h-4" /> 3. Susunan Acara (Rundown)
              </h3>
              <button
                type="button"
                onClick={handleAddRundown}
                className="text-xs font-bold text-[#7048E8] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Sesi
              </button>
            </div>

            <div className="space-y-2">
              {rundown.map((item, index) => (
                <div key={index} className="p-3 rounded-2xl border border-slate-200 bg-slate-50 flex items-center gap-3">
                  <input
                    type="text"
                    value={item.time}
                    onChange={(e) => handleUpdateRundown(index, 'time', e.target.value)}
                    placeholder="Waktu (e.g. 09:00 - 10:30)"
                    className="w-36 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={item.activity}
                    onChange={(e) => handleUpdateRundown(index, 'activity', e.target.value)}
                    placeholder="Nama Aktivitas / Topik"
                    className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="text"
                    value={item.speaker || ''}
                    onChange={(e) => handleUpdateRundown(index, 'speaker', e.target.value)}
                    placeholder="Pembicara (opsional)"
                    className="w-40 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white hidden sm:block"
                  />
                  {rundown.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveRundown(index)}
                      className="text-rose-500 hover:text-rose-700 p-1"
                      title="Hapus Sesi"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold uppercase tracking-wider text-[#7048E8] flex items-center gap-2">
                <Users className="w-4 h-4" /> 4. Pembicara & Narasumber
              </h3>
              <button
                type="button"
                onClick={handleAddSpeaker}
                className="text-xs font-bold text-[#7048E8] hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Tambah Pembicara
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {speakers.map((spk, idx) => (
                <div key={idx} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50 relative group">
                  <button
                    type="button"
                    onClick={() => handleRemoveSpeaker(idx)}
                    className="absolute top-2 right-2 text-rose-400 hover:text-rose-600 p-1"
                    title="Hapus"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={spk.name}
                      onChange={(e) => handleUpdateSpeaker(idx, 'name', e.target.value)}
                      placeholder="Nama Lengkap & Gelar"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white font-semibold"
                    />
                    <input
                      type="text"
                      value={spk.role}
                      onChange={(e) => handleUpdateSpeaker(idx, 'role', e.target.value)}
                      placeholder="Jabatan / Peran"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                    <input
                      type="text"
                      value={spk.organization}
                      onChange={(e) => handleUpdateSpeaker(idx, 'organization', e.target.value)}
                      placeholder="Institusi / Perusahaan"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-end gap-3">
            <button
              type="button"
              onClick={() => handleSave('draft')}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Simpan sebagai Draft
            </button>

            <button
              type="button"
              onClick={() => handleSave('pending')}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isEditing ? 'Simpan Perubahan' : 'Ajukan Verifikasi ke Admin Kampus'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
