import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  Search,
  Calendar,
  MapPin,
  Users,
  Sparkles,
  ArrowRight,
  Grid3X3,
  List as ListIcon,
  Flame,
} from 'lucide-react';

export const ExploreEventsScreen = () => {
  const { events, categories, navigateTo, currentUser } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('date');

  const discoverableEvents = useMemo(() => {
    return events.filter((e) => {
      if (currentUser?.role === 'admin') return true;
      if (currentUser?.role === 'panitia' && e.organizerId === currentUser.id) return true;
      return e.status === 'approved' || e.status === 'completed';
    });
  }, [events, currentUser]);

  const filteredEvents = useMemo(() => {
    return discoverableEvents
      .filter((event) => {
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = event.title.toLowerCase().includes(q);
          const matchDesc = event.description.toLowerCase().includes(q);
          const matchOrg = event.organizerName.toLowerCase().includes(q);
          const matchLoc = event.location.toLowerCase().includes(q);
          const matchCat = event.category.toLowerCase().includes(q);
          if (!matchTitle && !matchDesc && !matchOrg && !matchLoc && !matchCat) return false;
        }

        if (selectedCategory !== 'all') {
          if (event.category.toLowerCase() !== selectedCategory.toLowerCase()) return false;
        }

        if (statusFilter === 'open') {
          if (event.status !== 'approved' || event.registeredCount >= event.quota) return false;
        } else if (statusFilter === 'completed') {
          if (event.status !== 'completed') return false;
        }

        if (dateFilter !== 'all') {
          const eventDate = new Date(event.startDate);
          const now = new Date('2026-11-12T00:00:00Z');
          const diffDays = Math.ceil((eventDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

          if (dateFilter === 'today' && diffDays !== 0) return false;
          if (dateFilter === 'week' && (diffDays < 0 || diffDays > 7)) return false;
          if (dateFilter === 'month' && (diffDays < 0 || diffDays > 30)) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'popular') {
          return b.registeredCount - a.registeredCount;
        }
        if (sortBy === 'quota') {
          return (b.quota - b.registeredCount) - (a.quota - a.registeredCount);
        }
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      });
  }, [discoverableEvents, searchQuery, selectedCategory, statusFilter, dateFilter, sortBy]);

  const featuredEvent = useMemo(() => {
    return discoverableEvents.find((e) => e.featured) || discoverableEvents[0];
  }, [discoverableEvents]);

  return (
    <div className="min-h-screen bg-[#F8F9FF] pb-20">
      <section className="relative overflow-hidden bg-gradient-to-b from-[#F1EDFF] via-[#F8F9FF] to-[#F8F9FF] pt-8 pb-12 px-4 sm:px-6 lg:px-8 border-b border-[#7048E8]/10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#7048E8]/20 text-[#7048E8] text-xs font-bold uppercase tracking-wider shadow-xs mb-3">
              <Sparkles className="w-3.5 h-3.5" /> Portal Event Mahasiswa Terlengkap
            </div>
            <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-900 font-display tracking-tight leading-tight">
              Discover. Join. <span className="text-[#7048E8]">Experience.</span>
            </h1>
            <p className="mt-3 text-sm sm:text-base text-slate-600 max-w-xl mx-auto leading-relaxed">
              Jelajahi konferensi teknologi, festival musik kampus, kompetisi olahraga, dan workshop karir dengan sistem pendaftaran terverifikasi.
            </p>
          </div>

          {featuredEvent && (
            <div className="bg-white rounded-3xl overflow-hidden border border-[#7048E8]/15 shadow-xl transition-all duration-300 hover:shadow-2xl">
              <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
                <div className="lg:col-span-7 relative aspect-video overflow-hidden">
                  <img
                    src={featuredEvent.posterUrl}
                    alt={featuredEvent.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent lg:hidden" />
                  <div className="absolute top-4 left-4 flex gap-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#7048E8] text-white shadow-md">
                      <Flame className="w-3.5 h-3.5" /> Unggulan Kampus
                    </span>
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/90 text-slate-900 backdrop-blur-xs">
                      {featuredEvent.category}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-semibold text-[#7048E8] mb-2">
                      <Calendar className="w-4 h-4" />
                      <span>
                        {new Date(featuredEvent.startDate).toLocaleDateString('id-ID', {
                          weekday: 'long',
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                      <span>•</span>
                      <span>{featuredEvent.startTime} WIB</span>
                    </div>

                    <h2 className="text-xl sm:text-2xl font-bold text-slate-900 font-display line-clamp-2 leading-snug">
                      {featuredEvent.title}
                    </h2>
                    <p className="mt-2 text-xs sm:text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {featuredEvent.tagline || featuredEvent.description}
                    </p>

                    <div className="mt-4 space-y-2 text-xs text-slate-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#4169E1] shrink-0" />
                        <span className="truncate">{featuredEvent.location}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-emerald-600 shrink-0" />
                        <span>
                          {featuredEvent.registeredCount} / {featuredEvent.quota} Mahasiswa Terdaftar
                        </span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-[#7048E8] h-2 rounded-full transition-all duration-500"
                          style={{
                            width: `${Math.min(100, (featuredEvent.registeredCount / featuredEvent.quota) * 100)}%`,
                          }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-500 mt-1">
                        <span>Sisa Kuota: {Math.max(0, featuredEvent.quota - featuredEvent.registeredCount)} tempat</span>
                        <span className="font-bold text-[#7048E8]">
                          {Math.round((featuredEvent.registeredCount / featuredEvent.quota) * 100)}% Terisi
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-slate-400 uppercase tracking-wider block">Biaya Registrasi</span>
                      <span className="text-base font-extrabold text-[#7048E8]">
                        {featuredEvent.price === 0 ? 'GRATIS' : `Rp ${featuredEvent.price.toLocaleString('id-ID')}`}
                      </span>
                    </div>

                    <button
                      onClick={() => navigateTo('detail', featuredEvent.id)}
                      className="px-5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs sm:text-sm font-bold transition flex items-center gap-2 shadow-md shadow-[#7048E8]/20"
                    >
                      <span>Lihat & Daftar</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <div className="bg-white rounded-2xl p-4 sm:p-5 border border-[#7048E8]/10 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama event, pembicara, lokasi, atau himpunan penyelenggara..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-[#7048E8] focus:ring-3 focus:ring-[#7048E8]/15 text-sm transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-3 text-xs text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#7048E8]"
              >
                <option value="all">Semua Tanggal</option>
                <option value="today">Hari Ini</option>
                <option value="week">Minggu Ini</option>
                <option value="month">Bulan Ini</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#7048E8]"
              >
                <option value="all">Semua Status</option>
                <option value="open">Pendaftaran Buka</option>
                <option value="completed">Selesai</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 bg-white focus:outline-none focus:border-[#7048E8]"
              >
                <option value="date">Urutkan: Tanggal Terdekat</option>
                <option value="popular">Urutkan: Terpopuler</option>
                <option value="quota">Urutkan: Kuota Tersedia</option>
              </select>

              <div className="flex items-center rounded-xl border border-slate-200 p-1 bg-slate-50">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === 'grid' ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  aria-label="Tampilan Grid"
                >
                  <Grid3X3 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-lg transition ${
                    viewMode === 'list' ? 'bg-white text-[#7048E8] shadow-xs' : 'text-slate-400 hover:text-slate-600'
                  }`}
                  aria-label="Tampilan List"
                >
                  <ListIcon className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 mt-4 pt-3 border-t border-slate-100 overflow-x-auto pb-1">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
                selectedCategory === 'all'
                  ? 'bg-[#7048E8] text-white shadow-sm shadow-[#7048E8]/30'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Kategori ({discoverableEvents.length})
            </button>

            {categories.map((cat) => {
              const count = discoverableEvents.filter(
                (e) => e.category.toLowerCase() === cat.name.toLowerCase()
              ).length;
              return (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.name)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                    selectedCategory.toLowerCase() === cat.name.toLowerCase()
                      ? 'bg-[#F1EDFF] text-[#7048E8] border border-[#7048E8] font-bold shadow-xs'
                      : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                  }`}
                >
                  <span>{cat.name}</span>
                  <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-black/5">{count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between mb-4 text-xs text-slate-500">
          <div>
            Menampilkan <span className="font-bold text-slate-800">{filteredEvents.length}</span> event kampus
            {selectedCategory !== 'all' && ` kategori "${selectedCategory}"`}
          </div>
          {(selectedCategory !== 'all' || searchQuery || dateFilter !== 'all' || statusFilter !== 'all') && (
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setDateFilter('all');
                setStatusFilter('all');
              }}
              className="text-[#7048E8] font-semibold hover:underline"
            >
              Reset Semua Filter
            </button>
          )}
        </div>

        {filteredEvents.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 shadow-sm max-w-lg mx-auto my-8">
            <div className="w-16 h-16 rounded-2xl bg-[#F1EDFF] text-[#7048E8] flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 font-display">Tidak Ada Event Ditemukan</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              Coba gunakan kata kunci pencarian lain atau pilih kategori yang berbeda.
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setDateFilter('all');
                setStatusFilter('all');
              }}
              className="mt-4 px-4 py-2 rounded-xl bg-[#7048E8] text-white text-xs font-bold hover:bg-[#4930A8] transition"
            >
              Tampilkan Semua Event
            </button>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map((event) => {
              const quotaPercent = Math.min(100, Math.round((event.registeredCount / event.quota) * 100));
              const isFull = event.registeredCount >= event.quota;

              return (
                <div
                  key={event.id}
                  className="bg-white rounded-2xl overflow-hidden border border-[#7048E8]/10 shadow-[0_4px_16px_-2px_rgba(73,48,168,0.04)] hover:shadow-[0_10px_24px_-4px_rgba(73,48,168,0.12)] hover:-translate-y-1 transition duration-200 flex flex-col group"
                >
                  <div className="relative aspect-video overflow-hidden bg-slate-100">
                    <img
                      src={event.posterUrl}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#F1EDFF]/90 text-[#7048E8] backdrop-blur-xs shadow-xs">
                        {event.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      {event.price === 0 ? (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500 text-white shadow-xs">
                          GRATIS
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-slate-900/80 text-white backdrop-blur-xs">
                          Rp {event.price.toLocaleString('id-ID')}
                        </span>
                      )}
                    </div>

                    {isFull && (
                      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-2xs flex items-center justify-center">
                        <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-bold tracking-wider uppercase">
                          Kuota Penuh
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#7048E8] font-semibold mb-2">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>
                          {new Date(event.startDate).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                        <span>•</span>
                        <span>{event.startTime} WIB</span>
                      </div>

                      <h3
                        onClick={() => navigateTo('detail', event.id)}
                        className="font-bold text-base text-slate-900 font-display line-clamp-1 hover:text-[#7048E8] cursor-pointer transition"
                      >
                        {event.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                        {event.tagline || event.description}
                      </p>

                      <div className="flex items-center gap-1.5 text-xs text-slate-600 mt-3">
                        <MapPin className="w-3.5 h-3.5 text-[#4169E1] shrink-0" />
                        <span className="truncate">{event.location}</span>
                      </div>

                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] text-slate-500 mb-1">
                          <span>
                            Terisi: {event.registeredCount}/{event.quota}
                          </span>
                          <span className={`font-semibold ${isFull ? 'text-rose-500' : 'text-slate-700'}`}>
                            {quotaPercent}%
                          </span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-1.5 rounded-full transition-all duration-300 ${
                              isFull ? 'bg-rose-500' : 'bg-[#7048E8]'
                            }`}
                            style={{ width: `${quotaPercent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <img
                          src={event.organizerAvatar}
                          alt={event.organizerName}
                          className="w-6 h-6 rounded-full object-cover shrink-0"
                        />
                        <span className="text-[11px] text-slate-600 font-medium truncate">
                          {event.organizerName}
                        </span>
                      </div>

                      <button
                        onClick={() => navigateTo('detail', event.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center gap-1 shrink-0 shadow-xs"
                      >
                        <span>Detail</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredEvents.map((event) => {
              return (
                <div
                  key={event.id}
                  className="bg-white rounded-2xl p-4 sm:p-5 border border-[#7048E8]/10 shadow-xs hover:shadow-md transition flex flex-col sm:flex-row items-center gap-5"
                >
                  <div className="w-full sm:w-56 aspect-video sm:aspect-square sm:h-36 rounded-xl overflow-hidden relative shrink-0">
                    <img src={event.posterUrl} alt={event.title} className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#F1EDFF] text-[#7048E8]">
                      {event.category}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#7048E8] font-semibold mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>
                        {event.startDate} • {event.startTime} WIB
                      </span>
                    </div>

                    <h3
                      onClick={() => navigateTo('detail', event.id)}
                      className="font-bold text-base text-slate-900 font-display hover:text-[#7048E8] cursor-pointer transition truncate"
                    >
                      {event.title}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                      {event.tagline || event.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#4169E1]" /> {event.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-emerald-600" /> {event.registeredCount}/{event.quota} Peserta
                      </span>
                      <span className="font-bold text-[#7048E8]">
                        {event.price === 0 ? 'Gratis' : `Rp ${event.price.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                  </div>

                  <div className="shrink-0 w-full sm:w-auto">
                    <button
                      onClick={() => navigateTo('detail', event.id)}
                      className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#7048E8] hover:bg-[#4930A8] text-white text-xs font-bold transition flex items-center justify-center gap-2"
                    >
                      <span>Lihat Detail</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};
