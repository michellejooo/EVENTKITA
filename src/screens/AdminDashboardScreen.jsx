import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Users,
  Layers,
  Plus,
  Search,
  Building2,
} from 'lucide-react';
import { RoleBadge } from '../components/common/RoleBadge';

export const AdminDashboardScreen = () => {
  const {
    events,
    users,
    categories,
    proposals,
    updateEventStatus,
    addUserItem,
    updateUserItem,
    saveCategoryItem,
    toggleCategoryStatus,
    navigateTo,
    showToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState('verification');
  const [eventStatusFilter, setEventStatusFilter] = useState('all');
  const [eventSearchQuery, setEventSearchQuery] = useState('');

  const [selectedEventForReview, setSelectedEventForReview] = useState(null);
  const [reviewNotes, setReviewNotes] = useState('');

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserUsername, setNewUserUsername] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPassword, setNewUserPassword] = useState('');
  const [newUserRole, setNewUserRole] = useState('mahasiswa');
  const [newUserNim, setNewUserNim] = useState('');
  const [newUserOrg, setNewUserOrg] = useState('');

  const [isAddCatModalOpen, setIsAddCatModalOpen] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [newCatColor, setNewCatColor] = useState('#7048E8');
  const [newCatDesc, setNewCatDesc] = useState('');

  const [userSearchQuery, setUserSearchQuery] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('all');

  const pendingEvents = events.filter((e) => e.status === 'pending');
  const approvedEvents = events.filter((e) => e.status === 'approved' || e.status === 'completed');
  const rejectedEvents = events.filter((e) => e.status === 'rejected');
  const totalApproved = approvedEvents.length;
  const totalStudents = users.filter((u) => u.role === 'mahasiswa').length;
  const totalOrganizers = users.filter((u) => u.role === 'panitia').length;

  const filteredAdminEvents = events.filter((event) => {
    if (eventStatusFilter === 'approved' && event.status !== 'approved' && event.status !== 'completed') {
      return false;
    }
    if (eventStatusFilter === 'pending' && event.status !== 'pending') return false;
    if (eventStatusFilter === 'rejected' && event.status !== 'rejected') return false;
    if (eventSearchQuery.trim()) {
      const q = eventSearchQuery.toLowerCase();
      return (
        event.title.toLowerCase().includes(q) ||
        event.organizerName.toLowerCase().includes(q) ||
        event.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const openReviewModal = (event) => {
    setSelectedEventForReview(event);
    setReviewNotes(event.adminNotes || '');
  };

  const handleApproveEvent = (event) => {
    updateEventStatus(event.id, 'approved', reviewNotes || 'Event telah memenuhi syarat Biro Kemahasiswaan.');
    setSelectedEventForReview(null);
    setReviewNotes('');
    showToast(`Event "${event.title}" telah disetujui dan dipublikasikan ke mahasiswa!`, 'success');
  };

  const handleRejectEvent = (event) => {
    if (!reviewNotes.trim()) {
      showToast('Harap berikan catatan alasan penolakan/revisi untuk panitia.', 'error');
      return;
    }
    updateEventStatus(event.id, 'rejected', reviewNotes);
    setSelectedEventForReview(null);
    setReviewNotes('');
    showToast(`Event "${event.title}" dikembalikan ke panitia untuk revisi.`, 'info');
  };

  const handleToggleUserStatus = (user) => {
    const updatedStatus = user.status === 'active' ? 'suspended' : 'active';
    updateUserItem({ ...user, status: updatedStatus });
  };

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newUserName.trim() || !newUserEmail.trim() || newUserPassword.length < 6) {
      showToast('Nama, email, dan password minimal 6 karakter wajib diisi.', 'error');
      return;
    }

    const newUser = {
      id: `user-${Date.now()}`,
      name: newUserName,
      username: newUserUsername.trim() || undefined,
      email: newUserEmail,
      password: newUserPassword,
      role: newUserRole,
      nim: newUserRole === 'mahasiswa' ? newUserNim : undefined,
      organization: newUserRole === 'panitia' ? newUserOrg : undefined,
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    addUserItem(newUser);
    setIsAddUserModalOpen(false);
    setNewUserName('');
    setNewUserUsername('');
    setNewUserEmail('');
    setNewUserPassword('');
  };

  const handleCreateCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) return;

    const newCat = {
      id: `cat-${Date.now()}`,
      name: newCatName,
      slug: newCatName.toLowerCase().replace(/\s+/g, '-'),
      icon: 'Tag',
      color: newCatColor,
      description: newCatDesc || 'Kategori kegiatan kampus',
      active: true,
    };

    saveCategoryItem(newCat);
    setIsAddCatModalOpen(false);
    setNewCatName('');
    setNewCatDesc('');
  };

  const filteredUsers = users.filter((u) => {
    if (userSearchQuery.trim()) {
      const q = userSearchQuery.toLowerCase();
      const matchName = u.name.toLowerCase().includes(q);
      const matchEmail = u.email.toLowerCase().includes(q);
      const matchNim = u.nim?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchNim) return false;
    }
    if (userRoleFilter !== 'all' && u.role !== userRoleFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6 sm:mb-8">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#EDE9FE] text-[#4930A8]">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4930A8]">
                Biro Kemahasiswaan &amp; Kerjasama (BIMA)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Admin &amp; Governance Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pusat kendali operasional kampus: verifikasi pengajuan event, manajemen hak akses pengguna, dan pengelolaan kategori.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2.5 shrink-0">
            <button
              onClick={() => navigateTo('proposals')}
              className="px-3.5 py-2.5 rounded-xl bg-[#4930A8] hover:bg-[#382487] text-white text-xs font-bold shadow-2xs flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Proposal &amp; Gedung</span>
              {proposals.filter((p) => p.status === 'submitted').length > 0 && (
                <span className="bg-amber-400 text-slate-900 text-[10px] font-extrabold px-1.5 py-0.5 rounded-full">
                  {proposals.filter((p) => p.status === 'submitted').length}
                </span>
              )}
            </button>
            <button
              onClick={() => navigateTo('explore')}
              className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 shadow-2xs whitespace-nowrap text-center"
            >
              Tampilan Publik &rarr;
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <button
            type="button"
            onClick={() => {
              setActiveTab('verification');
              setEventStatusFilter('pending');
            }}
            className="text-left bg-white rounded-2xl p-5 border border-amber-200 hover:border-amber-400 shadow-[0_4px_16px_-2px_rgba(245,158,11,0.08)] relative overflow-hidden transition group"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-700">Belum Disetujui</span>
              <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-105 transition">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-amber-800 font-display">{pendingEvents.length}</div>
            <p className="text-[11px] text-amber-600 font-medium mt-1">Menunggu persetujuan admin &bull; klik untuk lihat</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('verification');
              setEventStatusFilter('approved');
            }}
            className="text-left bg-white rounded-2xl p-5 border border-emerald-100 hover:border-emerald-400 shadow-[0_4px_16px_-2px_rgba(16,185,129,0.06)] transition group"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">Event Aktif Publik</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-105 transition">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="text-3xl font-extrabold text-emerald-800 font-display">{totalApproved}</span>
              <span className="text-[11px] font-semibold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full">
                {rejectedEvents.length} Ditolak
              </span>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">Sudah disetujui tayang &bull; klik untuk filter</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('users');
              setUserRoleFilter('mahasiswa');
            }}
            className="text-left bg-white rounded-2xl p-5 border border-[#7048E8]/10 hover:border-[#7048E8]/40 shadow-[0_4px_16px_-2px_rgba(112,72,232,0.06)] transition group"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">Mahasiswa Terdaftar</span>
              <div className="w-8 h-8 rounded-xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center group-hover:scale-105 transition">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-display">{totalStudents}</div>
            <p className="text-[11px] text-slate-400 mt-1">Akun mahasiswa aktif di portal</p>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab('users');
              setUserRoleFilter('panitia');
            }}
            className="text-left bg-white rounded-2xl p-5 border border-[#4169E1]/20 hover:border-[#4169E1]/50 shadow-[0_4px_16px_-2px_rgba(65,105,225,0.06)] transition group"
          >
            <div className="flex items-center justify-between text-slate-500 mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#4169E1]">Panitia &amp; Ormawa</span>
              <div className="w-8 h-8 rounded-xl bg-[#EBF1FF] text-[#4169E1] flex items-center justify-center group-hover:scale-105 transition">
                <ShieldCheck className="w-4 h-4" />
              </div>
            </div>
            <div className="text-3xl font-extrabold text-slate-900 font-display">{totalOrganizers}</div>
            <p className="text-[11px] text-slate-400 mt-1">Organisasi kemahasiswaan terdaftar</p>
          </button>
        </div>

        <div className="grid grid-cols-3 sm:inline-flex rounded-2xl bg-white p-1.5 border border-[#7048E8]/10 shadow-xs mb-6 w-full sm:w-auto gap-1">
          <button
            onClick={() => setActiveTab('verification')}
            className={`py-2.5 px-2 sm:px-4 text-[11px] sm:text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'verification' ? 'bg-[#4930A8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden xs:inline" />
            <span>Daftar Event ({events.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('users')}
            className={`py-2.5 px-2 sm:px-4 text-[11px] sm:text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'users' ? 'bg-[#4930A8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden xs:inline" />
            <span>Pengguna ({users.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`py-2.5 px-2 sm:px-4 text-[11px] sm:text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 whitespace-nowrap ${
              activeTab === 'categories' ? 'bg-[#4930A8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 hidden xs:inline" />
            <span>Kategori ({categories.length})</span>
          </button>
        </div>

        {activeTab === 'verification' && (
          <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div>
                  <h3 className="font-bold text-base text-slate-900 font-display">
                    Monitoring &amp; Status Persetujuan Event Kampus
                  </h3>
                  <p className="text-xs text-slate-500">
                    Pantau event yang sudah disetujui tayang, masih menunggu persetujuan admin, atau ditolak untuk revisi.
                  </p>
                </div>

                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={eventSearchQuery}
                    onChange={(e) => setEventSearchQuery(e.target.value)}
                    placeholder="Cari nama event atau panitia..."
                    className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#4930A8]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setEventStatusFilter('all')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    eventStatusFilter === 'all'
                      ? 'bg-[#4930A8] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Semua ({events.length})
                </button>
                <button
                  type="button"
                  onClick={() => setEventStatusFilter('approved')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    eventStatusFilter === 'approved'
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Sudah Disetujui ({approvedEvents.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEventStatusFilter('pending')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    eventStatusFilter === 'pending'
                      ? 'bg-amber-500 text-white shadow-xs'
                      : 'bg-amber-50 text-amber-800 hover:bg-amber-100'
                  }`}
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>Belum Disetujui Admin ({pendingEvents.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEventStatusFilter('rejected')}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 ${
                    eventStatusFilter === 'rejected'
                      ? 'bg-rose-600 text-white shadow-xs'
                      : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                  }`}
                >
                  <XCircle className="w-3.5 h-3.5" />
                  <span>Ditolak Admin ({rejectedEvents.length})</span>
                </button>
              </div>
            </div>

            {filteredAdminEvents.length === 0 ? (
              <div className="p-12 text-center text-slate-500">
                <CheckCircle2 className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-800">Tidak Ada Event pada Kategori Status Ini</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Pilih filter status lain atau ubah kata kunci pencarian.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredAdminEvents.map((event) => (
                  <div
                    key={event.id}
                    className="p-5 sm:p-6 hover:bg-[#F8F9FF]/60 transition flex flex-col lg:flex-row items-start lg:items-center justify-between gap-5"
                  >
                    <div className="flex items-start gap-4 flex-1 min-w-0 w-full">
                      <div className="w-20 h-20 sm:w-28 sm:h-20 rounded-2xl overflow-hidden bg-slate-900 shrink-0">
                        <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1EDFF] text-[#7048E8]">
                            {event.category}
                          </span>
                          {(event.status === 'approved' || event.status === 'completed') && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                              <CheckCircle2 className="w-3 h-3" /> Sudah Disetujui
                            </span>
                          )}
                          {event.status === 'pending' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              <Clock className="w-3 h-3" /> Belum Disetujui Admin
                            </span>
                          )}
                          {event.status === 'rejected' && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                              <XCircle className="w-3 h-3" /> Ditolak Admin
                            </span>
                          )}
                        </div>
                        <h4 className="font-bold text-base text-slate-900 font-display mt-1">{event.title}</h4>
                        <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{event.tagline || event.description}</p>
                        <div className="flex flex-wrap items-center gap-2 sm:gap-3 text-xs text-slate-500 mt-2">
                          <span>
                            Penyelenggara: <strong>{event.organizerName}</strong>
                          </span>
                          <span>•</span>
                          <span>
                            Jadwal: {event.startDate} ({event.startTime} WIB)
                          </span>
                          <span>•</span>
                          <span>
                            Peserta: <strong>{event.registeredCount}</strong> / {event.quota}
                          </span>
                        </div>
                        {event.adminNotes && (
                          <div
                            className={`mt-2.5 px-3 py-2 rounded-xl text-[11px] border ${
                              event.status === 'rejected'
                                ? 'bg-rose-50 border-rose-200 text-rose-800'
                                : 'bg-slate-50 border-slate-200 text-slate-700'
                            }`}
                          >
                            <strong>Catatan Admin:</strong> {event.adminNotes}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto shrink-0 justify-end">
                      {(event.status === 'approved' || event.status === 'completed') && (
                        <button
                          type="button"
                          onClick={() => navigateTo('detail', event.id)}
                          className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition"
                        >
                          Lihat Publik
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openReviewModal(event)}
                        className={`px-4 py-2.5 rounded-xl text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm ${
                          event.status === 'pending'
                            ? 'bg-[#4930A8] hover:bg-[#382487]'
                            : event.status === 'rejected'
                            ? 'bg-rose-600 hover:bg-rose-700'
                            : 'bg-slate-700 hover:bg-slate-800'
                        }`}
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>
                          {event.status === 'pending'
                            ? 'Tinjau & Putuskan'
                            : event.status === 'rejected'
                            ? 'Tinjau Ulang'
                            : 'Ubah Keputusan'}
                        </span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'users' && (
          <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  placeholder="Cari nama, email, atau NIM..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#4930A8]"
                />
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <select
                  value={userRoleFilter}
                  onChange={(e) => setUserRoleFilter(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white"
                >
                  <option value="all">Semua Role</option>
                  <option value="mahasiswa">Mahasiswa</option>
                  <option value="panitia">Panitia</option>
                  <option value="admin">Admin</option>
                </select>

                <button
                  onClick={() => setIsAddUserModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
                >
                  <Plus className="w-3.5 h-3.5" /> Tambah User
                </button>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-600">
                <thead className="bg-[#F8F9FF] text-slate-500 font-semibold border-b border-slate-100">
                  <tr>
                    <th className="p-4">Pengguna</th>
                    <th className="p-4">Role Akses</th>
                    <th className="p-4">Identitas (NIM / Ormawa)</th>
                    <th className="p-4">Status Akun</th>
                    <th className="p-4 text-right">Kelola Akses</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50 transition">
                      <td className="p-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover ring-1 ring-slate-200"
                          />
                          <div>
                            <span className="font-bold text-slate-900 block">{user.name}</span>
                            <span className="text-[11px] text-slate-400">
                              {user.username ? `@${user.username} • ` : ''}
                              {user.email}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        <RoleBadge role={user.role} size="sm" />
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {user.nim ? (
                          <span className="font-mono text-slate-700">NIM: {user.nim}</span>
                        ) : user.organization ? (
                          <span className="text-slate-700">{user.organization}</span>
                        ) : (
                          <span className="text-slate-400">Biro Kemahasiswaan</span>
                        )}
                      </td>
                      <td className="p-4 whitespace-nowrap">
                        {user.status === 'active' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            Aktif
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800">
                            Ditangguhkan
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right whitespace-nowrap">
                        <button
                          onClick={() => handleToggleUserStatus(user)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-semibold border transition ${
                            user.status === 'active'
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {user.status === 'active' ? 'Tangguhkan' : 'Aktifkan Kembali'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'categories' && (
          <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden p-6">
            <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-100">
              <div>
                <h3 className="font-bold text-base text-slate-900 font-display">Kelola Kategori Event Kampus</h3>
                <p className="text-xs text-slate-500">Kategori mengorganisasi penemuan kegiatan untuk seluruh mahasiswa.</p>
              </div>
              <button
                onClick={() => setIsAddCatModalOpen(true)}
                className="px-3.5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Plus className="w-3.5 h-3.5" /> + Tambah Kategori
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((cat) => {
                const count = events.filter((e) => e.category.toLowerCase() === cat.name.toLowerCase()).length;

                return (
                  <div
                    key={cat.id}
                    className="p-5 rounded-2xl border border-slate-200 bg-[#F8F9FF] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                        <button
                          onClick={() => toggleCategoryStatus(cat.id)}
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            cat.active ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {cat.active ? 'Aktif' : 'Non-aktif'}
                        </button>
                      </div>

                      <h4 className="font-bold text-sm text-slate-900 font-display">{cat.name}</h4>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2">{cat.description}</p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-500">
                      <span>{count} Event Terdaftar</span>
                      <span className="font-mono text-[10px] text-slate-400">#{cat.slug}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {selectedEventForReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-[#4930A8]/20 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-[#4930A8] uppercase tracking-wider block">
                  Verifikasi Proposal Kegiatan
                </span>
                <h3 className="text-xl font-bold text-slate-900 font-display mt-0.5">
                  {selectedEventForReview.title}
                </h3>
                <p className="text-xs text-slate-500 mt-1">
                  Penyelenggara: <strong>{selectedEventForReview.organizerName}</strong> ({selectedEventForReview.organizerFaculty})
                </p>
              </div>
              <button
                onClick={() => setSelectedEventForReview(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-slate-700">
              <div className="w-full aspect-video sm:h-48 rounded-2xl overflow-hidden bg-slate-900">
                <img
                  src={selectedEventForReview.posterUrl}
                  alt={selectedEventForReview.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#F8F9FF] border border-slate-100">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Tanggal & Jam:</span>
                  <span className="font-semibold text-slate-800">
                    {selectedEventForReview.startDate} • {selectedEventForReview.startTime} WIB
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Lokasi:</span>
                  <span className="font-semibold text-slate-800">{selectedEventForReview.location}</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Target Kuota:</span>
                  <span className="font-semibold text-slate-800">{selectedEventForReview.quota} Peserta</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Biaya Masuk:</span>
                  <span className="font-semibold text-[#7048E8]">
                    {selectedEventForReview.price === 0
                      ? 'Gratis'
                      : `Rp ${selectedEventForReview.price.toLocaleString('id-ID')}`}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Deskripsi Kegiatan:</span>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-100 leading-relaxed">
                  {selectedEventForReview.description}
                </p>
              </div>

              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Rundown Sesi Acara:</span>
                <div className="space-y-1">
                  {selectedEventForReview.rundown.map((item, idx) => (
                    <div key={idx} className="flex gap-2 p-2 rounded-lg bg-slate-50 text-[11px]">
                      <span className="font-mono font-bold text-[#7048E8] w-28 shrink-0">{item.time}</span>
                      <span className="font-medium text-slate-800">{item.activity}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Catatan Verifikasi / Alasan Revisi (Wajib jika menolak)
                </label>
                <textarea
                  rows={2}
                  value={reviewNotes}
                  onChange={(e) => setReviewNotes(e.target.value)}
                  placeholder="Contoh: Proposal disetujui tanpa catatan / Harap sesuaikan tanggal karena bentrok dengan wisuda..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#4930A8]"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => handleRejectEvent(selectedEventForReview)}
                  className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold transition flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" /> Tolak / Minta Revisi
                </button>
                <button
                  type="button"
                  onClick={() => handleApproveEvent(selectedEventForReview)}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5 shadow-md shadow-emerald-600/20"
                >
                  <CheckCircle2 className="w-4 h-4" /> Setujui & Publikasikan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {isAddUserModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 font-display">Tambah Pengguna Baru</h3>
              <button
                onClick={() => setIsAddUserModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                <input
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="Nama Pengguna"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Username (Opsional)</label>
                <input
                  type="text"
                  value={newUserUsername}
                  onChange={(e) => setNewUserUsername(e.target.value)}
                  placeholder="username_login"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Email Kampus</label>
                <input
                  type="email"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  placeholder="email@kampus.ac.id"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Password Akun</label>
                <input
                  type="password"
                  value={newUserPassword}
                  onChange={(e) => setNewUserPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  minLength={6}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Role Akses</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  <option value="mahasiswa">Mahasiswa</option>
                  <option value="panitia">Panitia (Organizer)</option>
                  <option value="admin">Admin Kampus</option>
                </select>
              </div>

              {newUserRole === 'mahasiswa' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">NIM Mahasiswa</label>
                  <input
                    type="text"
                    value={newUserNim}
                    onChange={(e) => setNewUserNim(e.target.value)}
                    placeholder="13521000"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              )}

              {newUserRole === 'panitia' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Nama Lembaga / Himpunan</label>
                  <input
                    type="text"
                    value={newUserOrg}
                    onChange={(e) => setNewUserOrg(e.target.value)}
                    placeholder="BEM Fakultas"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              )}

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddUserModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white font-bold"
                >
                  Simpan Pengguna
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {isAddCatModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 font-display">Tambah Kategori Baru</h3>
              <button
                onClick={() => setIsAddCatModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Nama Kategori</label>
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="Contoh: Kewirausahaan & Startup"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Warna Aksen</label>
                <div className="flex items-center gap-3">
                  <input
                    type="color"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="w-10 h-10 rounded-xl cursor-pointer border border-slate-200"
                  />
                  <input
                    type="text"
                    value={newCatColor}
                    onChange={(e) => setNewCatColor(e.target.value)}
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deskripsi Singkat</label>
                <textarea
                  rows={2}
                  value={newCatDesc}
                  onChange={(e) => setNewCatDesc(e.target.value)}
                  placeholder="Kegiatan inkubasi bisnis, pitching, dan UMKM mahasiswa..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddCatModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white font-bold"
                >
                  Simpan Kategori
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
