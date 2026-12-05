import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { ConfirmationModal } from '../components/common/ConfirmationModal';
import {
  FileCheck2,
  Building2,
  Package,
  Calendar,
  Clock,
  Users,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Edit3,
  Send,
  Sparkles,
  Link2,
} from 'lucide-react';

const LOGISTICS_PRESETS = [
  { itemName: 'Sound System & Wireless Mic', qty: 1, unit: 'Paket', notes: 'Panggung utama & operator' },
  { itemName: 'Proyektor LCD & Layar', qty: 1, unit: 'Set', notes: 'HDMI panjang min. 10m' },
  { itemName: 'Kursi Lipat Peserta', qty: 100, unit: 'Unit', notes: 'Susunan teater' },
  { itemName: 'Meja Registrasi & Press', qty: 4, unit: 'Unit', notes: 'Dengan taplak kampus' },
  { itemName: 'HT / Walkie-Talkie Panitia', qty: 8, unit: 'Unit', notes: 'Frekuensi koordinasi' },
  { itemName: 'Kabel Roll & Panel Listrik', qty: 4, unit: 'Unit', notes: 'Daya minimal 3000W' },
];

export const ProposalSarprasScreen = () => {
  const {
    currentUser,
    categories,
    venues,
    venueBookings,
    proposals,
    events,
    saveProposalItem,
    reviewProposalItem,
    deleteProposalItem,
    navigateTo,
    showToast,
  } = useApp();

  const isAdmin = currentUser?.role === 'admin';

  // Form state
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(!isAdmin);
  const [linkedEventId, setLinkedEventId] = useState('');
  const [eventTitle, setEventTitle] = useState('');
  const [category, setCategory] = useState(categories[0]?.name || 'Teknologi & AI');
  const [description, setDescription] = useState('');
  const [proposalSummary, setProposalSummary] = useState('');
  const [proposalDocUrl, setProposalDocUrl] = useState('');
  const [eventDate, setEventDate] = useState('2026-11-28');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('16:00');
  const [estimatedParticipants, setEstimatedParticipants] = useState(150);
  const [estimatedBudget, setEstimatedBudget] = useState(5000000);
  const [venueId, setVenueId] = useState(venues[0]?.id || 'venue-aud-widya');
  const [logistics, setLogistics] = useState([
    { itemName: 'Sound System & Wireless Mic', qty: 1, unit: 'Paket', notes: 'Standar aula' },
    { itemName: 'Proyektor LCD & Layar', qty: 1, unit: 'Set', notes: 'Kabel HDMI' },
  ]);
  const [logisticsNotes, setLogisticsNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // List filter & review/delete state
  const [statusFilter, setStatusFilter] = useState('all');
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const selectedVenue = useMemo(
    () => venues.find((v) => v.id === venueId) || venues[0],
    [venues, venueId]
  );

  const myEventsForSelect = useMemo(
    () =>
      events.filter((ev) =>
        isAdmin ? true : ev.organizerId === currentUser?.id
      ),
    [events, currentUser, isAdmin]
  );

  const venueSlotsForSelected = useMemo(
    () =>
      venueBookings.filter(
        (b) => b.venueId === venueId && b.id !== editingId
      ),
    [venueBookings, venueId, editingId]
  );

  const scheduleConflict = useMemo(() => {
    if (!venueId || !eventDate || !startTime || !endTime || startTime >= endTime) return null;
    return venueSlotsForSelected.find(
      (b) => b.eventDate === eventDate && startTime < b.endTime && endTime > b.startTime
    );
  }, [venueSlotsForSelected, venueId, eventDate, startTime, endTime]);

  const capacityExceeded =
    selectedVenue && Number(estimatedParticipants) > Number(selectedVenue.capacity);

  const filteredProposals = useMemo(() => {
    if (statusFilter === 'all') return proposals;
    return proposals.filter((p) => p.status === statusFilter);
  }, [proposals, statusFilter]);

  const resetForm = () => {
    setEditingId(null);
    setLinkedEventId('');
    setEventTitle('');
    setCategory(categories[0]?.name || 'Teknologi & AI');
    setDescription('');
    setProposalSummary('');
    setProposalDocUrl('');
    setEventDate('2026-11-28');
    setStartTime('08:00');
    setEndTime('16:00');
    setEstimatedParticipants(150);
    setEstimatedBudget(5000000);
    setVenueId(venues[0]?.id || 'venue-aud-widya');
    setLogistics([
      { itemName: 'Sound System & Wireless Mic', qty: 1, unit: 'Paket', notes: 'Standar aula' },
    ]);
    setLogisticsNotes('');
  };

  const handleSelectExistingEvent = (evId) => {
    setLinkedEventId(evId);
    const matched = events.find((e) => e.id === evId);
    if (matched) {
      setEventTitle(matched.title);
      setCategory(matched.category);
      setDescription(matched.description);
      setEventDate(matched.startDate);
      setStartTime(matched.startTime || '08:00');
      setEndTime(matched.endTime || '16:00');
      setEstimatedParticipants(matched.quota || 100);
    }
  };

  const handleEditProposal = (prop) => {
    setEditingId(prop.id);
    setLinkedEventId(prop.eventId || '');
    setEventTitle(prop.eventTitle);
    setCategory(prop.category);
    setDescription(prop.description);
    setProposalSummary(prop.proposalSummary);
    setProposalDocUrl(prop.proposalDocUrl || '');
    setEventDate(prop.eventDate);
    setStartTime(prop.startTime);
    setEndTime(prop.endTime);
    setEstimatedParticipants(prop.estimatedParticipants);
    setEstimatedBudget(prop.estimatedBudget);
    setVenueId(prop.venueId);
    setLogistics(prop.logistics?.length ? prop.logistics : [{ itemName: '', qty: 1, unit: 'Unit', notes: '' }]);
    setLogisticsNotes(prop.logisticsNotes || '');
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddLogisticsRow = () => {
    setLogistics((prev) => [...prev, { itemName: '', qty: 1, unit: 'Unit', notes: '' }]);
  };

  const handleAddPresetLogistics = (preset) => {
    setLogistics((prev) => {
      const idx = prev.findIndex(
        (item) => item.itemName.toLowerCase() === preset.itemName.toLowerCase()
      );
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], qty: Number(updated[idx].qty) + preset.qty };
        return updated;
      }
      return [...prev.filter((i) => i.itemName.trim()), { ...preset }];
    });
  };

  const handleUpdateLogistics = (idx, field, val) => {
    setLogistics((prev) => {
      const updated = [...prev];
      updated[idx] = { ...updated[idx], [field]: val };
      return updated;
    });
  };

  const handleRemoveLogistics = (idx) => {
    setLogistics((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProposal = async (targetStatus) => {
    if (!eventTitle.trim() || !description.trim() || !proposalSummary.trim()) {
      showToast('Judul event, deskripsi kegiatan, dan ringkasan proposal wajib diisi.', 'error');
      return;
    }
    if (!venueId || !eventDate || !startTime || !endTime) {
      showToast('Gedung, tanggal, dan jam pelaksanaan wajib diisi.', 'error');
      return;
    }
    if (startTime >= endTime) {
      showToast('Jam selesai harus lebih lambat dari jam mulai.', 'error');
      return;
    }
    if (capacityExceeded) {
      showToast(
        `Estimasi peserta (${estimatedParticipants}) melebihi kapasitas ${selectedVenue?.name} (${selectedVenue?.capacity}).`,
        'error'
      );
      return;
    }
    if (targetStatus === 'submitted' && scheduleConflict) {
      showToast(
        `Gedung ${selectedVenue?.name} sudah dipakai "${scheduleConflict.eventTitle}" pada jam tersebut.`,
        'error'
      );
      return;
    }

    setIsSubmitting(true);
    const res = await saveProposalItem({
      id: editingId || undefined,
      eventId: linkedEventId || undefined,
      createEvent: !linkedEventId,
      eventTitle: eventTitle.trim(),
      category,
      description: description.trim(),
      proposalSummary: proposalSummary.trim(),
      proposalDocUrl: proposalDocUrl.trim() || undefined,
      eventDate,
      startTime,
      endTime,
      estimatedParticipants: Number(estimatedParticipants) || 50,
      estimatedBudget: Number(estimatedBudget) || 0,
      venueId,
      logistics: logistics.filter((item) => item.itemName.trim()),
      logisticsNotes: logisticsNotes.trim(),
      status: targetStatus,
    });
    setIsSubmitting(false);

    if (res.success) {
      resetForm();
      if (isAdmin) setShowForm(false);
    }
  };

  const handleReviewDecision = async (status) => {
    if (!reviewTarget) return;
    if ((status === 'rejected' || status === 'revision_requested') && !reviewNotes.trim()) {
      showToast('Mohon tuliskan catatan revisi atau alasan penolakan untuk panitia.', 'error');
      return;
    }
    const res = await reviewProposalItem(reviewTarget.id, status, reviewNotes.trim());
    if (res.success) {
      setReviewTarget(null);
      setReviewNotes('');
    }
  };

  const getProposalStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3 h-3" /> Proposal Disetujui
          </span>
        );
      case 'submitted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3 h-3" /> Menunggu Review Admin
          </span>
        );
      case 'revision_requested':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800">
            <AlertTriangle className="w-3 h-3" /> Perlu Revisi
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
            <XCircle className="w-3 h-3" /> Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700">
            Draft
          </span>
        );
    }
  };

  const getBookingBadge = (bookingStatus) => {
    if (bookingStatus === 'approved') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
          Gedung Terkonfirmasi
        </span>
      );
    }
    if (bookingStatus === 'rejected') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
          Booking Ditolak
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-[#4169E1] border border-blue-200">
        Hold Jadwal Gedung
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#EBF1FF] text-[#4169E1]">
                <FileCheck2 className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4169E1]">
                Proposal Event, Booking Gedung &amp; Sarpras
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              {isAdmin ? 'Review Proposal, Gedung & Logistik' : 'Submit Proposal, Booking Gedung & Logistik'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              {isAdmin
                ? 'Verifikasi kelayakan proposal kegiatan, kunci jadwal peminjaman gedung, dan setujui kebutuhan logistik panitia.'
                : 'Ajukan proposal pendaftaran event baru sekaligus reservasi gedung kampus dan daftar logistik perlengkapan acara.'}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => {
                if (showForm && editingId) resetForm();
                setShowForm((prev) => !prev);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-[#7048E8]/20 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>{showForm ? 'Tutup Form' : 'Buat Proposal'}</span>
            </button>
            <button
              onClick={() => navigateTo(isAdmin ? 'admin-dashboard' : 'panitia-dashboard')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 whitespace-nowrap text-center"
            >
              Dashboard
            </button>
          </div>
        </div>

        {/* Submission Form */}
        {showForm && (
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/15 shadow-sm space-y-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-slate-900 font-display flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[#7048E8]" />
                  {editingId ? 'Sunting Proposal & Sarpras' : 'Formulir Proposal Event, Gedung & Logistik'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Satu formulir terpadu untuk mendaftarkan event ke antrian verifikasi Admin sekaligus booking gedung &amp; alat.
                </p>
              </div>
              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-semibold text-rose-600 hover:underline"
                >
                  Batalkan Edit
                </button>
              )}
            </div>

            {/* Section 1: Event & Proposal */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#7048E8] flex items-center gap-2">
                <FileCheck2 className="w-4 h-4" /> 1. Informasi Proposal &amp; Pendaftaran Event
              </h3>

              {!editingId && myEventsForSelect.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/15">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Mode Pengajuan Event
                  </label>
                  <select
                    value={linkedEventId}
                    onChange={(e) => handleSelectExistingEvent(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                  >
                    <option value="">+ Daftarkan sebagai Event Baru (Otomatis masuk verifikasi Admin)</option>
                    {myEventsForSelect.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        Tautkan ke Event Tersedia: {ev.title} ({ev.startDate})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Judul Event / Kegiatan <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={eventTitle}
                    onChange={(e) => setEventTitle(e.target.value)}
                    placeholder="Contoh: Seminar Nasional Cyber Security & Cloud 2026"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                  />
                </div>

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
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Deskripsi Singkat Event (Publik) <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Gambaran acara yang akan tampil kepada calon peserta mahasiswa..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Ringkasan Proposal &amp; Tujuan Kegiatan (Untuk Admin) <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={proposalSummary}
                    onChange={(e) => setProposalSummary(e.target.value)}
                    placeholder="Latar belakang, sasaran SKPI, target pembicara, serta rencana pengamanan acara..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Peserta / Kuota
                  </label>
                  <div className="relative">
                    <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="number"
                      min="10"
                      value={estimatedParticipants}
                      onChange={(e) => setEstimatedParticipants(Number(e.target.value))}
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Estimasi Rencana Anggaran (Rp)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="100000"
                    value={estimatedBudget}
                    onChange={(e) => setEstimatedBudget(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#7048E8]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tautan Berkas Proposal (GDrive / PDF)
                  </label>
                  <div className="relative">
                    <Link2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="url"
                      value={proposalDocUrl}
                      onChange={(e) => setProposalDocUrl(e.target.value)}
                      placeholder="https://drive.google.com/..."
                      className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Section 2: Booking Gedung */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#4169E1] flex items-center gap-2">
                <Building2 className="w-4 h-4" /> 2. Booking Gedung &amp; Jadwal Pelaksanaan
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {venues.map((venue) => {
                  const isSelected = venue.id === venueId;
                  const tooSmall = Number(estimatedParticipants) > venue.capacity;
                  return (
                    <button
                      key={venue.id}
                      type="button"
                      onClick={() => setVenueId(venue.id)}
                      className={`text-left p-4 rounded-2xl border transition flex flex-col justify-between ${
                        isSelected
                          ? 'border-[#4169E1] bg-[#EBF1FF]/60 ring-2 ring-[#4169E1]/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="font-bold text-sm text-slate-900 font-display">{venue.name}</span>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              tooSmall ? 'bg-rose-100 text-rose-700' : 'bg-white text-[#4169E1] border border-[#4169E1]/20'
                            }`}
                          >
                            Kap. {venue.capacity}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5">{venue.building}</p>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-3">
                        {venue.facilities?.slice(0, 3).map((fac, i) => (
                          <span
                            key={i}
                            className="text-[10px] px-2 py-0.5 rounded-md bg-white/90 border border-slate-200 text-slate-600"
                          >
                            {fac}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Calendar className="w-3.5 h-3.5 inline mr-1" /> Tanggal Pemakaian
                  </label>
                  <input
                    type="date"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4169E1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Clock className="w-3.5 h-3.5 inline mr-1" /> Jam Mulai (WIB)
                  </label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4169E1]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    <Clock className="w-3.5 h-3.5 inline mr-1" /> Jam Selesai (WIB)
                  </label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-[#4169E1]"
                  />
                </div>
              </div>

              {capacityExceeded && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Estimasi peserta ({estimatedParticipants} orang) melebihi kapasitas maksimal{' '}
                    <strong>{selectedVenue?.name}</strong> ({selectedVenue?.capacity} orang). Pilih gedung lebih besar atau sesuaikan kuota.
                  </span>
                </div>
              )}

              {scheduleConflict && (
                <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>
                    Jadwal bentrok! <strong>{selectedVenue?.name}</strong> pada {eventDate} pukul{' '}
                    {scheduleConflict.startTime}–{scheduleConflict.endTime} sudah dibooking untuk{' '}
                    <strong>{scheduleConflict.eventTitle}</strong>.
                  </span>
                </div>
              )}

              {venueSlotsForSelected.length > 0 && (
                <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200">
                  <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Jadwal Terdaftar di {selectedVenue?.name}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {venueSlotsForSelected.map((slot) => (
                      <span
                        key={slot.id}
                        className="text-[11px] px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700"
                      >
                        <strong>{slot.eventDate}</strong> ({slot.startTime}–{slot.endTime}) • {slot.eventTitle}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Section 3: Logistik Lainnya */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#7048E8] flex items-center gap-2">
                  <Package className="w-4 h-4" /> 3. Permintaan Logistik &amp; Perlengkapan Lainnya
                </h3>
                <button
                  type="button"
                  onClick={handleAddLogisticsRow}
                  className="text-xs font-bold text-[#7048E8] hover:underline flex items-center gap-1 self-start sm:self-auto"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah Baris Perlengkapan
                </button>
              </div>

              <div>
                <span className="text-[11px] font-semibold text-slate-500 block mb-1.5">
                  Tambah cepat inventaris kampus:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {LOGISTICS_PRESETS.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => handleAddPresetLogistics(preset)}
                      className="text-[11px] px-2.5 py-1 rounded-lg bg-[#F1EDFF] hover:bg-[#E2D9FF] text-[#4930A8] font-semibold transition"
                    >
                      + {preset.itemName}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {logistics.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-2xl bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center"
                  >
                    <input
                      type="text"
                      value={item.itemName}
                      onChange={(e) => handleUpdateLogistics(idx, 'itemName', e.target.value)}
                      placeholder="Nama perlengkapan (misal: Tenda Stand / Mic)"
                      className="sm:col-span-5 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium"
                    />
                    <input
                      type="number"
                      min="1"
                      value={item.qty}
                      onChange={(e) => handleUpdateLogistics(idx, 'qty', Number(e.target.value))}
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs text-center font-bold"
                    />
                    <input
                      type="text"
                      value={item.unit}
                      onChange={(e) => handleUpdateLogistics(idx, 'unit', e.target.value)}
                      placeholder="Satuan (Unit/Set)"
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <input
                      type="text"
                      value={item.notes || ''}
                      onChange={(e) => handleUpdateLogistics(idx, 'notes', e.target.value)}
                      placeholder="Keterangan posisi / spek"
                      className="sm:col-span-2 px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs"
                    />
                    <div className="sm:col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveLogistics(idx)}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg"
                        title="Hapus baris"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Khusus Sarpras / Keamanan / Akses Loading Barang
                </label>
                <textarea
                  rows={2}
                  value={logisticsNotes}
                  onChange={(e) => setLogisticsNotes(e.target.value)}
                  placeholder="Contoh: Mohon izin loading properti panggung H-1 pukul 19:00 WIB & akses parkir VIP pembicara..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                />
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row justify-end gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleSaveProposal('draft')}
                className="px-5 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs font-bold transition"
              >
                Simpan sebagai Draft
              </button>
              <button
                type="button"
                disabled={isSubmitting || Boolean(scheduleConflict) || Boolean(capacityExceeded)}
                onClick={() => handleSaveProposal('submitted')}
                className="px-6 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
              >
                <Send className="w-4 h-4" />
                <span>{isSubmitting ? 'Mengirim...' : 'Submit Proposal, Booking Gedung & Logistik'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Proposals List */}
        <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-base text-slate-900 font-display">
                Daftar Pengajuan Proposal, Gedung &amp; Logistik ({filteredProposals.length})
              </h3>
              <p className="text-xs text-slate-500">
                Pantau status persetujuan proposal acara, reservasi gedung kampus, dan daftar perlengkapan.
              </p>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'submitted', label: 'Menunggu' },
                { id: 'approved', label: 'Disetujui' },
                { id: 'revision_requested', label: 'Revisi' },
                { id: 'rejected', label: 'Ditolak' },
                { id: 'draft', label: 'Draft' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                    statusFilter === tab.id
                      ? 'bg-[#7048E8] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredProposals.length === 0 ? (
            <div className="p-12 text-center">
              <Building2 className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-bold text-slate-700">Belum ada pengajuan proposal pada filter ini.</p>
              <p className="text-xs text-slate-400 mt-1">
                Gunakan formulir di atas untuk mendaftarkan event, memesan gedung, dan meminta logistik.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredProposals.map((prop) => (
                <div key={prop.id} className="p-5 sm:p-6 hover:bg-[#F8F9FF]/50 transition space-y-4">
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {getProposalStatusBadge(prop.status)}
                        {getBookingBadge(prop.bookingStatus)}
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#F1EDFF] text-[#7048E8]">
                          {prop.category}
                        </span>
                      </div>

                      <h4 className="text-base sm:text-lg font-bold text-slate-900 font-display">
                        {prop.eventTitle}
                      </h4>
                      <p className="text-xs text-slate-600 leading-relaxed">{prop.proposalSummary}</p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 pt-1">
                        <span className="font-semibold text-slate-700">
                          <Building2 className="w-3.5 h-3.5 inline mr-1 text-[#4169E1]" />
                          {prop.venueName}
                        </span>
                        <span>
                          <Calendar className="w-3.5 h-3.5 inline mr-1 text-[#7048E8]" />
                          {prop.eventDate} ({prop.startTime}–{prop.endTime} WIB)
                        </span>
                        <span>
                          <Users className="w-3.5 h-3.5 inline mr-1" />
                          {prop.estimatedParticipants} Peserta
                        </span>
                        <span>
                          Anggaran: <strong>Rp {Number(prop.estimatedBudget || 0).toLocaleString('id-ID')}</strong>
                        </span>
                        <span>Panitia: {prop.organizerName}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {prop.proposalDocUrl && (
                        <a
                          href={prop.proposalDocUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-1.5"
                        >
                          <ExternalLink className="w-3.5 h-3.5 text-[#7048E8]" /> Berkas
                        </a>
                      )}

                      {isAdmin && (
                        <button
                          onClick={() => {
                            setReviewTarget(prop);
                            setReviewNotes(prop.adminNotes || '');
                          }}
                          className="px-4 py-2 rounded-xl bg-[#4930A8] hover:bg-[#382487] text-white text-xs font-bold transition"
                        >
                          Tinjau Proposal &amp; Sarpras
                        </button>
                      )}

                      {(!isAdmin && prop.status !== 'approved') && (
                        <button
                          onClick={() => handleEditProposal(prop)}
                          className="p-2 rounded-xl border border-slate-200 text-slate-700 hover:text-[#7048E8] hover:bg-[#F1EDFF]"
                          title="Sunting Proposal"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                      )}

                      {(isAdmin || prop.status !== 'approved') && (
                        <button
                          onClick={() => setDeleteTarget(prop)}
                          className="p-2 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50"
                          title="Hapus Proposal"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Logistics List Preview */}
                  {prop.logistics?.length > 0 && (
                    <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-200/80">
                      <div className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#7048E8]" /> Kebutuhan Logistik ({prop.logistics.length} item)
                      </div>
                      <div className="flex flex-wrap gap-2">
                        {prop.logistics.map((item, idx) => (
                          <span
                            key={idx}
                            className="text-[11px] px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-slate-700"
                          >
                            <strong>
                              {item.qty} {item.unit}
                            </strong>{' '}
                            {item.itemName}
                            {item.notes ? ` (${item.notes})` : ''}
                          </span>
                        ))}
                      </div>
                      {prop.logisticsNotes && (
                        <p className="text-[11px] text-slate-500 mt-2">
                          <strong>Catatan Sarpras:</strong> {prop.logisticsNotes}
                        </p>
                      )}
                    </div>
                  )}

                  {prop.adminNotes && (
                    <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <strong>Catatan Admin ({prop.reviewedBy || 'BIMA'}):</strong> {prop.adminNotes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Admin Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 sm:p-8 border border-[#4930A8]/20 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-[#4930A8] uppercase tracking-wider">
                  Keputusan Verifikasi Proposal &amp; Booking Gedung
                </span>
                <h3 className="text-lg font-bold text-slate-900 font-display mt-0.5">
                  {reviewTarget.eventTitle}
                </h3>
                <p className="text-xs text-slate-500">
                  {reviewTarget.organizerName} • {reviewTarget.venueName} ({reviewTarget.eventDate})
                </p>
              </div>
              <button
                onClick={() => setReviewTarget(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs text-slate-700">
              <div className="p-3 rounded-2xl bg-[#F8F9FF] border border-slate-100 space-y-1">
                <div>
                  <strong>Ringkasan Proposal:</strong> {reviewTarget.proposalSummary}
                </div>
                <div>
                  <strong>Jadwal Gedung:</strong> {reviewTarget.venueName}, {reviewTarget.eventDate} ({reviewTarget.startTime}–{reviewTarget.endTime} WIB)
                </div>
                <div>
                  <strong>Estimasi Peserta:</strong> {reviewTarget.estimatedParticipants} orang • Anggaran: Rp{' '}
                  {Number(reviewTarget.estimatedBudget || 0).toLocaleString('id-ID')}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Catatan Admin / Persetujuan Sarpras (Wajib jika revisi/tolak)
                </label>
                <textarea
                  rows={3}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Contoh: Proposal disetujui, gedung & 8 unit HT telah dijadwalkan oleh Sarpras..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#4930A8]"
                />
              </div>

              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleReviewDecision('rejected')}
                  className="px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold"
                >
                  Tolak
                </button>
                <button
                  type="button"
                  onClick={() => handleReviewDecision('revision_requested')}
                  className="px-4 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold"
                >
                  Minta Revisi
                </button>
                <button
                  type="button"
                  onClick={() => handleReviewDecision('approved')}
                  className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold shadow-sm"
                >
                  Setujui Proposal &amp; Kunci Gedung
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        title="Hapus Pengajuan Proposal?"
        message={`Hapus proposal "${deleteTarget?.eventTitle}" beserta permintaan booking gedung dan logistiknya?`}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        confirmVariant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteProposalItem(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
