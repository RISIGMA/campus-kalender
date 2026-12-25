import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  CalendarDays,
  LayoutGrid,
  MapPin,
  Users,
  Search,
  Building2,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../services/api';

function formatEventDate(dateStr) {
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatEventTime(dateStr) {
  return new Date(dateStr).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function HomePage() {
  const navigate = useNavigate();
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('calendar'); // 'calendar' | 'grid'
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async (overrideSearch) => {
    setLoading(true);
    setError('');
    try {
      const q = overrideSearch !== undefined ? overrideSearch : search;
      const params = new URLSearchParams();
      if (selectedCategory) params.set('categoryId', selectedCategory);
      if (q.trim()) params.set('search', q.trim());

      const [catRes, evRes] = await Promise.all([
        apiRequest('/public/categories'),
        apiRequest(`/public/events?${params.toString()}`),
      ]);
      setCategories(catRes.categories || []);
      setEvents(evRes.events || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat jadwal kegiatan kampus.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedCategory]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleResetFilters = () => {
    setSearch('');
    setSelectedCategory('');
    fetchData('');
  };

  const calendarEvents = events.map((ev) => ({
    id: String(ev.id),
    title: ev.title,
    start: ev.startAt,
    end: ev.endAt,
    backgroundColor: ev.status === 'finished' ? '#57534e' : '#6b0f1a',
    borderColor: ev.status === 'finished' ? '#44403c' : '#b8860b',
  }));

  const leadEvent = events[0] || null;
  const remainingEvents = events.slice(1);

  return (
    <div className="pb-16">
      {/* Playbill Opening Section */}
      <section className="bg-white border-b border-ivory-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Playbill Typography & Spine */}
            <div className="lg:col-span-7 flex flex-col md:flex-row gap-4 md:gap-6 items-start">
              <p className="playbill-spine text-xs font-bold uppercase tracking-[0.18em] text-maroon-700 shrink-0">
                Agenda Resmi Kampus
              </p>

              <div className="space-y-5 min-w-0">
                <h1 className="font-display text-4xl sm:text-6xl lg:text-[4.25rem] text-ink leading-[0.98] tracking-tight uppercase">
                  Kalender Kegiatan <span className="text-maroon-700">Mahasiswa</span>
                </h1>

                <p className="text-stone-700 text-base leading-relaxed max-w-xl">
                  Jelajahi seminar, workshop, kompetisi, dan agenda resmi UKM/BEM. Daftar langsung tanpa akun dan terima QR Tiket seketika.
                </p>

                <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href="#agenda-section"
                    className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] font-bold text-sm hover:bg-[#dfc16b] transition-colors"
                  >
                    Lihat Jadwal
                  </a>
                  <Link
                    to="/tickets/lookup"
                    className="inline-flex items-center justify-center min-h-[44px] px-5 py-2.5 rounded-md bg-ivory-100 text-ink border border-ivory-300 font-semibold text-sm hover:bg-ivory-200 transition-colors"
                  >
                    Cek Tiket &amp; Sertifikat
                  </Link>
                </div>
              </div>
            </div>

            {/* Framed Campus Photograph */}
            <div className="lg:col-span-5">
              <div className="border border-ivory-200 bg-ivory-100 overflow-hidden rounded-lg">
                <img
                  src="/images/hero-campus.jpg"
                  alt="Gedung Auditorium Kampus"
                  width="1344"
                  height="756"
                  fetchpriority="high"
                  className="w-full aspect-[16/10] object-cover block"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* Filter & View Switcher Bar */}
        <section
          aria-label="Filter dan tampilan agenda"
          className="bg-white border border-ivory-200 rounded-lg p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-col lg:flex-row gap-3 lg:items-end lg:justify-between">
            <form onSubmit={handleSearchSubmit} className="flex flex-1 flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <label htmlFor="event-search" className="sr-only">
                  Cari kegiatan
                </label>
                <Search
                  className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="event-search"
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari judul seminar, workshop, atau lokasi..."
                  className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white transition-colors"
                />
              </div>

              <div>
                <label htmlFor="event-category" className="sr-only">
                  Filter kategori
                </label>
                <select
                  id="event-category"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="w-full sm:w-auto min-h-[44px] px-3.5 py-2 text-sm border border-ivory-200 rounded-md bg-ivory-50 text-ink font-medium focus:outline-none focus:border-maroon-700"
                >
                  <option value="">Semua Kategori</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="min-h-[44px] px-5 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b] transition-colors"
              >
                Cari Event
              </button>
            </form>

            <div
              role="group"
              aria-label="Pilih mode tampilan"
              className="grid grid-cols-2 sm:inline-flex w-full sm:w-auto bg-ivory-100 p-1 rounded-md border border-ivory-200 lg:self-auto"
            >
              <button
                type="button"
                onClick={() => setViewMode('calendar')}
                aria-pressed={viewMode === 'calendar'}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3.5 rounded text-sm font-bold transition-colors ${
                  viewMode === 'calendar'
                    ? 'bg-[#f5ecd0] text-[#3a050c] border border-[#6b0f1a]'
                    : 'text-[#18191c] hover:bg-white'
                }`}
              >
                <CalendarDays className="w-4 h-4" aria-hidden="true" />
                Kalender
              </button>
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[38px] px-3.5 rounded text-sm font-bold transition-colors ${
                  viewMode === 'grid'
                    ? 'bg-[#f5ecd0] text-[#3a050c] border border-[#6b0f1a]'
                    : 'text-[#18191c] hover:bg-white'
                }`}
              >
                <LayoutGrid className="w-4 h-4" aria-hidden="true" />
                Daftar
              </button>
            </div>
          </div>

          {categories.length > 0 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory('')}
                className={`min-h-[36px] px-3.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap border transition-colors ${
                  selectedCategory === ''
                    ? 'bg-gold-400 text-maroon-950 border-gold-500'
                    : 'bg-ivory-50 text-stone-700 border-ivory-200 hover:bg-ivory-100'
                }`}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(String(cat.id))}
                  className={`min-h-[36px] px-3.5 py-1 rounded-md text-xs font-semibold whitespace-nowrap border transition-colors ${
                    String(selectedCategory) === String(cat.id)
                      ? 'bg-gold-400 text-maroon-950 border-gold-500'
                      : 'bg-ivory-50 text-stone-700 border-ivory-200 hover:bg-ivory-100'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Loading / Error / Calendar */}
        {loading ? (
          <div className="bg-white rounded-lg border border-ivory-200 p-12 text-center text-stone-700 text-sm">
            Memuat kalender dan daftar kegiatan kampus...
          </div>
        ) : error ? (
          <div className="bg-white rounded-lg border border-maroon-200 p-8 text-center space-y-4">
            <AlertCircle className="w-8 h-8 text-maroon-700 mx-auto" aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-bold text-maroon-950">Gagal Memuat Kegiatan</p>
              <p className="text-sm text-stone-700">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => fetchData()}
              className="min-h-[44px] px-5 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b]"
            >
              Coba Lagi
            </button>
          </div>
        ) : viewMode === 'calendar' ? (
          <section
            aria-label="Kalender bulanan kegiatan"
            className="bg-white rounded-lg border border-ivory-200 p-4 sm:p-6"
          >
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek',
              }}
              locale="id"
              events={calendarEvents}
              eventClick={(info) => navigate(`/events/${info.event.id}`)}
              height="auto"
            />
          </section>
        ) : null}

        {/* Agenda Section */}
        {!loading && !error && (
          <section id="agenda-section" className="space-y-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-ink pb-3">
              <h2 className="font-display text-2xl sm:text-3xl text-ink uppercase tracking-tight">
                Agenda Kegiatan ({events.length})
              </h2>
              <span className="text-xs font-semibold text-stone-600">
                Pendaftaran terbuka tanpa login
              </span>
            </div>

            {events.length === 0 ? (
              <div className="bg-white rounded-lg border border-ivory-200 p-10 text-center space-y-4">
                <img
                  src="/images/empty-state.jpg"
                  alt="Ilustrasi jadwal kosong"
                  width="160"
                  height="160"
                  className="w-40 h-40 object-contain mx-auto"
                />
                <div className="space-y-1">
                  <p className="font-bold text-maroon-950">Tidak ada kegiatan yang cocok</p>
                  <p className="text-sm text-stone-700">
                    Tidak ada agenda untuk kata kunci atau kategori yang dipilih saat ini.
                  </p>
                </div>
                {(search || selectedCategory) && (
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="min-h-[44px] px-5 py-2 bg-ivory-100 border border-ivory-300 text-ink text-sm font-semibold rounded-md hover:bg-ivory-200"
                  >
                    Tampilkan Semua Kegiatan
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-8">
                {/* Featured Lead Event (Asymmetric Broadside Row) */}
                {leadEvent && (
                  <article className="bg-white border border-ivory-200 rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12">
                    <div className="lg:col-span-5 bg-maroon-950">
                      <img
                        src={leadEvent.posterUrl || '/images/event-placeholder.jpg'}
                        alt={leadEvent.title}
                        width="1152"
                        height="864"
                        className="w-full h-full min-h-[220px] max-h-[340px] object-cover block"
                      />
                    </div>
                    <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="px-2.5 py-1 text-xs font-bold bg-maroon-50 text-maroon-800 border border-maroon-200 rounded">
                            {leadEvent.category?.name}
                          </span>
                          <span className="text-xs font-mono font-bold text-maroon-800">
                            Sisa {leadEvent.remainingQuota} / {leadEvent.quota} kursi
                          </span>
                        </div>

                        <h3 className="font-display text-2xl sm:text-3xl text-ink leading-tight">
                          {leadEvent.title}
                        </h3>

                        <p className="text-sm text-stone-700 line-clamp-2">
                          {leadEvent.description}
                        </p>

                        <dl className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs text-stone-700 border-t border-ivory-200">
                          <div>
                            <dt className="font-semibold text-stone-500">Penyelenggara</dt>
                            <dd className="font-semibold text-ink mt-0.5">
                              {leadEvent.organization?.name}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-stone-500">Waktu</dt>
                            <dd className="font-semibold text-ink mt-0.5">
                              {formatEventDate(leadEvent.startAt)}, {formatEventTime(leadEvent.startAt)}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-stone-500">Lokasi</dt>
                            <dd className="font-semibold text-ink mt-0.5">{leadEvent.location}</dd>
                          </div>
                        </dl>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-ivory-200">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                          <Users className="w-4 h-4 text-maroon-700" aria-hidden="true" />
                          {leadEvent.registeredCount} peserta terdaftar
                        </span>
                        <Link
                          to={`/events/${leadEvent.id}`}
                          className="inline-flex items-center justify-center w-full sm:w-auto min-h-[44px] px-5 py-2 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold hover:bg-[#dfc16b] transition-colors"
                        >
                          Daftar Event
                        </Link>
                      </div>
                    </div>
                  </article>
                )}

                {/* Remaining Events Grid */}
                {remainingEvents.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {remainingEvents.map((ev) => {
                      const filledPercent = ev.quota
                        ? Math.min(100, Math.round((ev.registeredCount / ev.quota) * 100))
                        : 0;

                      return (
                        <article
                          key={ev.id}
                          className="bg-white rounded-lg border border-ivory-200 overflow-hidden flex flex-col justify-between hover:border-maroon-700 transition-colors"
                        >
                          <div>
                            <div className="bg-maroon-950 border-b border-ivory-200">
                              <img
                                src={ev.posterUrl || '/images/event-placeholder.jpg'}
                                alt={ev.title}
                                width="1152"
                                height="864"
                                loading="lazy"
                                className="w-full aspect-[16/10] object-cover block"
                              />
                            </div>

                            <div className="p-5 space-y-3">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="px-2 py-0.5 font-bold bg-ivory-100 text-maroon-800 border border-ivory-200 rounded">
                                  {ev.category?.name}
                                </span>
                                <span className="font-mono font-semibold text-stone-700">
                                  {ev.remainingQuota}/{ev.quota} kursi
                                </span>
                              </div>

                              <h3 className="font-display text-xl text-ink leading-snug line-clamp-2">
                                <Link
                                  to={`/events/${ev.id}`}
                                  className="hover:text-maroon-800 transition-colors"
                                >
                                  {ev.title}
                                </Link>
                              </h3>

                              <div className="space-y-1.5 text-xs text-stone-700">
                                <p className="flex items-center gap-2">
                                  <Building2 className="w-3.5 h-3.5 text-maroon-700 shrink-0" aria-hidden="true" />
                                  <span className="truncate font-semibold">{ev.organization?.name}</span>
                                </p>
                                <p className="flex items-center gap-2">
                                  <Clock className="w-3.5 h-3.5 text-maroon-700 shrink-0" aria-hidden="true" />
                                  <span>
                                    {formatEventDate(ev.startAt)}, {formatEventTime(ev.startAt)}
                                  </span>
                                </p>
                                <p className="flex items-center gap-2">
                                  <MapPin className="w-3.5 h-3.5 text-maroon-700 shrink-0" aria-hidden="true" />
                                  <span className="truncate">{ev.location}</span>
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="px-5 pb-5 space-y-3">
                            <div
                              className="w-full h-1.5 bg-ivory-100 rounded-sm overflow-hidden"
                              aria-label={`Kuota terisi ${filledPercent}%`}
                            >
                              <div
                                className="h-full bg-maroon-700"
                                style={{ width: `${filledPercent}%` }}
                              />
                            </div>

                            <div className="pt-2 border-t border-ivory-200 flex items-center justify-between text-xs">
                              <span className="flex items-center gap-1.5 font-semibold text-stone-700">
                                <Users className="w-3.5 h-3.5 text-stone-600" aria-hidden="true" />
                                {ev.registeredCount} Terdaftar
                              </span>
                              <Link
                                to={`/events/${ev.id}`}
                                className="inline-flex items-center min-h-[36px] px-3 rounded font-bold text-maroon-800 hover:bg-maroon-50 transition-colors"
                              >
                                Daftar Event
                              </Link>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
}
