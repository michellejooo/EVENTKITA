import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, setApiToken, getApiToken } from '../services/api';

const AppContext = createContext(undefined);

const SCREEN_STORAGE_KEY = 'eventkita_active_screen';
const EVENT_STORAGE_KEY = 'eventkita_selected_event';

function readStoredValue(key, fallback) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage.getItem(key) || fallback;
    }
  } catch {
    // Ignore storage access errors
  }
  return fallback;
}

function writeStoredValue(key, value) {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      if (value) {
        window.localStorage.setItem(key, value);
      } else {
        window.localStorage.removeItem(key);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export const AppProvider = ({ children }) => {
  const [currentUser, setCurrentUserState] = useState(null);
  const [users, setUsers] = useState([]);
  const [events, setEvents] = useState([]);
  const [registrations, setRegistrations] = useState([]);
  const [documentations, setDocumentations] = useState([]);
  const [reports, setReports] = useState([]);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [venueBookings, setVenueBookings] = useState([]);
  const [proposals, setProposals] = useState([]);
  const [authStatus, setAuthStatus] = useState({
    hasEnvAdminPasscode: false,
    adminClaimed: false,
    hasEnvPanitiaPasscode: false,
    panitiaClaimed: false,
    seededProfiles: [],
  });

  const [isLoading, setIsLoading] = useState(true);
  const [activeScreen, setActiveScreen] = useState(() => readStoredValue(SCREEN_STORAGE_KEY, 'explore'));
  const [selectedEventId, setSelectedEventId] = useState(() => readStoredValue(EVENT_STORAGE_KEY, 'evt-2026-001'));
  const [selectedEventForManagement] = useState(null);
  const [preferredAuthRole, setPreferredAuthRole] = useState('mahasiswa');

  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'info',
  });

  const showToast = useCallback((message, type = 'info') => {
    setToast({ show: true, message, type });
  }, []);

  const hideToast = useCallback(() => {
    setToast((prev) => ({ ...prev, show: false }));
  }, []);

  useEffect(() => {
    if (toast.show) {
      const timer = setTimeout(() => {
        hideToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast.show, hideToast]);

  const refreshBootstrap = useCallback(async ({ silent = false } = {}) => {
    try {
      const [boot, status, venueRes] = await Promise.all([
        api.getBootstrap(),
        api.getAuthStatus(),
        api.getVenues(),
      ]);
      if (!boot.user && getApiToken()) {
        setApiToken(null);
      }
      setCurrentUserState(boot.user || null);
      if (boot.user) {
        setActiveScreen((prev) => {
          if (prev !== 'login') return prev;
          const nextScreen =
            boot.user.role === 'admin'
              ? 'admin-dashboard'
              : boot.user.role === 'panitia'
              ? 'panitia-dashboard'
              : 'explore';
          writeStoredValue(SCREEN_STORAGE_KEY, nextScreen);
          return nextScreen;
        });
      }
      setEvents(boot.events || []);
      setRegistrations(boot.registrations || []);
      setDocumentations(boot.documentations || []);
      setReports(boot.reports || []);
      setCategories(boot.categories || []);
      setVenues(boot.venues || venueRes?.venues || []);
      setVenueBookings(venueRes?.bookings || []);
      setProposals(boot.proposals || []);
      setUsers(boot.users || []);
      setAuthStatus(status);
      if (boot.events?.length > 0) {
        setSelectedEventId((prev) => {
          const resolved = boot.events.some((e) => e.id === prev) ? prev : boot.events[0].id;
          writeStoredValue(EVENT_STORAGE_KEY, resolved);
          return resolved;
        });
      }
    } catch (err) {
      if (!silent) {
        showToast(err.message || 'Gagal memuat data dari server.', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    if (!currentUser) return undefined;
    const handleFocus = () => {
      refreshBootstrap({ silent: true });
    };
    window.addEventListener('focus', handleFocus);
    const interval = setInterval(() => {
      refreshBootstrap({ silent: true });
    }, 10000);
    return () => {
      window.removeEventListener('focus', handleFocus);
      clearInterval(interval);
    };
  }, [currentUser, refreshBootstrap]);

  const navigateTo = (screen, eventId) => {
    if (eventId) {
      setSelectedEventId(eventId);
      writeStoredValue(EVENT_STORAGE_KEY, eventId);
    }
    setActiveScreen(screen);
    writeStoredValue(SCREEN_STORAGE_KEY, screen);
    if (
      currentUser &&
      (screen === 'panitia-dashboard' ||
        screen === 'participants' ||
        screen === 'admin-dashboard' ||
        screen === 'my-events')
    ) {
      refreshBootstrap({ silent: true });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const requestRoleLogin = (role) => {
    if (role) {
      setPreferredAuthRole(role);
    }
    navigateTo('login');
  };

  const login = async (email, password, role) => {
    try {
      const result = await api.login(email, password, role);
      setApiToken(result.token);
      setCurrentUserState(result.user);
      await refreshBootstrap();
      showToast(
        result.activated
          ? `Akun diaktifkan! Selamat datang, ${result.user.name}.`
          : `Selamat datang kembali, ${result.user.name}!`,
        'success'
      );
      return { success: true, user: result.user };
    } catch (err) {
      showToast(err.message || 'Gagal masuk ke akun.', 'error');
      return {
        success: false,
        message: err.message,
      };
    }
  };

  const registerAccount = async (newUserPayload) => {
    try {
      const result = await api.register(newUserPayload);
      setApiToken(result.token);
      setCurrentUserState(result.user);
      await refreshBootstrap();
      showToast(`Akun berhasil diaktifkan! Selamat datang, ${result.user.name}.`, 'success');
      if (result.user.role === 'admin') {
        navigateTo('admin-dashboard');
      } else if (result.user.role === 'panitia') {
        navigateTo('panitia-dashboard');
      } else {
        navigateTo('explore');
      }
      return { success: true, user: result.user };
    } catch (err) {
      showToast(err.message || 'Gagal mendaftarkan akun.', 'error');
      return { success: false, message: err.message };
    }
  };

  const claimAdminAccount = async (payload) => {
    try {
      const result = await api.claimAdmin(payload);
      setApiToken(result.token);
      setCurrentUserState(result.user);
      await refreshBootstrap();
      showToast(`Akun Admin diaktifkan! Selamat datang, ${result.user.name}.`, 'success');
      navigateTo('admin-dashboard');
      return { success: true, user: result.user };
    } catch (err) {
      showToast(err.message || 'Gagal mengaktifkan akun Admin.', 'error');
      return { success: false, message: err.message };
    }
  };

  const claimPanitiaAccount = async (payload) => {
    try {
      const result = await api.claimPanitia(payload);
      setApiToken(result.token);
      setCurrentUserState(result.user);
      await refreshBootstrap();
      showToast(`Akun Panitia diaktifkan! Selamat datang, ${result.user.name}.`, 'success');
      navigateTo('panitia-dashboard');
      return { success: true, user: result.user };
    } catch (err) {
      showToast(err.message || 'Gagal mengaktifkan akun Panitia.', 'error');
      return { success: false, message: err.message };
    }
  };

  const logout = async () => {
    setApiToken(null);
    setCurrentUserState(null);
    writeStoredValue(SCREEN_STORAGE_KEY, 'login');
    setActiveScreen('login');
    await refreshBootstrap({ silent: true });
    showToast('Anda telah keluar dari akun.', 'info');
  };

  const switchRole = (role) => {
    requestRoleLogin(role);
  };

  const registerForEvent = async (eventId, details) => {
    try {
      const result = await api.createRegistration({ eventId, ...details });
      setRegistrations((prev) => [result.registration, ...prev]);
      if (result.event) {
        setEvents((prev) => prev.map((ev) => (ev.id === result.event.id ? result.event : ev)));
      }
      showToast(`Pendaftaran Berhasil! Tiket Anda: ${result.registration.ticketCode}`, 'success');
      return { success: true, message: 'Pendaftaran Berhasil!', registration: result.registration };
    } catch (err) {
      return { success: false, message: err.message || 'Gagal mendaftar event.' };
    }
  };

  const cancelRegistration = async (registrationId) => {
    try {
      const result = await api.cancelRegistration(registrationId);
      setRegistrations((prev) => prev.filter((r) => r.id !== registrationId));
      if (result.event) {
        setEvents((prev) => prev.map((ev) => (ev.id === result.event.id ? result.event : ev)));
      }
      showToast('Pendaftaran dibatalkan. Kuota telah dikembalikan.', 'info');
      return { success: true, message: 'Pendaftaran dibatalkan.' };
    } catch (err) {
      showToast(err.message || 'Gagal membatalkan pendaftaran.', 'error');
      return { success: false, message: err.message };
    }
  };

  const saveEventItem = async (eventData) => {
    try {
      const exists = events.some((e) => e.id === eventData.id);
      if (exists) {
        const res = await api.updateEvent(eventData.id, eventData);
        setEvents((prev) => prev.map((e) => (e.id === res.event.id ? res.event : e)));
        showToast('Perubahan event berhasil disimpan!', 'success');
      } else {
        const res = await api.createEvent(eventData);
        setEvents((prev) => [res.event, ...prev]);
        showToast('Event baru berhasil dibuat dan diajukan!', 'success');
      }
      return true;
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan data event.', 'error');
      return false;
    }
  };

  const updateEventStatus = async (eventId, status, adminNotes) => {
    try {
      const res = await api.updateEventStatus(eventId, status, adminNotes);
      setEvents((prev) => prev.map((e) => (e.id === res.event.id ? res.event : e)));
      showToast(`Status event diperbarui menjadi: ${status.toUpperCase()}`, 'info');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status event.', 'error');
    }
  };

  const deleteEventItem = async (eventId) => {
    try {
      await api.deleteEvent(eventId);
      setEvents((prev) => prev.filter((e) => e.id !== eventId));
      setRegistrations((prev) => prev.filter((r) => r.eventId !== eventId));
      showToast('Event berhasil dihapus dari database.', 'info');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus event.', 'error');
    }
  };

  const checkInTicket = async (ticketCode, targetEventId) => {
    try {
      const result = await api.checkInTicket(ticketCode, targetEventId);
      if (result.status === 'valid' && result.registration) {
        setRegistrations((prev) =>
          prev.map((r) => (r.id === result.registration.id ? result.registration : r))
        );
      }
      return result;
    } catch (err) {
      return {
        status: 'invalid',
        message: err.message || 'Gagal memverifikasi tiket.',
      };
    }
  };

  const toggleParticipantAttendance = async (registrationId) => {
    try {
      const res = await api.toggleParticipantAttendance(registrationId);
      setRegistrations((prev) =>
        prev.map((r) => (r.id === res.registration.id ? res.registration : r))
      );
      showToast('Status presensi peserta diperbarui.', 'info');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status presensi.', 'error');
    }
  };

  const saveDocumentationItem = async (doc) => {
    try {
      const res = await api.saveDocumentation(doc);
      setDocumentations((prev) => {
        const exists = prev.some((d) => d.id === res.documentation.id);
        return exists
          ? prev.map((d) => (d.id === res.documentation.id ? res.documentation : d))
          : [res.documentation, ...prev];
      });
      showToast('Dokumentasi kegiatan berhasil disimpan dan dipublikasikan!', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan dokumentasi.', 'error');
    }
  };

  const saveReportItem = async (report) => {
    try {
      const res = await api.saveReport(report);
      setReports((prev) => {
        const exists = prev.some((r) => r.id === res.report.id);
        return exists
          ? prev.map((r) => (r.id === res.report.id ? res.report : r))
          : [res.report, ...prev];
      });
      showToast('Laporan Pertanggungjawaban (LPJ) berhasil disimpan!', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan laporan LPJ.', 'error');
    }
  };

  const updateReportStatus = async (reportId, status, feedback) => {
    try {
      const res = await api.updateReportStatus(reportId, status, feedback);
      setReports((prev) => prev.map((r) => (r.id === res.report.id ? res.report : r)));
      showToast(`Status LPJ diperbarui menjadi: ${status.toUpperCase()}`, 'info');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui status LPJ.', 'error');
    }
  };

  const saveProposalItem = async (proposalData) => {
    try {
      const exists = proposalData.id && proposals.some((p) => p.id === proposalData.id);
      const res = exists
        ? await api.updateProposal(proposalData.id, proposalData)
        : await api.createProposal(proposalData);
      setProposals((prev) =>
        exists
          ? prev.map((p) => (p.id === res.proposal.id ? res.proposal : p))
          : [res.proposal, ...prev]
      );
      if (res.event) {
        setEvents((prev) => {
          const evExists = prev.some((e) => e.id === res.event.id);
          return evExists
            ? prev.map((e) => (e.id === res.event.id ? res.event : e))
            : [res.event, ...prev];
        });
      }
      const venueRes = await api.getVenues();
      setVenueBookings(venueRes?.bookings || []);
      showToast(
        proposalData.status === 'draft'
          ? 'Draft proposal & booking gedung berhasil disimpan.'
          : 'Proposal event, booking gedung & logistik berhasil diajukan!',
        'success'
      );
      return { success: true, proposal: res.proposal };
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan proposal & pemesanan sarpras.', 'error');
      return { success: false, message: err.message };
    }
  };

  const reviewProposalItem = async (proposalId, status, adminNotes) => {
    try {
      const res = await api.reviewProposal(proposalId, status, adminNotes);
      setProposals((prev) => prev.map((p) => (p.id === res.proposal.id ? res.proposal : p)));
      if (res.event) {
        setEvents((prev) => prev.map((e) => (e.id === res.event.id ? res.event : e)));
      }
      const venueRes = await api.getVenues();
      setVenueBookings(venueRes?.bookings || []);
      showToast(`Status proposal & booking gedung diperbarui: ${status.toUpperCase()}`, 'success');
      return { success: true };
    } catch (err) {
      showToast(err.message || 'Gagal memproses review proposal.', 'error');
      return { success: false, message: err.message };
    }
  };

  const deleteProposalItem = async (proposalId) => {
    try {
      await api.deleteProposal(proposalId);
      setProposals((prev) => prev.filter((p) => p.id !== proposalId));
      const venueRes = await api.getVenues();
      setVenueBookings(venueRes?.bookings || []);
      showToast('Proposal berhasil dihapus.', 'info');
    } catch (err) {
      showToast(err.message || 'Gagal menghapus proposal.', 'error');
    }
  };

  const addUserItem = async (newUser) => {
    try {
      const res = await api.createUser(newUser);
      setUsers((prev) => [res.user, ...prev]);
      showToast(`Pengguna baru ${res.user.name} berhasil ditambahkan.`, 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menambahkan pengguna.', 'error');
    }
  };

  const updateUserItem = async (updatedUser) => {
    try {
      const res = await api.updateUser(updatedUser.id, updatedUser);
      setUsers((prev) => prev.map((u) => (u.id === res.user.id ? res.user : u)));
      if (currentUser?.id === res.user.id) {
        setCurrentUserState(res.user);
      }
      showToast('Data pengguna berhasil diperbarui.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui pengguna.', 'error');
    }
  };

  const saveCategoryItem = async (cat) => {
    try {
      const res = await api.saveCategory(cat);
      setCategories((prev) => {
        const exists = prev.some((c) => c.id === res.category.id);
        return exists
          ? prev.map((c) => (c.id === res.category.id ? res.category : c))
          : [...prev, res.category];
      });
      showToast('Kategori berhasil disimpan.', 'success');
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan kategori.', 'error');
    }
  };

  const toggleCategoryStatus = async (catId) => {
    try {
      const res = await api.toggleCategory(catId);
      setCategories((prev) => prev.map((c) => (c.id === res.category.id ? res.category : c)));
    } catch (err) {
      showToast(err.message || 'Gagal memperbarui kategori.', 'error');
    }
  };

  const resetAllData = async () => {
    try {
      await api.resetAdminData();
      await refreshBootstrap();
      showToast('Data sistem di database telah dikembalikan ke kondisi awal.', 'info');
    } catch (err) {
      showToast(err.message || 'Reset data hanya tersedia untuk Admin.', 'error');
    }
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
        venues,
        venueBookings,
        proposals,
        authStatus,
        isLoading,
        activeScreen,
        selectedEventId,
        selectedEventForManagement,
        preferredAuthRole,
        setPreferredAuthRole,
        toast,
        login,
        registerAccount,
        claimAdminAccount,
        claimPanitiaAccount,
        logout,
        switchRole,
        requestRoleLogin,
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
        saveProposalItem,
        reviewProposalItem,
        deleteProposalItem,
        addUserItem,
        updateUserItem,
        saveCategoryItem,
        toggleCategoryStatus,
        resetAllData,
        refreshBootstrap,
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
