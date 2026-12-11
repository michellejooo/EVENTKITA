import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  LayoutDashboard,
  CalendarPlus,
  Users,
  QrCode,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Edit,
  Trash2,
  TrendingUp,
  Building2,
  Bell,
  ArrowRight,
} from 'lucide-react';
import { ConfirmationModal } from '../components/common/ConfirmationModal';

export const PanitiaDashboardScreen = () => {
  const {
    events,
    registrations,
    currentUser,
    navigateTo,
    deleteEventItem,
    toggleParticipantAttendance,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState('all');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);

  const panitiaEvents = useMemo(() => {
    return events.filter((e) => {
      if (currentUser?.role === 'admin') return true;
      if (currentUser?.id) {
        return (
          e.organizerId === currentUser.id ||
          e.status === 'approved' ||
          e.status === 'completed' ||
          e.organizerName.toLowerCase().includes('himpunan') ||
          e.organizerName.toLowerCase().includes('bem')
        );
      }
      return true;
    });
  }, [events, currentUser]);

  const totalEvents = panitiaEvents.length;
  const totalRegistrations = panitiaEvents.reduce((acc, ev) => acc + ev.registeredCount, 0);
  const pendingCount = panitiaEvents.filter((ev) => ev.status === 'pending').length;

  const panitiaEventIds = useMemo(() => new Set(panitiaEvents.map((e) => e.id)), [panitiaEvents]);
  const relevantRegistrations = useMemo(
    () =>
      registrations
        .filter((r) => panitiaEventIds.has(r.eventId))
        .sort((a, b) => new Date(b.registeredAt).getTime() - new Date(a.registeredAt).getTime()),
    [registrations, panitiaEventIds]
  );
  const attendedCount = relevantRegistrations.filter((r) => r.checkedIn).length;
  const attendanceRate =
    relevantRegistrations.length > 0 ? Math.round((attendedCount / relevantRegistrations.length) * 100) : 0;

  const filteredEvents = useMemo(() => {
    if (statusFilter === 'all') return panitiaEvents;
    return panitiaEvents.filter((e) => e.status === statusFilter);
  }, [panitiaEvents, statusFilter]);

  const handlePromptDelete = (e) => {
    setEventToDelete(e);
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (eventToDelete) {
      deleteEventItem(eventToDelete.id);
      setEventToDelete(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Disetujui / Aktif
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 animate-pulse">
            <Clock className="w-3 h-3" /> Verifikasi Admin
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-blue-100 text-blue-800">
            ✓ Selesai
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
            <AlertTriangle className="w-3 h-3" /> Perlu Revisi
          </span>
        );
      case 'draft':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
            Draft
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#EBF1FF] text-[#4169E1]">
                <LayoutDashboard className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4169E1]">Organizer Workspace</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Dashboard Panitia &amp; Pengelola
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pantau seluruh siklus event: pembuatan proposal, verifikasi kampus, kuota pendaftaran, scanner presensi, hingga LPJ.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:flex-nowrap items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigateTo('proposals')}
              className="px-3.5 py-2.5 rounded-xl border border-[#7048E8]/25 bg-white hover:bg-[#F1EDFF] text-[#7048E8] text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Proposal &amp; Gedung</span>
            </button>
            <button
              onClick={() => navigateTo('participants')}
              className="px-3.5 py-2.5 rounded-xl border border-[#4169E1]/30 bg-white hover:bg-[#EBF1FF] text-[#4169E1] text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-2xs whitespace-nowrap"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span>Scanner QR</span>
            </button>
            <button
              onClick={() => navigateTo('manage-event')}
              className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-[#7048E8]/20 whitespace-nowrap"
            >
              <CalendarPlus className="w-4 h-4 shrink-0" />
              <span>+ Buat Event Baru</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <div className="bg-white rounded-2xl p-5 border border-[#7048E8]/10 shadow-[0_4px_16px_-2px_rgba(73,48,168,0.04)]">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Event</span>
              <div className="w-8 h-8 rounded-xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center">
                <CalendarPlus className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">{totalEvents}</div>
            <p className="text-[11px] text-slate-400 mt-1">Kegiatan yang pernah/sedang diinisiasi</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#7048E8]/10 shadow-[0_4px_16px_-2px_rgba(73,48,168,0.04)]">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Total Pendaftar</span>
              <div className="w-8 h-8 rounded-xl bg-[#EBF1FF] text-[#4169E1] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">{totalRegistrations}</div>
            <p className="text-[11px] text-emerald-600 font-semibold mt-1 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Antusiasme Mahasiswa Tinggi
            </p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#7048E8]/10 shadow-[0_4px_16px_-2px_rgba(73,48,168,0.04)]">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Tingkat Kehadiran</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">{attendanceRate}%</div>
            <p className="text-[11px] text-slate-400 mt-1">Rata-rata presensi valid via QR scanner</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-[#7048E8]/10 shadow-[0_4px_16px_-2px_rgba(73,48,168,0.04)]">
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider">Antrian Verifikasi</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">{pendingCount}</div>
            <p className="text-[11px] text-slate-400 mt-1">Menunggu persetujuan Biro Kampus</p>
          </div>
        </div>

        {/* Recent Student Registrations & Attendance Notification Panel */}
        <div className="bg-white rounded-3xl border border-[#4169E1]/15 shadow-sm overflow-hidden mb-8">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EBF1FF] text-[#4169E1] flex items-center justify-center shrink-0 mt-0.5">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900 font-display">
                  Pendaftar &amp; Daftar Hadir Mahasiswa Terbaru ({relevantRegistrations.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Setiap mahasiswa yang mendaftar event otomatis masuk ke sini agar panitia langsung tahu event yang diikuti dan status kehadirannya.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigateTo('participants')}
              className="px-3.5 py-2 rounded-xl bg-[#EBF1FF] hover:bg-[#dbe6ff] text-[#4169E1] text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto whitespace-nowrap"
            >
              <span>Kelola Semua Daftar Hadir</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {relevantRegistrations.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500">
              Belum ada mahasiswa yang mendaftar pada event Anda.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
              {relevantRegistrations.slice(0, 8).map((reg) => (
                <div
                  key={reg.id}
                  className="p-4 sm:px-6 hover:bg-[#F8F9FF]/70 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded-lg bg-[#F1EDFF] text-[#7048E8]">
                        {reg.ticketCode}
                      </span>
                      {reg.checkedIn ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3 h-3" /> Sudah Hadir
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                          <Clock className="w-3 h-3" /> Terdaftar • Menunggu Hadir
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400">
                        {new Date(reg.registeredAt).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-800">
                      <strong className="text-slate-900">{reg.userName}</strong>
                      {reg.userNim ? <span className="text-slate-500"> (NIM: {reg.userNim})</span> : null}
                      <span className="text-slate-500"> mendaftar di </span>
                      <button
                        type="button"
                        onClick={() => navigateTo('participants', reg.eventId)}
                        className="font-bold text-[#4169E1] hover:underline text-left"
                      >
                        {reg.eventTitle}
                      </button>
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleParticipantAttendance(reg.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition whitespace-nowrap ${
                        reg.checkedIn
                          ? 'border border-slate-200 text-slate-600 hover:bg-slate-100'
                          : 'bg-[#7048E8] hover:bg-[#4930A8] text-white shadow-2xs'
                      }`}
                    >
                      {reg.checkedIn ? 'Batalkan Hadir' : 'Tandai Hadir'}
                    </button>
                    <button
                      type="button"
                      onClick={() => navigateTo('participants', reg.eventId)}
                      className="px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-[11px] font-semibold transition whitespace-nowrap"
                    >
                      Lihat Event
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'Semua Event' },
            { id: 'approved', label: 'Disetujui / Aktif' },
            { id: 'pending', label: 'Menunggu Verifikasi' },
            { id: 'completed', label: 'Selesai' },
            { id: 'rejected', label: 'Perlu Revisi' },
            { id: 'draft', label: 'Draft' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                statusFilter === tab.id
                  ? 'bg-[#7048E8] text-white shadow-xs'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200/60'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 font-display">
              Daftar Event yang Dikelola ({filteredEvents.length})
            </h3>
            <span className="text-xs text-slate-400">Terakhir diperbarui hari ini</span>
          </div>

          {filteredEvents.length === 0 ? (
            <div className="p-12 text-center">
              <p className="text-sm font-semibold text-slate-600">Tidak ada event dengan filter ini.</p>
              <button
                onClick={() => navigateTo('manage-event')}
                className="mt-3 px-4 py-2 rounded-xl bg-[#7048E8] text-white text-xs font-bold hover:bg-[#4930A8] transition"
              >
                + Buat Event Sekarang
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredEvents.map((event) => {
                const isFull = event.registeredCount >= event.quota;
                const quotaPercent = Math.min(100, Math.round((event.registeredCount / event.quota) * 100));

                return (
                  <div
                    key={event.id}
                    className="p-5 sm:p-6 hover:bg-[#F8F9FF]/60 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6"
                  >
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <div className="w-20 h-20 sm:w-28 sm:h-20 rounded-2xl overflow-hidden bg-slate-100 shrink-0 relative">
                        <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2 mb-1.5">
                          {getStatusBadge(event.status)}
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F1EDFF] text-[#7048E8]">
                            {event.category}
                          </span>
                        </div>

                        <h4
                          onClick={() => navigateTo('detail', event.id)}
                          className="font-bold text-base text-slate-900 font-display truncate hover:text-[#7048E8] cursor-pointer transition"
                        >
                          {event.title}
                        </h4>

                        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                          <span>
                            {event.startDate} • {event.startTime} WIB
                          </span>
                          <span>•</span>
                          <span className="truncate max-w-[200px]">{event.location}</span>
                        </div>

                        {event.status === 'rejected' && event.adminNotes && (
                          <div className="mt-2.5 p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
                            <strong>Catatan Verifikator Kampus:</strong> {event.adminNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="w-full lg:w-48 shrink-0">
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Pendaftar:</span>
                        <span className="font-bold text-slate-900">
                          {event.registeredCount} / {event.quota}
                        </span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full ${isFull ? 'bg-rose-500' : 'bg-[#7048E8]'}`}
                          style={{ width: `${quotaPercent}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        {Math.max(0, event.quota - event.registeredCount)} kursi tersisa
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0 justify-between sm:justify-end">
                      <button
                        onClick={() => navigateTo('participants', event.id)}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:text-[#4169E1] hover:bg-[#EBF1FF] transition flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap"
                        title="Daftar Peserta & QR Scanner"
                      >
                        <QrCode className="w-4 h-4 text-[#4169E1] shrink-0" />
                        <span>Peserta ({event.registeredCount})</span>
                      </button>

                      <button
                        onClick={() => navigateTo('manage-event', event.id)}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:text-[#7048E8] hover:bg-[#F1EDFF] transition"
                        title="Sunting Detail Event"
                      >
                        <Edit className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => navigateTo('documentation')}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition"
                        title="Dokumentasi Foto & Video"
                      >
                        <ImageIcon className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => navigateTo('reports')}
                        className="p-2.5 rounded-xl border border-slate-200 text-slate-700 hover:text-indigo-700 hover:bg-indigo-50 transition"
                        title="Laporan Kegiatan LPJ"
                      >
                        <FileText className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handlePromptDelete(event)}
                        className="p-2.5 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 transition"
                        title="Hapus Event"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmationModal
        isOpen={deleteModalOpen}
        title="Hapus Event Ini?"
        message={`Apakah Anda yakin ingin menghapus event "${eventToDelete?.title}"? Seluruh data pendaftar dan kuota akan dihapus permanen.`}
        confirmLabel="Ya, Hapus Event"
        cancelLabel="Batal"
        confirmVariant="danger"
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteModalOpen(false)}
      />
    </div>
  );
};
