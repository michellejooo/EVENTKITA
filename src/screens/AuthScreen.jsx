import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  Sparkles,
  GraduationCap,
  UserCheck,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  BookOpen,
  ArrowRight,
  CheckCircle2,
  AtSign,
  Eye,
  EyeOff,
  KeyRound,
  ShieldCheck,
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
  const [loginRole, setLoginRole] = useState(
    preferredAuthRole === 'admin' || preferredAuthRole === 'panitia' ? preferredAuthRole : 'mahasiswa'
  );
  const [registerRole, setRegisterRole] = useState(
    preferredAuthRole === 'panitia' ? 'panitia' : 'mahasiswa'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Login form state (Role choice + Username / Email + Password)
  const [loginIdentifier, setLoginIdentifier] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);

  // Inline first-run activation confirmation when an unclaimed account is entered
  const [activationTarget, setActivationTarget] = useState(null);
  const [activationConfirm, setActivationConfirm] = useState('');

  // Register form state (for new Mahasiswa / Panitia accounts)
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nim, setNim] = useState('');
  const [faculty, setFaculty] = useState('Fakultas Ilmu Komputer');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (
      preferredAuthRole === 'admin' ||
      preferredAuthRole === 'panitia' ||
      preferredAuthRole === 'mahasiswa'
    ) {
      setLoginRole(preferredAuthRole);
    }
    if (preferredAuthRole === 'panitia' || preferredAuthRole === 'mahasiswa') {
      setRegisterRole(preferredAuthRole);
    }
  }, [preferredAuthRole]);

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
    if (!matchedSeed && registerRole === 'mahasiswa' && !nim.trim()) {
      newErrors.nim = 'NIM mahasiswa wajib diisi';
    }
    if (!matchedSeed && registerRole === 'panitia' && !organization.trim()) {
      newErrors.organization = 'Nama organisasi/himpunan wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginIdentifier.trim()) errs.loginIdentifier = 'Masukkan username atau email kampus';
    if (!loginPassword) errs.loginPassword = 'Masukkan kata sandi';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    const res = await login(loginIdentifier.trim(), loginPassword, loginRole);
    setIsSubmitting(false);

    if (res.success && res.user) {
      setActivationTarget(null);
      setActivationConfirm('');
      if (res.user.role === 'admin') navigateTo('admin-dashboard');
      else if (res.user.role === 'panitia') navigateTo('panitia-dashboard');
      else navigateTo('explore');
    } else if (res.needsActivation) {
      if (loginPassword.length < 6) {
        setErrors({ loginPassword: 'Untuk aktivasi awal akun ini, kata sandi minimal 6 karakter.' });
        return;
      }
      setActivationTarget({
        role: res.role,
        username: res.username || loginIdentifier.trim(),
        email: res.email,
      });
      setActivationConfirm('');
    }
  };

  const handleConfirmActivation = async (e) => {
    e.preventDefault();
    if (!activationTarget) return;
    if (activationConfirm !== loginPassword) {
      setErrors({ activationConfirm: 'Konfirmasi kata sandi tidak cocok.' });
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    if (activationTarget.role === 'admin') {
      await claimAdminAccount({
        email: activationTarget.email,
        password: loginPassword,
      });
    } else if (activationTarget.role === 'panitia' && activationTarget.username === 'panitiaevent') {
      await claimPanitiaAccount({
        username: activationTarget.username,
        password: loginPassword,
      });
    } else {
      await registerAccount({
        email: activationTarget.email,
        username: activationTarget.username,
        password: loginPassword,
        role: activationTarget.role === 'panitia' ? 'panitia' : 'mahasiswa',
      });
    }
    setIsSubmitting(false);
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
      role: registerRole,
      nim: registerRole === 'mahasiswa' ? nim.trim() : undefined,
      organization: registerRole === 'panitia' ? organization.trim() : undefined,
      faculty,
      phone: phone.trim(),
    });
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8 bg-[#F8F9FF]">
      <div className="max-w-md w-full">
        {/* Brand Header */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-[#7048E8] to-[#4169E1] text-white shadow-lg shadow-[#7048E8]/25 mb-4">
            <Sparkles className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900 font-display tracking-tight">
            EVENT<span className="text-[#7048E8]">.KITA</span>
          </h2>
          <p className="text-sm text-slate-500 font-medium mt-1">
            Discover. Join. Experience.
          </p>
        </div>

        {/* Card Frame */}
        <div
          className="bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-xl"
          style={{
            boxShadow: '0px 10px 24px -4px rgba(73, 48, 168, 0.08)',
          }}
        >
          {/* Tab Switcher: Masuk vs Daftar */}
          <div className="flex rounded-xl bg-[#F8F9FF] p-1 mb-6 border border-slate-100">
            <button
              type="button"
              onClick={() => {
                setIsRegister(false);
                setActivationTarget(null);
                setErrors({});
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                !isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => {
                setIsRegister(true);
                setActivationTarget(null);
                setErrors({});
              }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Daftar Akun
            </button>
          </div>

          {!isRegister ? (
            <div className="space-y-4">
              {/* Role Selector: Mahasiswa, Panitia, Admin */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">
                  Masuk Sebagai
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole('mahasiswa');
                      setActivationTarget(null);
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      loginRole === 'mahasiswa'
                        ? 'border-[#7048E8] bg-[#F1EDFF] text-[#7048E8] font-bold shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>Mahasiswa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole('panitia');
                      setActivationTarget(null);
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      loginRole === 'panitia'
                        ? 'border-[#4169E1] bg-[#EBF1FF] text-[#4169E1] font-bold shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>Panitia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginRole('admin');
                      setActivationTarget(null);
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      loginRole === 'admin'
                        ? 'border-[#4930A8] bg-[#F1EDFF] text-[#4930A8] font-bold shadow-xs'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 font-medium'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin</span>
                  </button>
                </div>
              </div>

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Username atau Email
                  </label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      value={loginIdentifier}
                      onChange={(e) => {
                        setLoginIdentifier(e.target.value);
                        if (activationTarget) setActivationTarget(null);
                      }}
                      placeholder={
                        loginRole === 'admin'
                          ? 'Username atau email admin'
                          : loginRole === 'panitia'
                          ? 'Username atau email panitia'
                          : 'Username atau email mahasiswa'
                      }
                      autoComplete="username"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                    />
                  </div>
                  {errors.loginIdentifier && (
                    <p className="text-xs text-rose-500 mt-1">{errors.loginIdentifier}</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={loginPassword}
                      onChange={(e) => {
                        setLoginPassword(e.target.value);
                        if (activationTarget) setActivationTarget(null);
                      }}
                      placeholder="••••••••"
                      autoComplete="current-password"
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword((prev) => !prev)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                      aria-label={showLoginPassword ? 'Sembunyikan password' : 'Lihat password'}
                    >
                      {showLoginPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {errors.loginPassword && (
                    <p className="text-xs text-rose-500 mt-1">{errors.loginPassword}</p>
                  )}
                </div>

                {!activationTarget && (
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                  >
                    <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                )}
              </form>

              {/* Inline 1-step confirmation if user enters an unclaimed account */}
              {activationTarget && (
                <form
                  onSubmit={handleConfirmActivation}
                  className="p-4 rounded-2xl bg-[#F1EDFF]/70 border border-[#7048E8]/25 space-y-3"
                >
                  <div className="flex items-start gap-2 text-xs text-[#4930A8]">
                    <KeyRound className="w-4 h-4 shrink-0 mt-0.5" />
                    <p>
                      Akun <strong>{activationTarget.username}</strong> belum diaktifkan. Ulangi password di bawah untuk menyimpan password dan langsung masuk.
                    </p>
                  </div>
                  <div>
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      value={activationConfirm}
                      onChange={(e) => setActivationConfirm(e.target.value)}
                      placeholder="Konfirmasi ulang password"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-[#7048E8]/30 bg-white focus:outline-none focus:border-[#7048E8] text-sm"
                    />
                    {errors.activationConfirm && (
                      <p className="text-xs text-rose-500 mt-1">{errors.activationConfirm}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setActivationTarget(null);
                        setActivationConfirm('');
                      }}
                      className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Batal
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-xs font-bold transition flex items-center justify-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{isSubmitting ? 'Mengaktifkan...' : 'Aktifkan & Masuk'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Role choice only for registering a brand-new account */}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setRegisterRole('mahasiswa');
                    setErrors({});
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs transition ${
                    registerRole === 'mahasiswa'
                      ? 'border-[#7048E8] bg-[#F1EDFF] text-[#7048E8] font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <GraduationCap className="w-4 h-4" /> Mahasiswa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRegisterRole('panitia');
                    setErrors({});
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border text-xs transition ${
                    registerRole === 'panitia'
                      ? 'border-[#4169E1] bg-[#EBF1FF] text-[#4169E1] font-bold'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <UserCheck className="w-4 h-4" /> Panitia
                </button>
              </div>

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
                      placeholder={registerRole === 'panitia' ? 'panitia_ukm' : 'budisantoso'}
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
                    placeholder={registerRole === 'panitia' ? 'panitia@kampus.ac.id' : 'budi@mahasiswa.ac.id'}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                  />
                </div>
                {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
              </div>

              {registerRole === 'mahasiswa' && (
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

              {registerRole === 'panitia' && (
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Buat Password</label>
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
                <span>{isSubmitting ? 'Menyimpan...' : 'Daftar & Masuk'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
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
