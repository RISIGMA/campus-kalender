import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  Search,
  Ticket,
  Download,
  ShieldCheck,
  XCircle,
  CheckCircle2,
  Clock,
  Calendar,
  MapPin,
} from 'lucide-react';
import { apiRequest } from '../services/api';

export default function TicketLookupPage() {
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';
  const [query, setQuery] = useState(initialQuery);
  const [registrations, setRegistrations] = useState([]);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = async (q) => {
    if (!q.trim()) return;
    setLoading(true);
    setError('');
    setSearched(true);
    try {
      const res = await apiRequest(`/public/tickets/lookup?query=${encodeURIComponent(q.trim())}`);
      setRegistrations(res.registrations || []);
    } catch (err) {
      setError(err.message || 'Gagal mencari tiket.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery) {
      performLookup(initialQuery);
    }
  }, [initialQuery]);

  const handleSubmit = (e) => {
    e.preventDefault();
    performLookup(query);
  };

  const handleCancel = async (ticketCode) => {
    if (!window.confirm('Yakin ingin membatalkan pendaftaran untuk tiket ini?')) return;
    try {
      await apiRequest(`/public/tickets/${encodeURIComponent(ticketCode)}/cancel`, {
        method: 'POST',
      });
      performLookup(query);
    } catch (err) {
      setError(err.message || 'Gagal membatalkan pendaftaran.');
    }
  };

  return (
    <div className="pb-16">
      <section className="bg-[#f3efe8] text-[#18191c] py-8 sm:py-10 border-b-2 border-[#6b0f1a]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl sm:text-4xl text-[#3a050c] uppercase tracking-tight">
              Pencarian Tiket &amp; E-Sertifikat
            </h1>
            <p className="text-sm text-stone-800">
              Masukkan Kode Tiket (contoh: TKT-DEMO-001) atau Email yang digunakan saat mendaftar.
            </p>
          </div>
          <div
            className="hidden sm:flex w-14 h-14 rounded-lg bg-[#f5ecd0] border border-[#6b0f1a] items-center justify-center text-[#3a050c] shrink-0"
            aria-hidden="true"
          >
            <Ticket className="w-7 h-7" />
          </div>
        </div>
      </section>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        <div className="bg-white rounded-lg border border-ivory-200 p-5 space-y-3">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <label htmlFor="ticket-lookup-input" className="sr-only">
                Kode Tiket atau Email
              </label>
              <Search
                className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="ticket-lookup-input"
                type="text"
                required
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Masukkan Kode Tiket atau Email..."
                className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="min-h-[44px] px-6 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b] disabled:opacity-60 transition-colors"
            >
              {loading ? 'Mencari...' : 'Cari Tiket'}
            </button>
          </form>

          {error && (
            <p role="alert" className="text-sm text-maroon-800 font-medium">
              {error}
            </p>
          )}
        </div>

        {searched && !loading && !error && registrations.length === 0 && (
          <div className="bg-white rounded-lg border border-ivory-200 p-10 text-center space-y-3">
            <img
              src="/images/empty-state.jpg"
              alt="Tiket tidak ditemukan"
              width="160"
              height="160"
              className="w-40 h-40 object-contain mx-auto"
            />
            <p className="font-bold text-maroon-950">
              Tidak ada tiket ditemukan untuk pencarian &ldquo;{query}&rdquo;.
            </p>
            <p className="text-sm text-stone-700">
              Pastikan kode tiket atau alamat email sama dengan data saat pendaftaran.
            </p>
          </div>
        )}

        <div className="space-y-5">
          {registrations.map((reg) => (
            <article
              key={reg.id}
              className="bg-white rounded-lg border border-ivory-200 overflow-hidden flex flex-col md:flex-row justify-between"
            >
              <div className="p-6 space-y-4 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-3 py-1 rounded bg-maroon-900 text-gold-300">
                    {reg.ticketCode}
                  </span>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded ${
                      reg.status === 'confirmed'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : reg.status === 'pending'
                          ? 'bg-gold-50 text-gold-700 border border-gold-300'
                          : 'bg-maroon-50 text-maroon-800 border border-maroon-200'
                    }`}
                  >
                    {reg.status.toUpperCase()}
                  </span>
                  {reg.attendance && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded bg-gold-100 text-gold-700">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Hadir
                    </span>
                  )}
                </div>

                <div>
                  <Link
                    to={`/events/${reg.eventId}`}
                    className="font-display text-2xl text-ink hover:text-maroon-800 transition-colors"
                  >
                    {reg.event?.title}
                  </Link>
                  <p className="text-xs font-bold text-maroon-700 mt-0.5">
                    {reg.event?.organization?.name}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-stone-700">
                  <p className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-maroon-700 shrink-0" aria-hidden="true" />
                    {new Date(reg.event?.startAt).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-maroon-700 shrink-0" aria-hidden="true" />
                    {reg.event?.location}
                  </p>
                </div>

                <div className="text-xs text-stone-700 bg-ivory-50 border border-ivory-200 p-3 rounded-md">
                  <span className="font-bold text-ink">{reg.name}</span> ({reg.email})
                  {reg.nim && <span> | NIM: {reg.nim}</span>}
                </div>

                {reg.attendance && (
                  <p className="text-xs text-maroon-800 font-medium flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold-600 shrink-0" aria-hidden="true" />
                    Check-in pada {new Date(reg.attendance.scannedAt).toLocaleString('id-ID')} oleh{' '}
                    {reg.attendance.scannedByName}
                  </p>
                )}

                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-2 pt-1">
                  {reg.certificate ? (
                    <>
                      <a
                        href={`/api/public/certificates/download/${reg.certificate.verifyCode}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-xs font-bold hover:bg-[#dfc16b]"
                      >
                        <Download className="w-4 h-4 text-[#3a050c]" aria-hidden="true" />
                        Unduh E-Sertifikat (PDF)
                      </a>
                      <Link
                        to={`/certificates/verify/${reg.certificate.verifyCode}`}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-4 py-2 rounded-md bg-gold-50 border border-gold-300 text-gold-700 text-xs font-bold hover:bg-gold-100"
                      >
                        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                        Verifikasi ({reg.certificate.verifyCode})
                      </Link>
                    </>
                  ) : (
                    !reg.attendance &&
                    reg.status !== 'cancelled' && (
                      <button
                        type="button"
                        onClick={() => handleCancel(reg.ticketCode)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[44px] sm:min-h-[40px] px-3.5 py-2 rounded-md border border-maroon-200 text-maroon-800 text-xs font-semibold hover:bg-maroon-50"
                      >
                        <XCircle className="w-4 h-4" aria-hidden="true" />
                        Batalkan Pendaftaran
                      </button>
                    )
                  )}
                </div>
              </div>

              {reg.status !== 'cancelled' && (
                <div className="flex flex-col items-center justify-center bg-ivory-50 border-t md:border-t-0 md:border-l border-dashed border-ivory-300 p-6 shrink-0">
                  <QRCodeSVG value={reg.ticketCode} size={135} level="M" fgColor="#3a050c" />
                  <span className="mt-2.5 font-mono text-xs font-bold text-maroon-800">
                    {reg.ticketCode}
                  </span>
                </div>
              )}
            </article>
          ))}
        </div>
      </div>
    </div>
  );
}
