import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  MapPin,
  Users,
  AlertCircle,
} from 'lucide-react';
import { apiRequest } from '../services/api';

export default function EventDetailPage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [participantType, setParticipantType] = useState('mahasiswa');
  const [form, setForm] = useState({
    name: '',
    email: '',
    nim: '',
    prodi: '',
    institution: '',
    profession: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [ticketResult, setTicketResult] = useState(null);

  const loadEvent = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest(`/public/events/${id}`);
      setEvent(res.event);
    } catch (err) {
      setError(err.message || 'Event tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvent();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSubmitError('');

    try {
      const res = await apiRequest(`/public/events/${id}/register`, {
        method: 'POST',
        body: {
          participantType,
          ...form,
        },
      });
      setTicketResult(res.registration);
    } catch (err) {
      setSubmitError(err.message || 'Gagal mendaftar. Periksa kembali isian Anda.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-14 text-center text-stone-700 text-sm">
        Memuat detail kegiatan...
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <img
          src="/images/empty-state.jpg"
          alt="Event tidak ditemukan"
          width="160"
          height="160"
          className="w-40 h-40 object-contain mx-auto"
        />
        <p className="text-maroon-800 font-bold">{error || 'Event tidak ditemukan.'}</p>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={loadEvent}
            className="min-h-[44px] px-4 py-2 rounded-md border border-ivory-300 bg-white text-sm font-semibold text-ink hover:bg-ivory-100"
          >
            Coba Lagi
          </button>
          <Link
            to="/"
            className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold hover:bg-[#dfc16b]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Kembali ke Kalender
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-maroon-800 hover:text-maroon-950 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Kembali ke Kalender Kampus
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Event Details */}
        <article className="lg:col-span-7 bg-white rounded-lg border border-ivory-200 overflow-hidden">
          <div className="bg-maroon-950 border-b-2 border-gold-500">
            <img
              src={event.posterUrl || '/images/event-placeholder.jpg'}
              alt={event.title}
              width="1152"
              height="864"
              fetchpriority="high"
              className="w-full max-h-96 object-cover block"
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded text-xs font-bold bg-maroon-50 text-maroon-800 border border-maroon-200">
                {event.category?.name}
              </span>
              {event.requireApproval && (
                <span className="px-3 py-1 rounded text-xs font-bold bg-gold-50 text-gold-700 border border-gold-300">
                  Butuh Persetujuan Panitia
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-4xl text-ink leading-tight">
              {event.title}
            </h1>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm bg-ivory-50 border border-ivory-200 p-4 rounded-md">
              <div className="flex items-start gap-2.5">
                <Building2 className="w-4 h-4 text-maroon-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-stone-600">Penyelenggara</dt>
                  <dd className="font-semibold text-ink">{event.organization?.name}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-maroon-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-stone-600">Lokasi</dt>
                  <dd className="font-semibold text-ink">{event.location}</dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Calendar className="w-4 h-4 text-maroon-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-stone-600">Waktu Pelaksanaan</dt>
                  <dd className="font-semibold text-ink">
                    {new Date(event.startAt).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </dd>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <Users className="w-4 h-4 text-maroon-700 mt-0.5 shrink-0" aria-hidden="true" />
                <div>
                  <dt className="text-xs font-semibold text-stone-600">Kuota Peserta</dt>
                  <dd className="font-semibold text-ink">
                    {event.remainingQuota} tersisa dari {event.quota}
                  </dd>
                </div>
              </div>
            </dl>

            <div className="space-y-2 pt-2 border-t border-ivory-200">
              <h2 className="font-display text-xl text-ink uppercase">Deskripsi Kegiatan</h2>
              <p className="text-stone-700 text-sm leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>
          </div>
        </article>

        {/* Right: Registration or Instant QR Ticket */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24">
          {ticketResult ? (
            <div className="bg-white rounded-lg border-2 border-gold-500 overflow-hidden shadow-md">
              <div className="bg-[#f5ecd0] px-6 py-4 text-[#3a050c] border-b-2 border-[#6b0f1a] flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-[#6b0f1a]" aria-hidden="true" />
                  <span className="font-display text-lg tracking-wide">
                    {ticketResult.status === 'pending' ? 'Menunggu Persetujuan' : 'E-Tiket Resmi Anda'}
                  </span>
                </div>
                <img
                  src="/images/certificate-seal.jpg"
                  alt="Stempel Resmi"
                  width="32"
                  height="32"
                  className="w-8 h-8 rounded-full object-cover border border-gold-400"
                />
              </div>

              <div className="p-6 space-y-5 text-center">
                <p className="text-xs text-stone-700">
                  Simpan atau screenshot QR Code ini untuk proses check-in di lokasi acara.
                </p>

                <div className="bg-ivory-50 p-5 rounded-md inline-flex flex-col items-center gap-3 border border-ivory-200">
                  <QRCodeSVG value={ticketResult.ticketCode} size={180} level="M" fgColor="#3a050c" />
                  <span className="font-mono text-lg font-bold tracking-wider text-maroon-800">
                    {ticketResult.ticketCode}
                  </span>
                </div>

                <dl className="text-left text-sm bg-ivory-50 border border-ivory-200 rounded-md p-4 space-y-1.5">
                  <div className="flex justify-between gap-2">
                    <dt className="text-stone-600">Nama</dt>
                    <dd className="font-semibold text-ink">{ticketResult.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-stone-600">Email</dt>
                    <dd className="font-semibold text-ink">{ticketResult.email}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-stone-600">Status</dt>
                    <dd className="font-bold uppercase text-emerald-700">{ticketResult.status}</dd>
                  </div>
                </dl>

                <Link
                  to={`/tickets/lookup?q=${encodeURIComponent(ticketResult.ticketCode)}`}
                  className="inline-flex items-center justify-center w-full min-h-[44px] py-2.5 px-4 bg-[#cfa538] text-[#240307] border border-[#9a6e06] rounded-md font-bold text-sm hover:bg-[#dfc16b] transition-colors"
                >
                  Buka Halaman Tiket &amp; Sertifikat
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-lg border border-ivory-200 overflow-hidden">
              <div className="bg-[#f5ecd0] px-6 py-4 text-[#3a050c] border-b-2 border-[#6b0f1a]">
                <h2 className="font-display text-xl tracking-wide">Pendaftaran Peserta</h2>
                <p className="text-xs text-stone-800 mt-0.5">
                  Tanpa perlu login. Langsung dapatkan QR Code tiket.
                </p>
              </div>

              <div className="p-6">
                {event.status !== 'published' || event.remainingQuota <= 0 ? (
                  <div className="p-4 rounded-md bg-gold-50 border border-gold-300 text-gold-700 text-sm flex items-center gap-2.5">
                    <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
                    <span>Pendaftaran untuk event ini telah ditutup atau kuota penuh.</span>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div
                      role="group"
                      aria-label="Jenis peserta"
                      className="grid grid-cols-2 gap-1.5 p-1 bg-ivory-100 rounded-md border border-ivory-200"
                    >
                      <button
                        type="button"
                        onClick={() => setParticipantType('mahasiswa')}
                        aria-pressed={participantType === 'mahasiswa'}
                        className={`min-h-[40px] py-2 text-sm font-bold rounded transition-colors ${
                          participantType === 'mahasiswa'
                            ? 'bg-[#f5ecd0] text-[#3a050c] border border-[#6b0f1a]'
                            : 'text-[#18191c] hover:bg-white'
                        }`}
                      >
                        Mahasiswa
                      </button>
                      <button
                        type="button"
                        onClick={() => setParticipantType('umum')}
                        aria-pressed={participantType === 'umum'}
                        className={`min-h-[40px] py-2 text-sm font-bold rounded transition-colors ${
                          participantType === 'umum'
                            ? 'bg-[#f5ecd0] text-[#3a050c] border border-[#6b0f1a]'
                            : 'text-[#18191c] hover:bg-white'
                        }`}
                      >
                        Peserta Umum
                      </button>
                    </div>

                    <div>
                      <label htmlFor="reg-name" className="block text-xs font-semibold text-stone-700 mb-1">
                        Nama Lengkap *
                      </label>
                      <input
                        id="reg-name"
                        type="text"
                        required
                        value={form.name}
                        onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Nama lengkap sesuai KTM/KTP"
                        className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                      />
                    </div>

                    <div>
                      <label htmlFor="reg-email" className="block text-xs font-semibold text-stone-700 mb-1">
                        Email Aktif *
                      </label>
                      <input
                        id="reg-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="email@kampus.ac.id"
                        className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                      />
                    </div>

                    {participantType === 'mahasiswa' ? (
                      <>
                        <div>
                          <label htmlFor="reg-nim" className="block text-xs font-semibold text-stone-700 mb-1">
                            NIM *
                          </label>
                          <input
                            id="reg-nim"
                            type="text"
                            required
                            value={form.nim}
                            onChange={(e) => setForm({ ...form, nim: e.target.value })}
                            placeholder="Nomor Induk Mahasiswa"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="reg-prodi" className="block text-xs font-semibold text-stone-700 mb-1">
                            Program Studi *
                          </label>
                          <input
                            id="reg-prodi"
                            type="text"
                            required
                            value={form.prodi}
                            onChange={(e) => setForm({ ...form, prodi: e.target.value })}
                            placeholder="Contoh: Teknik Informatika"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <div>
                          <label htmlFor="reg-inst" className="block text-xs font-semibold text-stone-700 mb-1">
                            Instansi / Asal
                          </label>
                          <input
                            id="reg-inst"
                            type="text"
                            value={form.institution}
                            onChange={(e) => setForm({ ...form, institution: e.target.value })}
                            placeholder="Nama instansi atau perusahaan"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                          />
                        </div>
                        <div>
                          <label htmlFor="reg-prof" className="block text-xs font-semibold text-stone-700 mb-1">
                            Profesi
                          </label>
                          <input
                            id="reg-prof"
                            type="text"
                            value={form.profession}
                            onChange={(e) => setForm({ ...form, profession: e.target.value })}
                            placeholder="Pekerjaan atau status saat ini"
                            className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                          />
                        </div>
                      </>
                    )}

                    {submitError && (
                      <div
                        role="alert"
                        className="p-3 rounded-md bg-maroon-50 border border-maroon-200 text-maroon-800 text-xs font-medium"
                      >
                        {submitError}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full min-h-[44px] py-2.5 px-4 bg-[#cfa538] text-[#240307] border border-[#9a6e06] rounded-md font-bold text-sm hover:bg-[#dfc16b] disabled:opacity-60 transition-colors"
                    >
                      {submitting ? 'Memproses...' : 'Daftar & Dapatkan QR Tiket'}
                    </button>
                  </form>
                )}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
