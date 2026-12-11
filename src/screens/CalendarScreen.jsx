import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  ArrowRight,
  Ticket,
} from 'lucide-react';

export const CalendarScreen = () => {
  const { events, registrations, currentUser, navigateTo } = useApp();

  const [currentDate, setCurrentDate] = useState(new Date('2026-11-01T00:00:00Z'));
  const [selectedDay, setSelectedDay] = useState(20);
  const [filterMode, setFilterMode] = useState('all');
  const [selectedCategory] = useState('all');

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const monthNames = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  ];

  const daysOfWeek = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

  const firstDayIndex = new Date(year, month, 1).getDay();
  const totalDaysInMonth = new Date(year, month + 1, 0).getDate();

  const myRegisteredEventIds = useMemo(() => {
    if (!currentUser) return new Set();
    return new Set(registrations.filter((r) => r.userId === currentUser.id).map((r) => r.eventId));
  }, [registrations, currentUser]);

  const calendarEvents = useMemo(() => {
    return events.filter((e) => {
      if (filterMode === 'my' && !myRegisteredEventIds.has(e.id)) return false;
      if (selectedCategory !== 'all' && e.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
      return true;
    });
  }, [events, filterMode, selectedCategory, myRegisteredEventIds]);

  const eventsByDay = useMemo(() => {
    const map = {};
    calendarEvents.forEach((event) => {
      const eDate = new Date(event.startDate);
      if (eDate.getFullYear() === year && eDate.getMonth() === month) {
        const dayNum = eDate.getDate();
        if (!map[dayNum]) map[dayNum] = [];
        map[dayNum].push(event);
      }
    });
    return map;
  }, [calendarEvents, year, month]);

  const selectedDayEvents = eventsByDay[selectedDay] || [];

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
    setSelectedDay(1);
  };

  const handleToday = () => {
    setCurrentDate(new Date('2026-11-01T00:00:00Z'));
    setSelectedDay(20);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-24 pt-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 rounded-lg bg-[#F1EDFF] text-[#7048E8]">
                <CalendarIcon className="w-4 h-4" />
              </span>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7048E8]">
                Agenda Kampus Terpadu
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Kalender Kegiatan & Event
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Pantau jadwal seminar, hackathon, festival budaya, dan kegiatan ormawa sepanjang semester.
            </p>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="bg-white p-1 rounded-xl border border-slate-200 flex shadow-2xs">
              <button
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                  filterMode === 'all' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Semua Event
              </button>
              <button
                onClick={() => setFilterMode('my')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                  filterMode === 'my' ? 'bg-[#7048E8] text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Ticket className="w-3.5 h-3.5" />
                <span>Jadwal Saya ({myRegisteredEventIds.size})</span>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-white rounded-3xl p-6 sm:p-8 border border-[#7048E8]/10 shadow-sm">
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-display text-slate-900">
                  {monthNames[month]} {year}
                </h2>
                <button
                  onClick={handleToday}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 ml-2"
                >
                  Hari Ini
                </button>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                  aria-label="Bulan Sebelumnya"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={handleNextMonth}
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
                  aria-label="Bulan Berikutnya"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-bold uppercase tracking-wider text-slate-400">
              {daysOfWeek.map((day, idx) => (
                <div key={idx} className="py-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: firstDayIndex }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-20 sm:h-24 p-1 rounded-2xl bg-slate-50/50" />
              ))}

              {Array.from({ length: totalDaysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dayEvents = eventsByDay[dayNum] || [];
                const isSelected = selectedDay === dayNum;
                const hasEvents = dayEvents.length > 0;

                return (
                  <button
                    key={`day-${dayNum}`}
                    type="button"
                    onClick={() => setSelectedDay(dayNum)}
                    className={`h-20 sm:h-24 p-2 rounded-2xl border text-left transition flex flex-col justify-between relative group ${
                      isSelected
                        ? 'border-[#7048E8] bg-[#F1EDFF] ring-2 ring-[#7048E8]/20 shadow-xs'
                        : hasEvents
                        ? 'border-[#7048E8]/20 bg-white hover:border-[#7048E8]/40 hover:bg-slate-50'
                        : 'border-slate-100 bg-white hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-bold rounded-lg w-6 h-6 flex items-center justify-center ${
                          isSelected
                            ? 'bg-[#7048E8] text-white'
                            : hasEvents
                            ? 'text-[#7048E8] font-extrabold'
                            : 'text-slate-700'
                        }`}
                      >
                        {dayNum}
                      </span>

                      {hasEvents && (
                        <span className="text-[10px] font-bold text-[#7048E8] bg-white px-1.5 py-0.2 rounded-full border border-[#7048E8]/20 shadow-2xs">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1 w-full overflow-hidden">
                      {dayEvents.slice(0, 2).map((ev) => (
                        <div
                          key={ev.id}
                          className="text-[10px] font-medium truncate px-1.5 py-0.5 rounded-md bg-[#7048E8]/10 text-[#7048E8] border border-[#7048E8]/10"
                        >
                          {ev.title}
                        </div>
                      ))}
                      {dayEvents.length > 2 && (
                        <div className="text-[9px] text-slate-400 font-bold pl-1">+{dayEvents.length - 2} lagi</div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Kategori:</span>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7048E8]" /> Teknologi
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#EC4899]" /> Seni & Budaya
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#4169E1]" /> Karir
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" /> Olahraga
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl p-6 border border-[#7048E8]/10 shadow-sm">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 mb-4">
                <div>
                  <span className="text-[11px] uppercase tracking-wider font-bold text-slate-400">Agenda Tanggal</span>
                  <h3 className="text-lg font-bold text-slate-900 font-display">
                    {selectedDay} {monthNames[month]} {year}
                  </h3>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#F1EDFF] text-[#7048E8]">
                  {selectedDayEvents.length} Event
                </span>
              </div>

              {selectedDayEvents.length === 0 ? (
                <div className="text-center py-8">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-2">
                    <CalendarIcon className="w-6 h-6" />
                  </div>
                  <p className="text-xs font-semibold text-slate-600">Tidak ada event pada tanggal ini</p>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Silakan klik tanggal lain yang memiliki penanda event pada kalender.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {selectedDayEvents.map((ev) => {
                    const isRegistered = myRegisteredEventIds.has(ev.id);
                    return (
                      <div
                        key={ev.id}
                        className="p-4 rounded-2xl border border-slate-100 bg-[#F8F9FF] hover:border-[#7048E8]/30 transition group"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-[#7048E8] border border-[#7048E8]/20">
                            {ev.category}
                          </span>
                          {isRegistered && (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-700 flex items-center gap-1">
                              ✓ Terdaftar
                            </span>
                          )}
                        </div>

                        <h4
                          onClick={() => navigateTo('detail', ev.id)}
                          className="font-bold text-sm text-slate-900 line-clamp-2 hover:text-[#7048E8] cursor-pointer transition font-display"
                        >
                          {ev.title}
                        </h4>

                        <div className="mt-3 space-y-1.5 text-xs text-slate-600">
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-[#7048E8]" />
                            <span>
                              {ev.startTime} - {ev.endTime} WIB
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#4169E1]" />
                            <span className="truncate">{ev.location}</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-slate-200/60 flex items-center justify-between">
                          <span className="text-xs font-bold text-[#7048E8]">
                            {ev.price === 0 ? 'Gratis' : `Rp ${ev.price.toLocaleString('id-ID')}`}
                          </span>
                          <button
                            onClick={() => navigateTo('detail', ev.id)}
                            className="text-xs font-bold text-[#7048E8] hover:text-[#4930A8] flex items-center gap-1"
                          >
                            <span>Detail</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
