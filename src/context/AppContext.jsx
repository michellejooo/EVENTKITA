import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  getStoredUsers,
  saveUsers,
  getCurrentUser,
  setCurrentUser as persistCurrentUser,
  getStoredEvents,
  saveEvents,
  getStoredRegistrations,
  saveRegistrations,
  getStoredDocumentation,
  saveDocumentation as persistDocumentation,
  getStoredReports,
  saveReports as persistReports,
  getStoredCategories,
  saveCategories as persistCategories,
  resetAllStorageToDefaults,
  SEED_USERS,
} from '../services/storage';

const AppContext = createContext(undefined);

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState(() => getCurrentUser());
  const [users, setUsers] = useState(() => getStoredUsers());
  const [events, setEvents] = useState(() => getStoredEvents());
  const [registrations, setRegistrations] = useState(() => getStoredRegistrations());
  const [documentations, setDocumentations] = useState(() => getStoredDocumentation());
  const [reports, setReports] = useState(() => getStoredReports());
  const [categories, setCategories] = useState(() => getStoredCategories());

  const [activeScreen, setActiveScreen] = useState('explore');
  const [selectedEventId, setSelectedEventId] = useState('evt-2026-001');
  const [selectedEventForManagement] = useState(null);

  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'info',
  });

  const showToast = (message, type = 'info') => {
    setToast({ show: true, message, type });
  };

  const hideToast = () => {
    setToast((prev) => ({ ...prev, show: false }));
  };

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        hideToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show]);

  const navigateTo = (screen, eventId) => {
    if (eventId) {
      setSelectedEventId(eventId);
    }
    setActiveScreen(screen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const login = (email, password, role) => {
    const existing = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (existing) {
      if (existing.status === 'suspended') {
        showToast('Akun ini sedang ditangguhkan oleh Administrator.', 'error');
        return false;
      }
      if (password !== undefined && password !== '' && existing.password && existing.password !== password) {
        showToast('Kata sandi salah. Silakan periksa kembali password akun Anda.', 'error');
        return false;
      }
      setCurrentUserState(existing);
      persistCurrentUser(existing);
      showToast(`Selamat datang kembali, ${existing.name}!`, 'success');
      return true;
    }

    if (role && !email) {
      const seedMatch = SEED_USERS.find((s) => s.role === role);
      if (seedMatch) {
        setCurrentUserState(seedMatch);
        persistCurrentUser(seedMatch);
        showToast(`Login berhasil sebagai ${seedMatch.name} (${seedMatch.role.toUpperCase()})`, 'success');
        return true;
      }
    }

    showToast('Email/username tidak ditemukan dalam sistem.', 'error');
    return false;
  };

  const registerAccount = (newUserPayload) => {
    const newUser = {
      ...newUserPayload,
      id: `user-${Date.now()}`,
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    const updated = [newUser, ...users];
    setUsers(updated);
    saveUsers(updated);
    setCurrentUserState(newUser);
    persistCurrentUser(newUser);
    showToast(`Akun berhasil dibuat! Selamat datang di EVENT.KITA, ${newUser.name}.`, 'success');
    navigateTo('explore');
  };

  const logout = () => {
    setCurrentUserState(null);
    try {
      localStorage.removeItem('eventkita_current_user_v2');
    } catch {}
    showToast('Anda telah keluar dari akun.', 'info');
    setActiveScreen('login');
  };

  const switchRole = (role) => {
    let target = users.find((u) => u.role === role);
    if (!target) {
      target = SEED_USERS.find((u) => u.role === role) || SEED_USERS[0];
    }
    setCurrentUserState(target);
    persistCurrentUser(target);
    showToast(`Beralih peran ke: ${role.toUpperCase()} (${target.name})`, 'info');

    if (role === 'admin') {
      navigateTo('admin-dashboard');
    } else if (role === 'panitia') {
      navigateTo('panitia-dashboard');
    } else {
      navigateTo('explore');
    }
  };

  const registerForEvent = (eventId, details) => {
    const targetEvent = events.find((e) => e.id === eventId);
    if (!targetEvent) {
      return { success: false, message: 'Event tidak ditemukan.' };
    }

    if (targetEvent.status !== 'approved') {
      return { success: false, message: 'Event ini belum dibuka untuk pendaftaran umum.' };
    }

    if (targetEvent.registeredCount >= targetEvent.quota) {
      return { success: false, message: 'Kuota pendaftaran event ini sudah penuh!' };
    }

    const currentUserId = currentUser ? currentUser.id : `guest-${details.email}`;
    const duplicate = registrations.find(
      (r) => r.eventId === eventId && (r.userId === currentUserId || r.userEmail === details.email)
    );

    if (duplicate) {
      return {
        success: false,
        message: 'Anda sudah terdaftar pada event ini! Silakan cek tiket di menu My Events.',
      };
    }

    const randomCode = Math.floor(10000 + Math.random() * 90000);
    const newReg = {
      id: `reg-${Date.now()}`,
      ticketCode: `EK-${randomCode}`,
      eventId: targetEvent.id,
      eventTitle: targetEvent.title,
      eventDate: targetEvent.startDate,
      eventLocation: targetEvent.location,
      eventCategory: targetEvent.category,
      eventPoster: targetEvent.posterUrl,
      userId: currentUserId,
      userName: details.name,
      userNim: details.nim,
      userEmail: details.email,
      userPhone: details.phone,
      userFaculty: details.faculty,
      registeredAt: new Date().toISOString(),
      checkedIn: false,
      notes: details.notes,
    };

    const updatedRegistrations = [newReg, ...registrations];
    setRegistrations(updatedRegistrations);
    saveRegistrations(updatedRegistrations);

    const updatedEvents = events.map((ev) =>
      ev.id === eventId ? { ...ev, registeredCount: ev.registeredCount + 1 } : ev
    );
    setEvents(updatedEvents);
    saveEvents(updatedEvents);

    showToast(`Pendaftaran Berhasil! Tiket Anda: ${newReg.ticketCode}`, 'success');
    return { success: true, message: 'Pendaftaran Berhasil!', registration: newReg };
  };

  const cancelRegistration = (registrationId) => {
    const reg = registrations.find((r) => r.id === registrationId);
    if (!reg) {
      return { success: false, message: 'Data pendaftaran tidak ditemukan.' };
    }

    const updatedRegistrations = registrations.filter((r) => r.id !== registrationId);
    setRegistrations(updatedRegistrations);
    saveRegistrations(updatedRegistrations);

    const updatedEvents = events.map((ev) =>
      ev.id === reg.eventId ? { ...ev, registeredCount: Math.max(0, ev.registeredCount - 1) } : ev
    );
    setEvents(updatedEvents);
    saveEvents(updatedEvents);

    showToast('Pendaftaran dibatalkan. Kuota telah dikembalikan.', 'info');
    return { success: true, message: 'Pendaftaran dibatalkan.' };
  };

  const saveEventItem = (eventData) => {
    const exists = events.some((e) => e.id === eventData.id);
    let updated;
    if (exists) {
      updated = events.map((e) => (e.id === eventData.id ? eventData : e));
      showToast('Perubahan event berhasil disimpan!', 'success');
    } else {
      updated = [eventData, ...events];
      showToast('Event baru berhasil dibuat dan diajukan!', 'success');
    }
    setEvents(updated);
    saveEvents(updated);
  };

  const updateEventStatus = (eventId, status, adminNotes) => {
    const updated = events.map((e) =>
      e.id === eventId
        ? {
            ...e,
            status,
            ...(adminNotes ? { adminNotes } : {}),
          }
        : e
    );
    setEvents(updated);
    saveEvents(updated);
    showToast(`Status event diperbarui menjadi: ${status.toUpperCase()}`, 'info');
  };

  const deleteEventItem = (eventId) => {
    const updated = events.filter((e) => e.id !== eventId);
    setEvents(updated);
    saveEvents(updated);
    showToast('Event berhasil dihapus dari sistem.', 'info');
  };

  const checkInTicket = (ticketCode, targetEventId) => {
    const cleanCode = ticketCode.trim().toUpperCase();
    const reg = registrations.find((r) => {
      const matchCode = r.ticketCode.toUpperCase() === cleanCode || r.id.toUpperCase() === cleanCode;
      if (targetEventId) {
        return matchCode && r.eventId === targetEventId;
      }
      return matchCode;
    });

    if (!reg) {
      return {
        status: 'invalid',
        message: 'Tiket tidak ditemukan atau tidak terdaftar pada event ini.',
      };
    }

    if (reg.checkedIn) {
      return {
        status: 'used',
        message: `Tiket sudah digunakan pada ${reg.checkedInAt ? new Date(reg.checkedInAt).toLocaleTimeString('id-ID') : 'sebelumnya'}.`,
        registration: reg,
      };
    }

    const checkInTime = new Date().toISOString();
    const updatedRegs = registrations.map((r) =>
      r.id === reg.id ? { ...r, checkedIn: true, checkedInAt: checkInTime } : r
    );
    setRegistrations(updatedRegs);
    saveRegistrations(updatedRegs);

    const updatedReg = { ...reg, checkedIn: true, checkedInAt: checkInTime };
    return {
      status: 'valid',
      message: `Presensi Berhasil! Selamat datang, ${reg.userName} (${reg.userNim}).`,
      registration: updatedReg,
    };
  };

  const toggleParticipantAttendance = (registrationId) => {
    const updatedRegs = registrations.map((r) => {
      if (r.id === registrationId) {
        const nextState = !r.checkedIn;
        return {
          ...r,
          checkedIn: nextState,
          checkedInAt: nextState ? new Date().toISOString() : undefined,
        };
      }
      return r;
    });
    setRegistrations(updatedRegs);
    saveRegistrations(updatedRegs);
    showToast('Status presensi peserta diperbarui.', 'info');
  };

  const saveDocumentationItem = (doc) => {
    const exists = documentations.some((d) => d.id === doc.id);
    let updated;
    if (exists) {
      updated = documentations.map((d) => (d.id === doc.id ? doc : d));
    } else {
      updated = [doc, ...documentations];
    }
    setDocumentations(updated);
    persistDocumentation(updated);
    showToast('Dokumentasi kegiatan berhasil disimpan dan dipublikasikan!', 'success');
  };

  const saveReportItem = (report) => {
    const exists = reports.some((r) => r.id === report.id);
    let updated;
    if (exists) {
      updated = reports.map((r) => (r.id === report.id ? report : r));
    } else {
      updated = [report, ...reports];
    }
    setReports(updated);
    persistReports(updated);
    showToast('Laporan Pertanggungjawaban (LPJ) berhasil disimpan!', 'success');
  };

  const updateReportStatus = (reportId, status, feedback) => {
    const updated = reports.map((r) =>
      r.id === reportId
        ? {
            ...r,
            status,
            ...(feedback ? { adminFeedback: feedback } : {}),
            reviewedAt: new Date().toISOString(),
            reviewedBy: currentUser?.name || 'Admin Kampus',
          }
        : r
    );
    setReports(updated);
    persistReports(updated);
    showToast(`Status LPJ diperbarui menjadi: ${status.toUpperCase()}`, 'info');
  };

  const addUserItem = (newUser) => {
    const updated = [newUser, ...users];
    setUsers(updated);
    saveUsers(updated);
    showToast(`Pengguna baru ${newUser.name} berhasil ditambahkan.`, 'success');
  };

  const updateUserItem = (updatedUser) => {
    const updated = users.map((u) => (u.id === updatedUser.id ? updatedUser : u));
    setUsers(updated);
    saveUsers(updated);
    if (currentUser?.id === updatedUser.id) {
      setCurrentUserState(updatedUser);
      persistCurrentUser(updatedUser);
    }
    showToast('Data pengguna berhasil diperbarui.', 'success');
  };

  const saveCategoryItem = (cat) => {
    const exists = categories.some((c) => c.id === cat.id);
    let updated;
    if (exists) {
      updated = categories.map((c) => (c.id === cat.id ? cat : c));
    } else {
      updated = [...categories, cat];
    }
    setCategories(updated);
    persistCategories(updated);
    showToast('Kategori berhasil disimpan.', 'success');
  };

  const toggleCategoryStatus = (catId) => {
    const updated = categories.map((c) => (c.id === catId ? { ...c, active: !c.active } : c));
    setCategories(updated);
    persistCategories(updated);
  };

  const resetAllData = () => {
    resetAllStorageToDefaults();
    setUsers(SEED_USERS);
    setCurrentUserState(SEED_USERS[0]);
    setEvents(getStoredEvents());
    setRegistrations(getStoredRegistrations());
    setDocumentations(getStoredDocumentation());
    setReports(getStoredReports());
    setCategories(getStoredCategories());
    showToast('Data sistem telah direset ke kondisi awal.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        events,
        registrations,
        documentations,
        reports,
        categories,
        activeScreen,
        selectedEventId,
        selectedEventForManagement,
        toast,
        login,
        registerAccount,
        logout,
        switchRole,
        navigateTo,
        showToast,
        hideToast,
        registerForEvent,
        cancelRegistration,
        saveEventItem,
        updateEventStatus,
        deleteEventItem,
        checkInTicket,
        toggleParticipantAttendance,
        saveDocumentationItem,
        saveReportItem,
        updateReportStatus,
        addUserItem,
        updateUserItem,
        saveCategoryItem,
        toggleCategoryStatus,
        resetAllData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
