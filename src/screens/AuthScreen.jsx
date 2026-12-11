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
  AtSign,
  Eye,
  EyeOff,
  ShieldCheck,
} from 'lucide-react';

export const AuthScreen = () => {
  const {
    login,
    registerAccount,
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

  // Register form state (for Mahasiswa / Panitia / Admin accounts)
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nim, setNim] = useState('');
  const [faculty, setFaculty] = useState('Fakultas Ilmu Komputer');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [adminAuthCode, setAdminAuthCode] = useState('');

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (
      preferredAuthRole === 'admin' ||
      preferredAuthRole === 'panitia' ||
      preferredAuthRole === 'mahasiswa'
    ) {
      setLoginRole(preferredAuthRole);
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
        p.role === registerRole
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
    if (registerRole === 'admin' && authStatus.adminClaimed && !adminAuthCode.trim()) {
      newErrors.adminAuthCode = 'Masukkan password/kode otorisasi Admin aktif';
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
      if (res.user.role === 'admin') navigateTo('admin-dashboard');
      else if (res.user.role === 'panitia') navigateTo('panitia-dashboard');
      else navigateTo('explore');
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
      role: registerRole,
      nim: registerRole === 'mahasiswa' ? nim.trim() : undefined,
      organization: registerRole === 'panitia' ? organization.trim() : registerRole === 'admin' ? organization.trim() || 'Biro Kemahasiswaan & Alumni (BIMA)' : undefined,
      faculty,
      phone: phone.trim(),
      adminAuthCode: registerRole === 'admin' ? adminAuthCode : undefined,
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
                      onChange={(e) => setLoginIdentifier(e.target.value)}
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
                      onChange={(e) => setLoginPassword(e.target.value)}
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

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] disabled:opacity-60 text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
                >
                  <span>{isSubmitting ? 'Memverifikasi...' : 'Masuk'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </div>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Role choice for account registration */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Daftar Sebagai</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterRole('mahasiswa');
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      registerRole === 'mahasiswa'
                        ? 'border-[#7048E8] bg-[#F1EDFF] text-[#7048E8] font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <GraduationCap className="w-4 h-4 shrink-0" />
                    <span>Mahasiswa</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterRole('panitia');
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      registerRole === 'panitia'
                        ? 'border-[#4169E1] bg-[#EBF1FF] text-[#4169E1] font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="w-4 h-4 shrink-0" />
                    <span>Panitia</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRegisterRole('admin');
                      setErrors({});
                    }}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs transition ${
                      registerRole === 'admin'
                        ? 'border-[#4930A8] bg-[#F1EDFF] text-[#4930A8] font-bold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin</span>
                  </button>
                </div>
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
                      placeholder={
                        registerRole === 'admin'
                          ? 'admin_bima'
                          : registerRole === 'panitia'
                          ? 'panitia_ukm'
                          : 'budisantoso'
                      }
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
                    placeholder={
                      registerRole === 'admin'
                        ? 'admin.baru@kampus.ac.id'
                        : registerRole === 'panitia'
                        ? 'panitia@kampus.ac.id'
                        : 'budi@mahasiswa.ac.id'
                    }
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

              {registerRole === 'admin' && authStatus.adminClaimed && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Kode Otorisasi Admin (Password Admin Aktif)
                  </label>
                  <div className="relative">
                    <ShieldCheck className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="password"
                      value={adminAuthCode}
                      onChange={(e) => setAdminAuthCode(e.target.value)}
                      placeholder="Masukkan password admin aktif"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#4930A8] focus:ring-3 focus:ring-[#4930A8]/15 text-sm transition"
                    />
                  </div>
                  {errors.adminAuthCode && <p className="text-xs text-rose-500 mt-1">{errors.adminAuthCode}</p>}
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
