import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  GraduationCap,
  UserCheck,
  ShieldCheck,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AtSign,
  Building2,
} from 'lucide-react';

export const AuthScreen = () => {
  const {
    login,
    registerAccount,
    claimAdminAccount,
    claimPanitiaAccount,
    navigateTo,
    authStatus,
    preferredAuthRole,
  } = useApp();

  const [isRegister, setIsRegister] = useState(false);
  const [selectedRole, setSelectedRole] = useState(preferredAuthRole || 'mahasiswa');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bypassPanitiaClaim, setBypassPanitiaClaim] = useState(false);

  // Login form state (supports username OR email)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register / Activate form state
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nim, setNim] = useState('');
  const [faculty, setFaculty] = useState('Fakultas Ilmu Komputer');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');

  // First-run Admin Claim form state (adminevent)
  const [adminName, setAdminName] = useState('Dr. Hendra Wijaya, M.Sc.');
  const [adminEmail, setAdminEmail] = useState('hendra@kampus.ac.id');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminConfirm, setAdminConfirm] = useState('');

  // First-run Panitia Claim form state (panitiaevent)
  const [panitiaUsername, setPanitiaUsername] = useState('panitiaevent');
  const [panitiaName, setPanitiaName] = useState('Siti Rahma Putri');
  const [panitiaOrg, setPanitiaOrg] = useState('Himpunan Mahasiswa Informatika (HMIF)');
  const [panitiaPassword, setPanitiaPassword] = useState('');
  const [panitiaConfirm, setPanitiaConfirm] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (preferredAuthRole) {
      setSelectedRole(preferredAuthRole);
      setBypassPanitiaClaim(false);
    }
  }, [preferredAuthRole]);

  const showAdminFirstRunClaim =
    selectedRole === 'admin' && !authStatus.adminClaimed && !authStatus.hasEnvAdminPasscode;

  const showPanitiaFirstRunClaim =
    selectedRole === 'panitia' &&
    !isRegister &&
    !bypassPanitiaClaim &&
    !authStatus.panitiaClaimed &&
    !authStatus.hasEnvPanitiaPasscode;

  const validateRegister = () => {
    const newErrors = {};
    const matchedSeed = authStatus.seededProfiles?.find(
      (p) =>
        (p.email.toLowerCase() === email.trim().toLowerCase() ||
          (p.username && p.username.toLowerCase() === username.trim().toLowerCase())) &&
        !p.claimed &&
        p.role !== 'admin'
    );
    if (!matchedSeed && !name.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    if (!email.trim()) newErrors.email = 'Email kampus wajib diisi';
    else if (!email.includes('@')) newErrors.email = 'Format email tidak valid';
    if (!password || password.length < 6) newErrors.password = 'Kata sandi minimal 6 karakter';
    if (!matchedSeed && selectedRole === 'mahasiswa' && !nim.trim()) {
      newErrors.nim = 'NIM mahasiswa wajib diisi';
    }
    if (!matchedSeed && selectedRole === 'panitia' && !organization.trim()) {
      newErrors.organization = 'Nama organisasi/himpunan wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginIdentifier.trim()) errs.loginIdentifier = 'Silakan masukkan username atau email kampus';
    if (!loginPassword.trim()) errs.loginPassword = 'Silakan masukkan kata sandi';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    const res = await login(loginIdentifier.trim(), loginPassword);
    setIsSubmitting(false);

    if (res.success && res.user) {
      if (res.user.role === 'admin') navigateTo('admin-dashboard');
      else if (res.user.role === 'panitia') navigateTo('panitia-dashboard');
      else navigateTo('explore');
    } else if (res.needsActivation) {
      if (res.role === 'admin') {
        setSelectedRole('admin');
        if (res.email) setAdminEmail(res.email);
      } else if (res.role === 'panitia') {
        setSelectedRole('panitia');
        setIsRegister(false);
        setBypassPanitiaClaim(false);
        if (res.username) setPanitiaUsername(res.username);
      } else {
        setSelectedRole(res.role || 'mahasiswa');
        if (res.email) setEmail(res.email);
        if (res.username) setUsername(res.username);
        setIsRegister(true);
      }
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!validateRegister()) return;

    setIsSubmitting(true);
    await registerAccount({
      name: name.trim(),
      username: username.trim() || undefined,
      email: email.trim(),
      password,
      role: selectedRole === 'panitia' ? 'panitia' : 'mahasiswa',
      nim: selectedRole === 'mahasiswa' ? nim.trim() : undefined,
      organization: selectedRole === 'panitia' ? organization.trim() : undefined,
      faculty,
      phone: phone.trim(),
    });
    setIsSubmitting(false);
  };

  const handleClaimAdminSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!adminEmail.trim() || !adminEmail.includes('@')) errs.adminEmail = 'Email admin wajib valid';
    if (!adminPassword || adminPassword.length < 6) errs.adminPassword = 'Kata sandi minimal 6 karakter';
    if (adminPassword !== adminConfirm) errs.adminConfirm = 'Konfirmasi kata sandi tidak cocok';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    await claimAdminAccount({
      name: adminName.trim(),
      email: adminEmail.trim(),
      password: adminPassword,
    });
    setIsSubmitting(false);
  };

  const handleClaimPanitiaSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!panitiaUsername.trim()) errs.panitiaUsername = 'Username panitia wajib diisi';
    if (!panitiaPassword || panitiaPassword.length < 6) errs.panitiaPassword = 'Kata sandi minimal 6 karakter';
    if (panitiaPassword !== panitiaConfirm) errs.panitiaConfirm = 'Konfirmasi kata sandi tidak cocok';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    await claimPanitiaAccount({
      username: panitiaUsername.trim(),
      name: panitiaName.trim(),
      organization: panitiaOrg.trim(),
      password: panitiaPassword,
    });
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-[#F8F9FF]">
      <div className="max-w-xl w-full">
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7048E8] to-[#4169E1] text-white shadow-lg shadow-[#7048E8]/25 mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 font-display tracking-tight">
            EVENT<span className="text-[#7048E8]">.KITA</span>
          </h2>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Discover. Join. Experience. — Ekosistem Event & Kegiatan Kampus Terpadu
          </p>
        </div>

        {/* Card Frame */}
        <div
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xl"
          style={{
            boxShadow: '0px 10px 24px -4px rgba(73, 48, 168, 0.08)',
          }}
        >
          {/* Role Choice Buttons */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Pilih Peran Anda
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => {
                  setSelectedRole('mahasiswa');
                  setErrors({});
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition text-center ${
                  selectedRole === 'mahasiswa'
                    ? 'border-[#7048E8] bg-[#F1EDFF] text-[#7048E8] font-bold shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <GraduationCap className="w-5 h-5 mb-1" />
                <span className="text-xs">Mahasiswa</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('panitia');
                  setBypassPanitiaClaim(false);
                  setErrors({});
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition text-center ${
                  selectedRole === 'panitia'
                    ? 'border-[#4169E1] bg-[#EBF1FF] text-[#4169E1] font-bold shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <UserCheck className="w-5 h-5 mb-1" />
                <span className="text-xs">Panitia</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedRole('admin');
                  setIsRegister(false);
                  setErrors({});
                }}
                className={`flex flex-col items-center justify-center p-3 rounded-2xl border transition text-center ${
                  selectedRole === 'admin'
                    ? 'border-[#4930A8] bg-[#EDE9FE] text-[#4930A8] font-bold shadow-xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                }`}
              >
                <ShieldCheck className="w-5 h-5 mb-1" />
                <span className="text-xs">Admin</span>
              </button>
            </div>
          </div>

          {/* Admin First-Run Claim Flow (adminevent) */}
          {showAdminFirstRunClaim ? (
            <form onSubmit={handleClaimAdminSubmit} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#EDE9FE]/70 border border-[#4930A8]/20 text-xs text-[#4930A8]">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> Aktivasi Awal Akun Admin (adminevent)
                </p>
                <p className="mt-1 text-slate-600">
                  Belum ada kata sandi Admin tersimpan di server. Tetapkan kata sandi pertama untuk mengaktifkan login username <code className="font-mono font-bold text-[#4930A8]">adminevent</code>.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Admin</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={adminName}
                    onChange={(e) => setAdminName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4930A8] text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Admin</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={adminEmail}
                    onChange={(e) => setAdminEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4930A8] text-sm"
                  />
                </div>
                {errors.adminEmail && <p className="text-xs text-rose-500 mt-1">{errors.adminEmail}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Admin Baru</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4930A8] text-sm"
                  />
                </div>
                {errors.adminPassword && <p className="text-xs text-rose-500 mt-1">{errors.adminPassword}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Kata Sandi</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={adminConfirm}
                    onChange={(e) => setAdminConfirm(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4930A8] text-sm"
                  />
                </div>
                {errors.adminConfirm && <p className="text-xs text-rose-500 mt-1">{errors.adminConfirm}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[#4930A8] hover:bg-[#382487] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Mengaktifkan...' : 'Aktifkan & Masuk sebagai Admin'}</span>
              </button>
            </form>
          ) : showPanitiaFirstRunClaim ? (
            <form onSubmit={handleClaimPanitiaSubmit} className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-[#EBF1FF] border border-[#4169E1]/20 text-xs text-[#2343A8]">
                <p className="font-bold flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" /> Aktivasi Awal Akun Panitia Event
                </p>
                <p className="mt-1 text-slate-600">
                  Belum ada kata sandi tersimpan untuk akun <code className="font-mono font-bold text-[#4169E1]">panitiaevent</code>. Tetapkan kata sandi sekarang untuk mengakses pengajuan proposal, booking gedung &amp; logistik.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username Panitia</label>
                <div className="relative">
                  <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="text"
                    value={panitiaUsername}
                    onChange={(e) => setPanitiaUsername(e.target.value)}
                    placeholder="panitiaevent"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4169E1] text-sm font-mono"
                  />
                </div>
                {errors.panitiaUsername && <p className="text-xs text-rose-500 mt-1">{errors.panitiaUsername}</p>}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Penanggung Jawab</label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={panitiaName}
                      onChange={(e) => setPanitiaName(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4169E1] text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Organisasi / Himpunan</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={panitiaOrg}
                      onChange={(e) => setPanitiaOrg(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4169E1] text-sm"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Kata Sandi Panitia Baru</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={panitiaPassword}
                    onChange={(e) => setPanitiaPassword(e.target.value)}
                    placeholder="Minimal 6 karakter"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4169E1] text-sm"
                  />
                </div>
                {errors.panitiaPassword && <p className="text-xs text-rose-500 mt-1">{errors.panitiaPassword}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Konfirmasi Kata Sandi</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="password"
                    value={panitiaConfirm}
                    onChange={(e) => setPanitiaConfirm(e.target.value)}
                    placeholder="Ulangi kata sandi"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4169E1] text-sm"
                  />
                </div>
                {errors.panitiaConfirm && <p className="text-xs text-rose-500 mt-1">{errors.panitiaConfirm}</p>}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 px-4 rounded-xl bg-[#4169E1] hover:bg-[#2343A8] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{isSubmitting ? 'Mengaktifkan...' : 'Aktifkan & Masuk sebagai Panitia'}</span>
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => setBypassPanitiaClaim(true)}
                  className="text-slate-500 hover:text-[#4169E1] font-semibold"
                >
                  Masuk dengan akun panitia lain
                </button>
                <button
                  type="button"
                  onClick={() => setIsRegister(true)}
                  className="text-[#4169E1] hover:underline font-semibold"
                >
                  Daftar panitia baru &rarr;
                </button>
              </div>
            </form>
          ) : (
            <>
              {/* Tab Switcher (only Mahasiswa / Panitia can self-register) */}
              {selectedRole !== 'admin' && (
                <div className="flex rounded-xl bg-[#F8F9FF] p-1 mb-6 border border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(false);
                      setErrors({});
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                      !isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Masuk Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsRegister(true);
                      setErrors({});
                    }}
                    className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                      isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    Daftar / Aktivasi Akun
                  </button>
                </div>
              )}

              {/* Form Content */}
              {!isRegister || selectedRole === 'admin' ? (
                <form onSubmit={handleLoginSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Username atau Email Kampus
                    </label>
                    <div className="relative">
                      <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="text"
                        value={loginIdentifier}
                        onChange={(e) => setLoginIdentifier(e.target.value)}
                        placeholder={
                          selectedRole === 'admin'
                            ? 'adminevent atau hendra@kampus.ac.id'
                            : selectedRole === 'panitia'
                            ? 'panitiaevent atau siti@panitia.ac.id'
                            : 'budisantoso atau budi@mahasiswa.ac.id'
                        }
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                      />
                    </div>
                    {errors.loginIdentifier && (
                      <p className="text-xs text-rose-500 mt-1">{errors.loginIdentifier}</p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-semibold text-slate-700">Kata Sandi</label>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                      />
                    </div>
                    {errors.loginPassword && (
                      <p className="text-xs text-rose-500 mt-1">{errors.loginPassword}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                  >
                    <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk Sekarang'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  {selectedRole === 'panitia' && !authStatus.panitiaClaimed && !authStatus.hasEnvPanitiaPasscode && (
                    <button
                      type="button"
                      onClick={() => setBypassPanitiaClaim(false)}
                      className="w-full text-center text-xs font-semibold text-[#4169E1] hover:underline pt-1"
                    >
                      Belum mengaktifkan panitiaevent? Klik di sini &rarr;
                    </button>
                  )}
                </form>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
                      <div className="relative">
                        <UserIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Budi Santoso"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                        />
                      </div>
                      {errors.name && <p className="text-xs text-rose-500 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Username (Opsional)</label>
                      <div className="relative">
                        <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={username}
                          onChange={(e) => setUsername(e.target.value)}
                          placeholder={selectedRole === 'panitia' ? 'panitia_ukm' : 'budisantoso'}
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Email Resmi</label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder={selectedRole === 'panitia' ? 'panitia@kampus.ac.id' : 'budi@mahasiswa.ac.id'}
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                      />
                    </div>
                    {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
                  </div>

                  {selectedRole === 'mahasiswa' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nomor Induk Mahasiswa (NIM)
                      </label>
                      <div className="relative">
                        <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={nim}
                          onChange={(e) => setNim(e.target.value)}
                          placeholder="13521045"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                        />
                      </div>
                      {errors.nim && <p className="text-xs text-rose-500 mt-1">{errors.nim}</p>}
                    </div>
                  )}

                  {selectedRole === 'panitia' && (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Organisasi / UKM / BEM</label>
                      <div className="relative">
                        <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="text"
                          value={organization}
                          onChange={(e) => setOrganization(e.target.value)}
                          placeholder="Himpunan Mahasiswa Informatika"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                        />
                      </div>
                      {errors.organization && <p className="text-xs text-rose-500 mt-1">{errors.organization}</p>}
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">Fakultas</label>
                      <select
                        value={faculty}
                        onChange={(e) => setFaculty(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition bg-white"
                      >
                        <option value="Fakultas Ilmu Komputer">Fakultas Ilmu Komputer</option>
                        <option value="Fakultas Ilmu Komputer & Desain">Fakultas Ilmu Komputer & Desain</option>
                        <option value="Fakultas Teknik">Fakultas Teknik</option>
                        <option value="Fakultas Ekonomi & Bisnis">Fakultas Ekonomi & Bisnis</option>
                        <option value="Fakultas Seni Rupa & Desain">Fakultas Seni Rupa & Desain</option>
                        <option value="Fakultas Kedokteran">Fakultas Kedokteran</option>
                        <option value="Fakultas MIPA">Fakultas MIPA</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp</label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="08123456789"
                          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Buat Kata Sandi</label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 6 karakter"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                      />
                    </div>
                    {errors.password && <p className="text-xs text-rose-500 mt-1">{errors.password}</p>}
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                  >
                    <span>
                      {isSubmitting ? 'Menyimpan...' : `Aktifkan / Daftar Akun ${selectedRole.toUpperCase()}`}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </form>
              )}
            </>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center">
            <button
              onClick={() => navigateTo('explore')}
              className="text-xs font-semibold text-[#7048E8] hover:underline"
            >
              Lanjutkan jelajah publik tanpa login &rarr;
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
