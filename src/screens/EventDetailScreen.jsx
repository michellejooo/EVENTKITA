import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar,
  MapPin,
  Users,
  ShieldCheck,
  Share2,
  Bookmark,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Video,
  User as UserIcon,
  Phone,
  Mail,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { QRCodeModal } from '../components/common/QRCodeModal';

export const EventDetailScreen = () => {
  const {
    events,
    selectedEventId,
    navigateTo,
    currentUser,
    registrations,
    registerForEvent,
    showToast,
  } = useApp();

  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('desc');
  const [bookmarked, setBookmarked] = useState(false);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [activeTicket, setActiveTicket] = useState(null);

  const [name, setName] = useState(currentUser?.name || '');
  const [nim, setNim] = useState(currentUser?.nim || '');
  const [email, setEmail] = useState(currentUser?.email || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [faculty, setFaculty] = useState(currentUser?.faculty || 'Fakultas Ilmu Komputer');
  const [notes, setNotes] = useState('');
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const event = events.find((e) => e.id === selectedEventId) || events[0];

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#F8F9FF]">
        <div className="text-center">
          <h2 className="text-xl font-bold text-slate-800">Event tidak ditemukan</h2>
          <button
            onClick={() => navigateTo('explore')}
            className="mt-4 px-4 py-2 bg-[#7048E8] text-white rounded-xl text-sm font-semibold"
          >
            Kembali ke Jelajah
          </button>
        </div>
      </div>
    );
  }

  const currentUserId = currentUser?.id;
  const existingRegistration = registrations.find(
    (r) => r.eventId === event.id && (r.userId === currentUserId || (currentUser && r.userEmail === currentUser.email))
  );

  const isFull = event.registeredCount >= event.quota;
  const isAvailable = event.status === 'approved' && !isFull;
  const quotaPercent = Math.min(100, Math.round((event.registeredCount / event.quota) * 100));

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      showToast('Tautan event disalin ke clipboard!', 'info');
    }
  };

  const handleOpenRegistration = () => {
    if (existingRegistration) {
      setActiveTicket(existingRegistration);
      setTicketModalOpen(true);
      return;
    }
    if (!currentUser) {
      showToast('Silakan masuk terlebih dahulu untuk mendaftar event.', 'info');
      navigateTo('login');
      return;
    }
    setName(currentUser.name || '');
    setNim(currentUser.nim || '');
    setEmail(currentUser.email || '');
    setPhone(currentUser.phone || '');
    setFaculty(currentUser.faculty || 'Fakultas Ilmu Komputer');
    setIsRegisterModalOpen(true);
  };

  const validateForm = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Nama lengkap wajib diisi';
    if (!email.trim() || !email.includes('@')) errs.email = 'Email kampus valid wajib diisi';
    if (!nim.trim()) errs.nim = 'NIM mahasiswa wajib diisi';
    if (!phone.trim()) errs.phone = 'Nomor WhatsApp wajib diisi';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitRegistration = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setIsSubmitting(true);
    const res = await registerForEvent(event.id, {
      name,
      nim,
      email,
      phone,
      faculty,
      notes,
    });
    setIsSubmitting(false);

    if (res.success && res.registration) {
      setIsRegisterModalOpen(false);
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch {}

      setActiveTicket(res.registration);
      setTicketModalOpen(true);
    } else {
      showToast(res.message, 'error');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
        <button
          onClick={() => navigateTo('explore')}
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-[#7048E8] transition py-1"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Daftar Event
        </button>
      </div>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 mt-4">
        <div className="bg-white rounded-3xl overflow-hidden border border-[#7048E8]/15 shadow-xl mb-8">
          <div className="relative aspect-video sm:max-h-[420px] w-full overflow-hidden bg-slate-900">
            <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover object-center" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/30 to-transparent" />

            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#7048E8] text-white shadow-md">
                {event.category}
              </span>
              {event.isOnline && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-blue-600 text-white shadow-md">
                  <Video className="w-3.5 h-3.5" /> Daring / Online
                </span>
              )}
              {event.status === 'approved' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white shadow-md">
                  <ShieldCheck className="w-3.5 h-3.5" /> Terverifikasi Kampus
                </span>
              )}
            </div>

            <div className="absolute top-4 right-4 flex items-center gap-2">
              <button
                onClick={() => setBookmarked(!bookmarked)}
                className={`p-2.5 rounded-full backdrop-blur-md transition ${
                  bookmarked ? 'bg-[#7048E8] text-white' : 'bg-black/40 text-white hover:bg-black/60'
                }`}
                title="Simpan Event"
              >
                <Bookmark className="w-4 h-4" />
              </button>
              <button
                onClick={handleShare}
                className="p-2.5 rounded-full bg-black/40 text-white hover:bg-black/60 backdrop-blur-md transition"
                title="Bagikan Tautan"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>

            <div className="absolute bottom-4 left-4 right-4 text-white">
              <h1 className="text-xl sm:text-3xl font-extrabold font-display leading-tight drop-shadow-md">
                {event.title}
              </h1>
              <p className="text-xs sm:text-sm text-slate-200 mt-1 line-clamp-1 drop-shadow-sm font-medium">
                {event.tagline || event.description}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center border-b border-slate-100 bg-[#FAF9FE]">
            <div className="md:col-span-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center shrink-0">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Jadwal Acara</span>
                <p className="text-sm font-bold text-slate-800">
                  {new Date(event.startDate).toLocaleDateString('id-ID', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                  })}
                </p>
                <p className="text-xs text-slate-500 font-medium">
                  {event.startTime} - {event.endTime} WIB
                </p>
              </div>
            </div>

            <div className="md:col-span-5 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF1FF] text-[#4169E1] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Lokasi / Media</span>
                <p className="text-sm font-bold text-slate-800 line-clamp-1">{event.location}</p>
                {event.isOnline && event.meetingLink ? (
                  <a
                    href={event.meetingLink}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-[#4169E1] font-semibold hover:underline flex items-center gap-1"
                  >
                    Tautan Zoom / GMeet <span className="text-[10px]">↗</span>
                  </a>
                ) : (
                  <span className="text-xs text-slate-500">Tatap Muka di Lingkungan Kampus</span>
                )}
              </div>
            </div>

            <div className="md:col-span-3 flex flex-col items-end justify-center">
              {existingRegistration ? (
                <button
                  onClick={() => {
                    setActiveTicket(existingRegistration);
                    setTicketModalOpen(true);
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20"
                >
                  <CheckCircle2 className="w-4 h-4" /> Lihat Tiket E-Pass
                </button>
              ) : isAvailable ? (
                <button
                  onClick={handleOpenRegistration}
                  className="w-full py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                >
                  <Sparkles className="w-4 h-4" /> Daftar Sekarang
                </button>
              ) : isFull ? (
                <button
                  disabled
                  className="w-full py-3 px-4 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed text-center"
                >
                  Kuota Penuh
                </button>
              ) : (
                <button
                  disabled
                  className="w-full py-3 px-4 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed text-center"
                >
                  Pendaftaran Ditutup
                </button>
              )}
            </div>
          </div>

          <div className="px-6 sm:px-8 py-3 bg-white flex flex-col sm:flex-row items-center justify-between gap-2 border-b border-slate-100">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <Users className="w-4 h-4 text-[#7048E8]" />
              <span>
                Kapasitas Peserta: <strong>{event.registeredCount}</strong> dari {event.quota} kursi terisi
              </span>
            </div>
            <div className="w-full sm:w-64 flex items-center gap-3">
              <div className="flex-1 bg-slate-100 rounded-full h-2 overflow-hidden">
                <div
                  className={`h-2 rounded-full ${isFull ? 'bg-rose-500' : 'bg-[#7048E8]'}`}
                  style={{ width: `${quotaPercent}%` }}
                />
              </div>
              <span className="text-xs font-bold text-slate-700">{quotaPercent}%</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-white rounded-2xl p-1.5 border border-[#7048E8]/10 shadow-xs flex gap-1 overflow-x-auto">
              <button
                onClick={() => setActiveTab('desc')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  activeTab === 'desc' ? 'bg-[#F1EDFF] text-[#7048E8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Tentang Acara
              </button>
              <button
                onClick={() => setActiveTab('rundown')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  activeTab === 'rundown' ? 'bg-[#F1EDFF] text-[#7048E8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Susunan Acara ({event.rundown.length})
              </button>
              <button
                onClick={() => setActiveTab('speakers')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  activeTab === 'speakers' ? 'bg-[#F1EDFF] text-[#7048E8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Pembicara ({event.speakers.length})
              </button>
              <button
                onClick={() => setActiveTab('benefits')}
                className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition ${
                  activeTab === 'benefits' ? 'bg-[#F1EDFF] text-[#7048E8] shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Fasilitas & Syarat
              </button>
            </div>

            {activeTab === 'desc' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xs space-y-6">
                <div>
                  <h3 className="text-lg font-bold text-slate-900 font-display mb-3">Deskripsi Kegiatan</h3>
                  <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">{event.description}</p>
                </div>

                <div className="p-5 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/15">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-[#7048E8] mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4" /> Mengapa Anda Harus Bergabung?
                  </h4>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>E-Sertifikat terverifikasi Biro Kemahasiswaan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Poin SKPI untuk syarat kelulusan sarjana</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Relasi profesional & teman lintas jurusan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Wawasan praktis standar dunia kerja</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {activeTab === 'rundown' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xs">
                <h3 className="text-lg font-bold text-slate-900 font-display mb-4">Susunan Acara (Rundown)</h3>
                <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#7048E8]/20">
                  {event.rundown.map((item, idx) => (
                    <div key={idx} className="relative group">
                      <div className="absolute -left-6 top-1 w-5 h-5 rounded-full bg-white border-2 border-[#7048E8] flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-[#7048E8]" />
                      </div>
                      <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 hover:border-[#7048E8]/30 transition">
                        <span className="text-xs font-bold text-[#7048E8] block mb-0.5">{item.time}</span>
                        <h4 className="text-sm font-semibold text-slate-800">{item.activity}</h4>
                        {item.speaker && <p className="text-xs text-slate-500 mt-1">Pembicara: {item.speaker}</p>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'speakers' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xs">
                <h3 className="text-lg font-bold text-slate-900 font-display mb-4">Pembicara & Pengisi Acara</h3>
                {event.speakers.length === 0 ? (
                  <p className="text-xs text-slate-500">Informasi pembicara belum ditambahkan oleh panitia.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {event.speakers.map((spk, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl border border-slate-100 bg-[#F8F9FF] flex items-center gap-4"
                      >
                        <img
                          src={spk.avatar}
                          alt={spk.name}
                          className="w-14 h-14 rounded-full object-cover ring-2 ring-[#7048E8]/20 shrink-0"
                        />
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-slate-900 truncate">{spk.name}</h4>
                          <p className="text-xs font-semibold text-[#7048E8] mt-0.5 truncate">{spk.role}</p>
                          <p className="text-[11px] text-slate-500 truncate">{spk.organization}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'benefits' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xs space-y-6">
                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display mb-3">Fasilitas yang Didapat</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {event.benefits.map((benefit, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-slate-700 bg-emerald-50/50 p-2.5 rounded-xl border border-emerald-100"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-slate-900 font-display mb-3">Syarat & Ketentuan</h3>
                  <div className="space-y-2">
                    {event.requirements.map((req, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-100"
                      >
                        <AlertCircle className="w-4 h-4 text-[#7048E8] shrink-0 mt-0.5" />
                        <span>{req}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 border border-[#7048E8]/10 shadow-xs">
              <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400 block mb-3">
                Penyelenggara Kegiatan
              </span>
              <div className="flex items-center gap-3">
                <img
                  src={event.organizerAvatar}
                  alt={event.organizerName}
                  className="w-12 h-12 rounded-2xl object-cover ring-2 ring-[#7048E8]/15"
                />
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{event.organizerName}</h4>
                  <p className="text-xs text-slate-500 truncate">{event.organizerFaculty}</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span className="truncate">{event.organizerContact}</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Panitia Resmi Terdaftar di Kampus</span>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-[#7048E8]/10 shadow-xs">
              <h4 className="text-sm font-bold text-slate-900 font-display mb-3">Informasi Pendaftaran</h4>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Biaya:</span>
                  <span className="font-bold text-[#7048E8]">
                    {event.price === 0 ? 'GRATIS' : `Rp ${event.price.toLocaleString('id-ID')}`}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Batas Registrasi:</span>
                  <span className="font-semibold text-slate-800">{event.registrationDeadline}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500">Sisa Kuota:</span>
                  <span className="font-bold text-slate-900">{Math.max(0, event.quota - event.registeredCount)} tempat</span>
                </div>
              </div>

              <div className="mt-6">
                {existingRegistration ? (
                  <button
                    onClick={() => {
                      setActiveTicket(existingRegistration);
                      setTicketModalOpen(true);
                    }}
                    className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Buka E-Tiket Saya
                  </button>
                ) : isAvailable ? (
                  <button
                    onClick={handleOpenRegistration}
                    className="w-full py-3 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                  >
                    <Sparkles className="w-4 h-4" /> Daftar Sekarang
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full py-3 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold cursor-not-allowed text-center"
                  >
                    Pendaftaran Tidak Tersedia
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-2xl animate-in zoom-in-95 duration-200 max-h-[90vh] overflow-y-auto"
            style={{
              boxShadow: '0px 20px 32px -8px rgba(30, 20, 70, 0.2)',
            }}
          >
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] text-[#7048E8] font-bold uppercase tracking-wider">Formulir Peserta</span>
                <h3 className="text-xl font-bold text-slate-900 font-display">Konfirmasi Pendaftaran</h3>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/15 mb-4 text-xs text-slate-700">
              <p className="font-bold text-[#7048E8] mb-0.5">{event.title}</p>
              <p className="text-slate-500">
                {event.startDate} • {event.location}
              </p>
            </div>

            <form onSubmit={handleSubmitRegistration} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap Mahasiswa</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama Lengkap"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                  />
                </div>
                {formErrors.name && <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.name}</p>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">NIM Mahasiswa</label>
                  <div className="relative">
                    <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="text"
                      value={nim}
                      onChange={(e) => setNim(e.target.value)}
                      placeholder="13521045"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                    />
                  </div>
                  {formErrors.nim && <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.nim}</p>}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="08123456789"
                      className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                    />
                  </div>
                  {formErrors.phone && <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.phone}</p>}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Kampus</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi@mahasiswa.ac.id"
                    className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                  />
                </div>
                {formErrors.email && <p className="text-[11px] text-rose-500 mt-0.5">{formErrors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Fakultas / Program Studi</label>
                <input
                  type="text"
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  placeholder="Fakultas Ilmu Komputer"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Khusus / Pertanyaan untuk Pembicara (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Contoh: Ingin memperdalam implementasi model AI di mobile app..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center gap-2 shadow-md shadow-[#7048E8]/20"
                >
                  {isSubmitting ? (
                    <span>Memproses...</span>
                  ) : (
                    <>
                      <span>Konfirmasi & Dapatkan Tiket</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <QRCodeModal registration={activeTicket} isOpen={ticketModalOpen} onClose={() => setTicketModalOpen(false)} />
    </div>
  );
};
