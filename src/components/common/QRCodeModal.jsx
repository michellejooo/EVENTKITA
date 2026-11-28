import React from 'react';
import { X, Calendar, MapPin, CheckCircle, Clock, Download, Share2 } from 'lucide-react';

export const QRCodeModal = ({ registration, isOpen, onClose }) => {
  if (!isOpen || !registration) return null;

  const codeHash = registration.ticketCode
    .split('')
    .reduce((acc, char) => acc + char.charCodeAt(0), 0);

  const qrModules = Array.from({ length: 9 }).map((_, r) =>
    Array.from({ length: 9 }).map((_, c) => {
      if ((r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3)) {
        return (
          r === 0 ||
          r === 2 ||
          c === 0 ||
          c === 2 ||
          (r === 1 && c === 1) ||
          r === 0 ||
          r === 2 ||
          c === 6 ||
          c === 8 ||
          (r === 1 && c === 7) ||
          r === 6 ||
          r === 8 ||
          c === 0 ||
          c === 2 ||
          (r === 7 && c === 1)
        );
      }
      return (codeHash * (r + 1) * (c + 2)) % 3 !== 0;
    })
  );

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#7048E8]/20 animate-in zoom-in-95 duration-200"
        style={{
          boxShadow: '0px 20px 32px -8px rgba(30, 20, 70, 0.25)',
        }}
      >
        <div className="bg-gradient-to-r from-[#7048E8] to-[#4930A8] p-5 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-1 rounded-full bg-white/20 hover:bg-white/30 text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-white/20 text-white backdrop-blur-xs">
              E-TICKET RESMI
            </span>
            <span className="text-xs text-white/80 font-medium">EVENT.KITA Campus Pass</span>
          </div>
          <h3 className="text-xl font-bold font-display line-clamp-1">{registration.eventTitle}</h3>
          <p className="text-xs text-[#ede4ff] mt-0.5">{registration.eventCategory}</p>
        </div>

        <div className="p-6">
          <div className="flex items-center justify-between mb-5 pb-4 border-b border-dashed border-slate-200">
            <div>
              <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Status Presensi</span>
              <div className="flex items-center gap-1.5 mt-0.5">
                {registration.checkedIn ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full">
                    <CheckCircle className="w-3.5 h-3.5" /> Sudah Hadir
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#7048E8] bg-[#F1EDFF] px-2.5 py-1 rounded-full">
                    <Clock className="w-3.5 h-3.5" /> Siap Digunakan
                  </span>
                )}
              </div>
            </div>
            <div className="text-right">
              <span className="text-[11px] text-slate-500 font-medium uppercase tracking-wider">Kode Tiket</span>
              <div className="text-base font-mono font-bold text-[#7048E8] tracking-widest mt-0.5">
                {registration.ticketCode}
              </div>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center p-5 bg-[#F8F9FF] rounded-2xl border border-[#7048E8]/10 mb-5 relative group">
            <div className="w-48 h-48 bg-white p-3 rounded-xl shadow-xs border border-slate-100 flex items-center justify-center relative">
              <div className="absolute top-1 left-1 w-3 h-3 border-t-2 border-l-2 border-[#7048E8]" />
              <div className="absolute top-1 right-1 w-3 h-3 border-t-2 border-r-2 border-[#7048E8]" />
              <div className="absolute bottom-1 left-1 w-3 h-3 border-b-2 border-l-2 border-[#7048E8]" />
              <div className="absolute bottom-1 right-1 w-3 h-3 border-b-2 border-r-2 border-[#7048E8]" />

              <svg viewBox="0 0 9 9" className="w-40 h-40">
                {qrModules.map((row, rIdx) =>
                  row.map((cell, cIdx) =>
                    cell ? (
                      <rect
                        key={`${rIdx}-${cIdx}`}
                        x={cIdx}
                        y={rIdx}
                        width="1"
                        height="1"
                        fill={
                          (rIdx < 3 && cIdx < 3) || (rIdx < 3 && cIdx > 5) || (rIdx > 5 && cIdx < 3)
                            ? '#4930A8'
                            : '#1e293b'
                        }
                      />
                    ) : null
                  )
                )}
              </svg>
            </div>
            <p className="text-[11px] text-slate-500 font-medium mt-3 text-center">
              Tunjukkan QR Code ini pada scanner Panitia saat tiba di lokasi kegiatan.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-slate-700 bg-slate-50 p-4 rounded-xl border border-slate-100 mb-5">
            <div className="flex justify-between">
              <span className="text-slate-500">Nama Peserta:</span>
              <span className="font-semibold text-slate-900">{registration.userName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">NIM Mahasiswa:</span>
              <span className="font-semibold text-slate-900">{registration.userNim || '-'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Fakultas / Program:</span>
              <span className="font-semibold text-slate-900">{registration.userFaculty || 'Umum'}</span>
            </div>
            <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/60 text-slate-600">
              <Calendar className="w-3.5 h-3.5 text-[#7048E8] shrink-0" />
              <span>{registration.eventDate}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-600">
              <MapPin className="w-3.5 h-3.5 text-[#4169E1] shrink-0" />
              <span className="line-clamp-1">{registration.eventLocation}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition shadow-sm"
            >
              <Download className="w-4 h-4" /> Cetak / Simpan Tiket
            </button>
            <button
              onClick={() => {
                navigator.clipboard?.writeText(window.location.href);
              }}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
              title="Bagikan"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
