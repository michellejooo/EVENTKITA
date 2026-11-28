import React, { useState } from 'react';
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
  KeyRound,
} from 'lucide-react';
import { SEED_USERS } from '../services/storage';

export const AuthScreen = () => {
  const { login, registerAccount, navigateTo } = useApp();
  const [isRegister, setIsRegister] = useState(false);
  const [selectedRole, setSelectedRole] = useState('mahasiswa');

  // Login form state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [nim, setNim] = useState('');
  const [faculty, setFaculty] = useState('Fakultas Ilmu Komputer');
  const [organization, setOrganization] = useState('');
  const [phone, setPhone] = useState('');
  const [errors, setErrors] = useState({});

  const validateRegister = () => {
    const newErrors = {};
    if (!name.trim()) newErrors.name = 'Nama lengkap wajib diisi';
    if (!email.trim()) newErrors.email = 'Email kampus wajib diisi';
    else if (!email.includes('@')) newErrors.email = 'Format email tidak valid';
    if (!password || password.length < 6) newErrors.password = 'Kata sandi minimal 6 karakter';
    if (selectedRole === 'mahasiswa' && !nim.trim()) newErrors.nim = 'NIM mahasiswa wajib diisi';
    if (selectedRole === 'panitia' && !organization.trim()) newErrors.organization = 'Nama organisasi/himpunan wajib diisi';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!loginEmail.trim()) errs.loginEmail = 'Silakan masukkan email/username';
    if (!loginPassword.trim()) errs.loginPassword = 'Silakan masukkan kata sandi';
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const success = login(loginEmail, loginPassword, selectedRole);
    if (success) {
      if (selectedRole === 'admin') navigateTo('admin-dashboard');
      else if (selectedRole === 'panitia') navigateTo('panitia-dashboard');
      else navigateTo('explore');
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!validateRegister()) return;

    registerAccount({
      name,
      email,
      password,
      role: selectedRole,
      nim: selectedRole === 'mahasiswa' ? nim : undefined,
      organization: selectedRole === 'panitia' ? organization : undefined,
      faculty,
      phone,
      avatar:
        selectedRole === 'mahasiswa'
          ? 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
          : selectedRole === 'panitia'
          ? 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=300&q=80'
          : 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=300&q=80',
    });
  };

  const handleQuickDemoLogin = (demoUser) => {
    setSelectedRole(demoUser.role);
    setLoginEmail(demoUser.email);
    setLoginPassword(demoUser.password);
    const ok = login(demoUser.email, demoUser.password, demoUser.role);
    if (ok) {
      if (demoUser.role === 'admin') navigateTo('admin-dashboard');
      else if (demoUser.role === 'panitia') navigateTo('panitia-dashboard');
      else navigateTo('explore');
    }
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
          {/* Credentials per Role Box */}
          <div className="mb-6 p-4 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/15">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5" /> Akun Demo per Role (Klik untuk Login)
              </span>
              <span className="text-[11px] text-slate-500">Username & Password</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {SEED_USERS.map((demoUser) => {
                const isMhs = demoUser.role === 'mahasiswa';
                const isPan = demoUser.role === 'panitia';
                return (
                  <button
                    key={demoUser.id}
                    type="button"
                    onClick={() => handleQuickDemoLogin(demoUser)}
                    className={`p-2.5 rounded-xl bg-white border transition text-left ${
                      isMhs
                        ? 'border-[#7048E8]/20 hover:border-[#7048E8] hover:bg-[#F1EDFF]'
                        : isPan
                        ? 'border-[#4169E1]/20 hover:border-[#4169E1] hover:bg-[#EBF1FF]'
                        : 'border-[#4930A8]/30 hover:border-[#4930A8] hover:bg-[#EDE9FE]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      {isMhs ? (
                        <GraduationCap className="w-4 h-4 text-[#7048E8]" />
                      ) : isPan ? (
                        <UserCheck className="w-4 h-4 text-[#4169E1]" />
                      ) : (
                        <ShieldCheck className="w-4 h-4 text-[#4930A8]" />
                      )}
                      <span className="text-xs font-bold text-slate-900 capitalize">{demoUser.role}</span>
                    </div>
                    <div className="text-[10px] font-mono text-slate-600 mt-1 truncate">{demoUser.email}</div>
                    <div className="text-[10px] font-mono text-slate-400 truncate">pw: {demoUser.password}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tab Switcher */}
          <div className="flex rounded-xl bg-[#F8F9FF] p-1 mb-6 border border-slate-100">
            <button
              type="button"
              onClick={() => setIsRegister(false)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                !isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Masuk Akun
            </button>
            <button
              type="button"
              onClick={() => setIsRegister(true)}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition ${
                isRegister ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              Daftar Baru
            </button>
          </div>

          {/* Role Choice Buttons */}
          <div className="mb-6">
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Pilih Peran Anda
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSelectedRole('mahasiswa')}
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
                onClick={() => setSelectedRole('panitia')}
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
                onClick={() => setSelectedRole('admin')}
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

          {/* Form Content */}
          {!isRegister ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Username / Email Kampus</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="budi@mahasiswa.ac.id"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                  />
                </div>
                {errors.loginEmail && <p className="text-xs text-rose-500 mt-1">{errors.loginEmail}</p>}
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
                {errors.loginPassword && <p className="text-xs text-rose-500 mt-1">{errors.loginPassword}</p>}
              </div>

              <button
                type="submit"
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
              >
                <span>Masuk Sekarang</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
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
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Resmi</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="budi@kampus.ac.id"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
                  />
                </div>
                {errors.email && <p className="text-xs text-rose-500 mt-1">{errors.email}</p>}
              </div>

              {selectedRole === 'mahasiswa' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Nomor Induk Mahasiswa (NIM)</label>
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
                className="w-full mt-2 py-3 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-sm font-bold transition flex items-center justify-center gap-2 shadow-md shadow-[#7048E8]/20"
              >
                <span>Daftar Akun {selectedRole.toUpperCase()}</span>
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
