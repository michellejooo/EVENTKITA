import React, { useState, useMemo, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import {
  QrCode,
  Search,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Download,
  Camera,
  Sparkles,
  XCircle,
} from 'lucide-react';

export const ParticipantsScreen = () => {
  const {
    events,
    registrations,
    selectedEventId,
    checkInTicket,
    toggleParticipantAttendance,
    showToast,
  } = useApp();

  const [currentEventId, setCurrentEventId] = useState(
    selectedEventId || 'all'
  );

  useEffect(() => {
    if (selectedEventId) {
      setCurrentEventId(selectedEventId);
    }
  }, [selectedEventId]);

  const [activeTab, setActiveTab] = useState('roster');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const [inputCode, setInputCode] = useState('');
  const [scannerResult, setScannerResult] = useState({
    status: null,
    message: '',
  });

  const isAllEvents = currentEventId === 'all';
  const selectedEvent = isAllEvents ? null : events.find((e) => e.id === currentEventId) || events[0];

  const eventRegistrations = useMemo(() => {
    if (isAllEvents) return registrations;
    return registrations.filter((r) => r.eventId === currentEventId);
  }, [registrations, currentEventId, isAllEvents]);

  const totalRegistered = eventRegistrations.length;
  const totalPresent = eventRegistrations.filter((r) => r.checkedIn).length;
  const totalAbsent = totalRegistered - totalPresent;
  const attendanceRate = totalRegistered > 0 ? Math.round((totalPresent / totalRegistered) * 100) : 0;

  const filteredRoster = useMemo(() => {
    return eventRegistrations.filter((r) => {
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = r.userName.toLowerCase().includes(q);
        const matchNim = r.userNim?.toLowerCase().includes(q);
        const matchCode = r.ticketCode.toLowerCase().includes(q);
        const matchEmail = r.userEmail.toLowerCase().includes(q);
        const matchEvent = r.eventTitle?.toLowerCase().includes(q);
        if (!matchName && !matchNim && !matchCode && !matchEmail && !matchEvent) return false;
      }
      if (filterStatus === 'present' && !r.checkedIn) return false;
      if (filterStatus === 'absent' && r.checkedIn) return false;
      return true;
    });
  }, [eventRegistrations, searchQuery, filterStatus]);

  const handleCheckInCode = async (codeToScan) => {
    if (!codeToScan.trim()) return;

    const result = await checkInTicket(codeToScan, isAllEvents ? undefined : currentEventId);
    setScannerResult(result);
    setInputCode('');

    if (result.status === 'valid') {
      showToast(result.message, 'success');
    } else if (result.status === 'used') {
      showToast(result.message, 'info');
    } else {
      showToast(result.message, 'error');
    }
  };

  const handleExportCSV = () => {
    if (eventRegistrations.length === 0) {
      showToast('Tidak ada data peserta untuk diekspor.', 'error');
      return;
    }

    const headers = ['Kode Tiket', 'Event', 'Nama Lengkap', 'NIM', 'Email', 'No. WhatsApp', 'Fakultas', 'Status Presensi', 'Waktu Presensi'];
    const rows = eventRegistrations.map((r) => [
      r.ticketCode,
      `"${r.eventTitle}"`,
      `"${r.userName}"`,
      r.userNim,
      r.userEmail,
      r.userPhone,
      `"${r.userFaculty}"`,
      r.checkedIn ? 'HADIR' : 'BELUM HADIR',
      r.checkedInAt ? `"${new Date(r.checkedInAt).toLocaleString('id-ID')}"` : '-',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `Daftar_Peserta_${(selectedEvent?.title || 'Semua_Event').replace(/[^a-zA-Z0-9]/g, '_')}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Daftar peserta berhasil diekspor ke file CSV!', 'success');
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#EBF1FF] text-[#4169E1]">
                <QrCode className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4169E1]">
                Check-in Gate & Roster Management
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Presensi Peserta & Scanner QR
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pantau mahasiswa yang mendaftar di setiap event, verifikasi tiket QR, dan catat daftar hadir secara real-time.
            </p>
          </div>

          <div className="w-full sm:w-80">
            <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
              Filter Event:
            </label>
            <select
              value={currentEventId}
              onChange={(e) => {
                setCurrentEventId(e.target.value);
                setScannerResult({ status: null, message: '' });
              }}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-800 bg-white focus:outline-none focus:border-[#7048E8] shadow-2xs"
            >
              <option value="all">Semua Event ({registrations.length} Pendaftar)</option>
              {events.map((e) => {
                const count = registrations.filter((r) => r.eventId === e.id).length;
                return (
                  <option key={e.id} value={e.id}>
                    {e.title} ({count} daftar)
                  </option>
                );
              })}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-2xl p-4 border border-[#7048E8]/10 shadow-2xs">
            <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider block">Total Terdaftar</span>
            <div className="text-xl sm:text-2xl font-extrabold text-slate-900 font-display mt-0.5">{totalRegistered}</div>
            <span className="text-[10px] text-slate-400">
              {isAllEvents ? `Lintas ${events.length} event` : `Dari ${selectedEvent?.quota || 0} kuota`}
            </span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-emerald-100 shadow-2xs">
            <span className="text-emerald-600 text-[11px] font-bold uppercase tracking-wider block">Sudah Hadir</span>
            <div className="text-xl sm:text-2xl font-extrabold text-emerald-700 font-display mt-0.5">{totalPresent}</div>
            <span className="text-[10px] text-emerald-600 font-medium">{attendanceRate}% Kehadiran</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-amber-100 shadow-2xs">
            <span className="text-amber-600 text-[11px] font-bold uppercase tracking-wider block">Belum Hadir</span>
            <div className="text-xl sm:text-2xl font-extrabold text-amber-700 font-display mt-0.5">{totalAbsent}</div>
            <span className="text-[10px] text-amber-600 font-medium">Menunggu kedatangan</span>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-[#7048E8]/10 shadow-2xs flex flex-col justify-center">
            <span className="text-slate-400 text-[11px] font-bold uppercase tracking-wider block">Aksi Cepat</span>
            <button
              onClick={handleExportCSV}
              className="mt-1.5 px-3 py-1.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#7048E8]" /> Ekspor CSV
            </button>
          </div>
        </div>

        <div className="flex rounded-2xl bg-white p-1.5 border border-[#7048E8]/10 shadow-xs mb-6 max-w-sm">
          <button
            onClick={() => setActiveTab('scanner')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'scanner' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Kamera Scanner QR</span>
          </button>

          <button
            onClick={() => setActiveTab('roster')}
            className={`flex-1 py-2 text-xs font-bold rounded-xl transition flex items-center justify-center gap-2 ${
              activeTab === 'roster' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Daftar Peserta ({totalRegistered})</span>
          </button>
        </div>

        {activeTab === 'scanner' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-sm flex flex-col items-center">
              <div className="text-center mb-4">
                <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">Gerbang Presensi Masuk</span>
                <h3 className="text-lg font-bold text-slate-900 font-display">Arahkan Tiket QR Peserta</h3>
              </div>

              <div className="relative w-full max-w-sm aspect-square rounded-3xl overflow-hidden bg-slate-950 flex items-center justify-center shadow-xl border border-slate-800">
                <div className="absolute inset-0 opacity-40 bg-[radial-gradient(#7048E8_1px,transparent_1px)] [background-size:16px_16px]" />

                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{ backgroundColor: 'rgba(15, 23, 42, 0.6)' }}
                />

                <div className="relative w-56 h-56 z-10 scanner-box flex items-center justify-center">
                  <div
                    className="absolute -top-1 -left-1 w-8 h-8 rounded-tl-xl border-t-4 border-l-4"
                    style={{ borderColor: '#7048E8' }}
                  />
                  <div
                    className="absolute -top-1 -right-1 w-8 h-8 rounded-tr-xl border-t-4 border-r-4"
                    style={{ borderColor: '#7048E8' }}
                  />
                  <div
                    className="absolute -bottom-1 -left-1 w-8 h-8 rounded-bl-xl border-b-4 border-l-4"
                    style={{ borderColor: '#7048E8' }}
                  />
                  <div
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-br-xl border-b-4 border-r-4"
                    style={{ borderColor: '#7048E8' }}
                  />

                  <div className="w-full h-0.5 bg-gradient-to-r from-transparent via-[#7048E8] to-transparent shadow-[0_0_12px_#7048e8] animate-pulse" />

                  <span className="text-[10px] text-white/70 uppercase tracking-widest absolute bottom-4 font-mono font-bold">
                    Pindai E-Pass QR
                  </span>
                </div>
              </div>

              <div className="w-full max-w-sm mt-5">
                {scannerResult.status === 'valid' && (
                  <div
                    className="p-4 rounded-2xl text-white flex items-start gap-3 shadow-lg animate-in zoom-in-95 duration-200"
                    style={{ backgroundColor: '#10B981' }}
                  >
                    <CheckCircle2 className="w-6 h-6 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm tracking-wide">TIKET VALID!</h4>
                      <p className="text-xs opacity-95 mt-0.5">{scannerResult.message}</p>
                      {scannerResult.registration && (
                        <div className="mt-2 pt-2 border-t border-white/20 text-[11px] font-mono">
                          NIM: {scannerResult.registration.userNim} • {scannerResult.registration.userFaculty}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {scannerResult.status === 'used' && (
                  <div
                    className="p-4 rounded-2xl text-white flex items-start gap-3 shadow-lg animate-in zoom-in-95 duration-200"
                    style={{ backgroundColor: '#F59E0B' }}
                  >
                    <AlertTriangle className="w-6 h-6 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm tracking-wide">TIKET SUDAH DIGUNAKAN!</h4>
                      <p className="text-xs opacity-95 mt-0.5">{scannerResult.message}</p>
                      {scannerResult.registration && (
                        <div className="mt-2 pt-2 border-t border-white/20 text-[11px]">
                          Peserta: {scannerResult.registration.userName} ({scannerResult.registration.ticketCode})
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {scannerResult.status === 'invalid' && (
                  <div
                    className="p-4 rounded-2xl text-white flex items-start gap-3 shadow-lg animate-in zoom-in-95 duration-200"
                    style={{ backgroundColor: '#EF4444' }}
                  >
                    <XCircle className="w-6 h-6 shrink-0" />
                    <div>
                      <h4 className="font-extrabold text-sm tracking-wide">TIKET TIDAK VALID!</h4>
                      <p className="text-xs opacity-95 mt-0.5">{scannerResult.message}</p>
                    </div>
                  </div>
                )}

                {scannerResult.status === null && (
                  <div className="p-3.5 rounded-2xl bg-[#F8F9FF] border border-[#7048E8]/10 text-center text-xs text-slate-500">
                    Kamera aktif siap memverifikasi tiket mahasiswa.
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-3xl p-6 border border-[#7048E8]/10 shadow-sm">
                <h4 className="font-bold text-sm text-slate-900 font-display mb-2">Input Manual Kode Tiket</h4>
                <p className="text-xs text-slate-500 mb-4">
                  Gunakan jika kamera scanner terkendala atau peserta menyebutkan kode tiket.
                </p>

                <div className="space-y-3">
                  <div className="relative">
                    <input
                      type="text"
                      value={inputCode}
                      onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                      placeholder="Contoh: EK-94812"
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm font-mono uppercase tracking-widest focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15"
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          handleCheckInCode(inputCode);
                        }
                      }}
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCheckInCode(inputCode)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-2 shadow-xs"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Proses Presensi Tiket
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-3xl p-6 border border-[#7048E8]/10 shadow-sm">
                <div className="flex items-center gap-2 mb-2">
                  <Sparkles className="w-4 h-4 text-[#7048E8]" />
                  <h4 className="font-bold text-sm text-slate-900 font-display">Simulasi 1-Click Status Scanner</h4>
                </div>
                <p className="text-xs text-slate-500 mb-4">
                  Klik tombol cepat berikut untuk menguji banner status scanner secara instan:
                </p>

                <div className="space-y-2">
                  {eventRegistrations[0] && (
                    <button
                      type="button"
                      onClick={() => handleCheckInCode(eventRegistrations[0].ticketCode)}
                      className="w-full p-2.5 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold text-left transition flex items-center justify-between"
                    >
                      <span>Simulasi Tiket Valid: {eventRegistrations[0].ticketCode}</span>
                      <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border">Tes</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => handleCheckInCode('EK-77219')}
                    className="w-full p-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold text-left transition flex items-center justify-between"
                  >
                    <span>Simulasi Tiket Digunakan: EK-77219</span>
                    <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border">Tes</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCheckInCode('EK-99999-FAKE')}
                    className="w-full p-2.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-800 text-xs font-semibold text-left transition flex items-center justify-between"
                  >
                    <span>Simulasi Tiket Tidak Valid: EK-99999-FAKE</span>
                    <span className="font-mono text-[10px] bg-white px-2 py-0.5 rounded border">Tes</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'roster' && (
          <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, NIM, atau kode tiket..."
                  className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-[#7048E8]"
                />
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto">
                <button
                  onClick={() => setFilterStatus('all')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterStatus === 'all' ? 'bg-[#7048E8] text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Semua ({eventRegistrations.length})
                </button>
                <button
                  onClick={() => setFilterStatus('present')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterStatus === 'present' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Hadir ({totalPresent})
                </button>
                <button
                  onClick={() => setFilterStatus('absent')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                    filterStatus === 'absent' ? 'bg-amber-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  Belum ({totalAbsent})
                </button>
              </div>
            </div>

            {filteredRoster.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500">
                Tidak ada data peserta yang cocok dengan kriteria pencarian.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-600">
                  <thead className="bg-[#F8F9FF] text-slate-500 font-semibold border-b border-slate-100">
                    <tr>
                      <th className="p-4">Kode Tiket</th>
                      <th className="p-4">Nama Peserta</th>
                      <th className="p-4">Event yang Diikuti</th>
                      <th className="p-4">NIM & Jurusan</th>
                      <th className="p-4">Kontak</th>
                      <th className="p-4">Status Presensi</th>
                      <th className="p-4 text-right">Aksi Manual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredRoster.map((reg) => (
                      <tr key={reg.id} className="hover:bg-slate-50 transition">
                        <td className="p-4 font-mono font-bold text-[#7048E8] whitespace-nowrap">{reg.ticketCode}</td>
                        <td className="p-4 font-semibold text-slate-900 whitespace-nowrap">{reg.userName}</td>
                        <td className="p-4 min-w-[200px]">
                          <div className="font-semibold text-slate-800 line-clamp-1">{reg.eventTitle}</div>
                          <div className="text-[11px] text-slate-400">{reg.eventDate}</div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <div>{reg.userNim || '-'}</div>
                          <div className="text-[11px] text-slate-400">{reg.userFaculty}</div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          <div>{reg.userEmail}</div>
                          <div className="text-[11px] text-slate-400">{reg.userPhone}</div>
                        </td>
                        <td className="p-4 whitespace-nowrap">
                          {reg.checkedIn ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                              <CheckCircle2 className="w-3 h-3" /> Hadir
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-700 bg-amber-100 px-2.5 py-1 rounded-full">
                              <Clock className="w-3 h-3" /> Belum Hadir
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          <button
                            onClick={() => toggleParticipantAttendance(reg.id)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                              reg.checkedIn
                                ? 'border border-slate-200 text-slate-600 hover:bg-slate-100'
                                : 'bg-[#7048E8] text-white hover:bg-[#4930A8]'
                            }`}
                          >
                            {reg.checkedIn ? 'Batalkan Hadir' : 'Tandai Hadir'}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
