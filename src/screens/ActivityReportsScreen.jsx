import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  FileText,
  Plus,
  CheckCircle2,
  Clock,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Eye,
} from 'lucide-react';

export const ActivityReportsScreen = () => {
  const { reports, events, currentUser, saveReportItem, updateReportStatus, showToast } = useApp();

  const [selectedReport, setSelectedReport] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [adminFeedback, setAdminFeedback] = useState('');

  const [selectedEventId, setSelectedEventId] = useState(events[0]?.id || '');
  const [plannedBudget, setPlannedBudget] = useState(10000000);
  const [realizedBudget, setRealizedBudget] = useState(9500000);
  const [targetParticipants, setTargetParticipants] = useState(150);
  const [actualAttendance, setActualAttendance] = useState(145);
  const [summary, setSummary] = useState('');
  const [achievements, setAchievements] = useState('');
  const [obstacles, setObstacles] = useState('');
  const [recommendations] = useState('');

  const isAdmin = currentUser?.role === 'admin';
  const isPanitia = currentUser?.role === 'panitia';

  const handleCreateReport = (e) => {
    e.preventDefault();
    const parentEvent = events.find((ev) => ev.id === selectedEventId);

    const newReport = {
      id: `lpj-${Date.now()}`,
      eventId: selectedEventId,
      eventTitle: parentEvent?.title || 'Kegiatan Mahasiswa',
      organizerName: currentUser?.organization || currentUser?.name || 'Panitia Pelaksana',
      organizerId: currentUser ? currentUser.id : 'user-panitia-1',
      submissionDate: new Date().toISOString().split('T')[0],
      status: 'submitted',
      totalBudgetPlanned: Number(plannedBudget),
      totalBudgetRealized: Number(realizedBudget),
      targetParticipants: Number(targetParticipants),
      actualAttendance: Number(actualAttendance),
      executiveSummary: summary,
      outcomesAndAchievements: achievements,
      obstaclesAndSolutions: obstacles,
      recommendations,
      budgetBreakdown: [
        { item: 'Operasional & Konsumsi Peserta', cost: Math.round(Number(realizedBudget) * 0.5) },
        { item: 'Honorarium Narasumber / Pembicara', cost: Math.round(Number(realizedBudget) * 0.3) },
        { item: 'Perlengkapan, Sertifikat, & Publikasi', cost: Math.round(Number(realizedBudget) * 0.2) },
      ],
    };

    saveReportItem(newReport);
    setIsCreateModalOpen(false);
    showToast('Laporan Kegiatan (LPJ) berhasil diajukan ke Biro Kemahasiswaan!', 'success');
  };

  const handleAdminDecision = (reportId, status) => {
    updateReportStatus(reportId, status, adminFeedback);
    setSelectedReport(null);
    setAdminFeedback('');
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5" /> Disetujui
          </span>
        );
      case 'submitted':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
            <Clock className="w-3.5 h-3.5" /> Menunggu Review
          </span>
        );
      case 'revision_requested':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800">
            <AlertTriangle className="w-3.5 h-3.5" /> Perlu Revisi
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
            Draft
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#EBF1FF] text-[#4169E1]">
                <FileText className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#4169E1]">
                Akuntabilitas & LPJ Kampus
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Laporan Pertanggungjawaban Kegiatan (LPJ)
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Kelola pertanggungjawaban anggaran kegiatan, capaian target peserta, serta evaluasi kemahasiswaan.
            </p>
          </div>

          {(isPanitia || isAdmin) && (
            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center gap-2 shadow-md shadow-[#7048E8]/20 shrink-0 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" /> + Buat Laporan LPJ Baru
            </button>
          )}
        </div>

        <div className="bg-white rounded-3xl border border-[#7048E8]/10 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-bold text-base text-slate-900 font-display">Daftar Pengajuan LPJ ({reports.length})</h3>
            <span className="text-xs text-slate-400">Standar Audit Kemahasiswaan</span>
          </div>

          <div className="divide-y divide-slate-100">
            {reports.map((report) => (
              <div
                key={report.id}
                className="p-5 sm:p-6 hover:bg-[#F8F9FF]/60 transition flex flex-col md:flex-row items-start md:items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    {getStatusBadge(report.status)}
                    <span className="text-xs text-slate-400">Diajukan: {report.submissionDate}</span>
                  </div>

                  <h4 className="font-bold text-base text-slate-900 font-display">{report.eventTitle}</h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Penyelenggara: <strong>{report.organizerName}</strong>
                  </p>

                  <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                      Realisasi: Rp {report.totalBudgetRealized.toLocaleString('id-ID')} / Rp{' '}
                      {report.totalBudgetPlanned.toLocaleString('id-ID')}
                    </span>
                    <span className="flex items-center gap-1">
                      <TrendingUp className="w-3.5 h-3.5 text-[#4169E1]" />
                      Kehadiran: {report.actualAttendance} / {report.targetParticipants} Peserta (
                      {Math.round((report.actualAttendance / report.targetParticipants) * 100)}%)
                    </span>
                  </div>

                  {report.adminFeedback && (
                    <div className="mt-2.5 p-2.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                      <strong>Catatan Review:</strong> {report.adminFeedback}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setSelectedReport(report)}
                    className="px-4 py-2 rounded-xl bg-[#F1EDFF] hover:bg-[#E4DCFF] text-[#7048E8] text-xs font-bold transition flex items-center gap-1.5"
                  >
                    <Eye className="w-4 h-4" /> Periksa Rincian LPJ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <span className="text-[11px] font-bold text-[#7048E8] uppercase tracking-wider block">
                  Detail Laporan Pertanggungjawaban (LPJ)
                </span>
                <h3 className="text-xl font-bold text-slate-900 font-display mt-0.5">{selectedReport.eventTitle}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Penyelenggara: {selectedReport.organizerName} • Tanggal Pengajuan: {selectedReport.submissionDate}
                </p>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-5 text-xs text-slate-700">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                    Realisasi Anggaran
                  </span>
                  <div className="text-lg font-extrabold text-slate-900 mt-1 font-display">
                    Rp {selectedReport.totalBudgetRealized.toLocaleString('id-ID')}
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Dari rencana: Rp {selectedReport.totalBudgetPlanned.toLocaleString('id-ID')}
                  </span>
                </div>

                <div className="p-4 rounded-2xl bg-[#F8F9FF] border border-slate-100">
                  <span className="text-[11px] text-slate-400 font-bold uppercase tracking-wider block">
                    Presensi Mahasiswa
                  </span>
                  <div className="text-lg font-extrabold text-slate-900 mt-1 font-display">
                    {selectedReport.actualAttendance} Peserta
                  </div>
                  <span className="text-[11px] text-slate-500">
                    Target awal: {selectedReport.targetParticipants} peserta
                  </span>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  Ringkasan Eksekutif
                </h4>
                <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 leading-relaxed">
                  {selectedReport.executiveSummary}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-1">
                  Capaian & Output Kegiatan
                </h4>
                <p className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 leading-relaxed">
                  {selectedReport.outcomesAndAchievements}
                </p>
              </div>

              <div>
                <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                  Rincian Pos Anggaran Terpakai
                </h4>
                <div className="rounded-xl border border-slate-100 overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-[#F8F9FF] text-slate-500">
                      <tr>
                        <th className="p-2.5">Pos Pembiayaan</th>
                        <th className="p-2.5 text-right">Biaya (Rp)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedReport.budgetBreakdown.map((b, idx) => (
                        <tr key={idx}>
                          <td className="p-2.5">{b.item}</td>
                          <td className="p-2.5 text-right font-mono font-semibold">
                            Rp {b.cost.toLocaleString('id-ID')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {isAdmin && (
                <div className="mt-6 pt-4 border-t border-slate-200">
                  <h4 className="font-bold text-slate-900 uppercase tracking-wider text-[11px] mb-2">
                    Review & Keputusan Biro Kemahasiswaan
                  </h4>
                  <textarea
                    rows={2}
                    value={adminFeedback}
                    onChange={(e) => setAdminFeedback(e.target.value)}
                    placeholder="Tuliskan catatan verifikasi, rekomendasi revisi, atau apresiasi..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 mb-3"
                  />
                  <div className="flex justify-end gap-3">
                    <button
                      onClick={() => handleAdminDecision(selectedReport.id, 'revision_requested')}
                      className="px-4 py-2 rounded-xl bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold transition"
                    >
                      Minta Revisi
                    </button>
                    <button
                      onClick={() => handleAdminDecision(selectedReport.id, 'approved')}
                      className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Sahkan & Setujui LPJ
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
              <h3 className="text-lg font-bold text-slate-900 font-display">Ajukan Laporan Kegiatan (LPJ)</h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateReport} className="space-y-3.5 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Pilih Event Selesai</label>
                <select
                  value={selectedEventId}
                  onChange={(e) => setSelectedEventId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white"
                >
                  {events.map((e) => (
                    <option key={e.id} value={e.id}>
                      {e.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Anggaran Direncanakan (Rp)</label>
                  <input
                    type="number"
                    value={plannedBudget}
                    onChange={(e) => setPlannedBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Anggaran Terealisasi (Rp)</label>
                  <input
                    type="number"
                    value={realizedBudget}
                    onChange={(e) => setRealizedBudget(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Target Peserta</label>
                  <input
                    type="number"
                    value={targetParticipants}
                    onChange={(e) => setTargetParticipants(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Kehadiran Aktual</label>
                  <input
                    type="number"
                    value={actualAttendance}
                    onChange={(e) => setActualAttendance(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Ringkasan Eksekutif Kegiatan</label>
                <textarea
                  rows={2}
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  placeholder="Kegiatan terlaksana sesuai sasaran dengan partisipasi tinggi..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Capaian & Hasil Positif</label>
                <textarea
                  rows={2}
                  value={achievements}
                  onChange={(e) => setAchievements(e.target.value)}
                  placeholder="Output konkret, sertifikat tersalurkan, respon positif peserta..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Kendala & Solusi</label>
                <textarea
                  rows={2}
                  value={obstacles}
                  onChange={(e) => setObstacles(e.target.value)}
                  placeholder="Hambatan yang ditemui dan langkah mitigasi..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white font-bold"
                >
                  Ajukan LPJ ke Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
