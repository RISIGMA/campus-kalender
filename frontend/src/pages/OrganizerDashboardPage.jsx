import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Users,
  QrCode,
  FileSpreadsheet,
  Award,
  Copy,
  Check,
  MapPin,
  X,
  CheckCircle2,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { apiRequest, getAuthToken, getAuthUser } from '../services/api';

export default function OrganizerDashboardPage() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const [organization, setOrganization] = useState(null);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [posterFile, setPosterFile] = useState(null);
  const [eventForm, setEventForm] = useState({
    title: '',
    categoryId: '',
    location: '',
    startAt: '',
    endAt: '',
    quota: 100,
    requireApproval: false,
    description: '',
  });

  const [activePanel, setActivePanel] = useState(null);
  const [selectedEvent, setSelectedEvent] = useState(null);

  const [scanners, setScanners] = useState([]);
  const [scannerForm, setScannerForm] = useState({
    nim: '',
    name: '',
    roleName: 'Panitia Registrasi',
  });
  const [copiedId, setCopiedId] = useState(null);

  const [registrations, setRegistrations] = useState([]);
  const [regSummary, setRegSummary] = useState(null);
  const [issuingCerts, setIssuingCerts] = useState(false);
  const [panelNotice, setPanelNotice] = useState('');

  useEffect(() => {
    if (!user || user.role !== 'organizer') {
      navigate('/penyelenggara/login');
      return;
    }
    loadDashboard();
  }, []);

  useEffect(() => {
    if (!showCreateModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowCreateModal(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showCreateModal]);

  const loadDashboard = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [dashRes, catRes] = await Promise.all([
        apiRequest('/organizer/dashboard'),
        apiRequest('/public/categories'),
      ]);
      setOrganization(dashRes.organization);
      setEvents(dashRes.events || []);
      setCategories(catRes.categories || []);
      if (catRes.categories?.length && !eventForm.categoryId) {
        setEventForm((prev) => ({ ...prev, categoryId: String(catRes.categories[0].id) }));
      }
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat dashboard penyelenggara.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    setCreating(true);
    setCreateError('');
    try {
      const formData = new FormData();
      Object.entries(eventForm).forEach(([k, v]) => formData.append(k, String(v)));
      if (posterFile) {
        formData.append('poster', posterFile);
      }

      await apiRequest('/organizer/events', {
        method: 'POST',
        body: formData,
        isFormData: true,
      });

      setShowCreateModal(false);
      setPosterFile(null);
      setEventForm({
        title: '',
        categoryId: categories[0] ? String(categories[0].id) : '',
        location: '',
        startAt: '',
        endAt: '',
        quota: 100,
        requireApproval: false,
        description: '',
      });
      loadDashboard();
    } catch (err) {
      setCreateError(err.message || 'Gagal membuat event.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteEvent = async (eventId) => {
    if (!window.confirm('Yakin ingin menghapus event ini beserta semua datanya?')) return;
    try {
      await apiRequest(`/organizer/events/${eventId}`, { method: 'DELETE' });
      if (selectedEvent?.id === eventId) {
        setActivePanel(null);
        setSelectedEvent(null);
      }
      loadDashboard();
    } catch (err) {
      alert(err.message || 'Gagal menghapus event.');
    }
  };

  const openScannersPanel = async (ev) => {
    setSelectedEvent(ev);
    setActivePanel('scanners');
    setPanelNotice('');
    try {
      const res = await apiRequest(`/organizer/events/${ev.id}/scanners`);
      setScanners(res.scanners || []);
    } catch (err) {
      setPanelNotice(err.message || 'Gagal memuat daftar staf scanner.');
    }
  };

  const handleAddScanner = async (e) => {
    e.preventDefault();
    setPanelNotice('');
    try {
      await apiRequest(`/organizer/events/${selectedEvent.id}/scanners`, {
        method: 'POST',
        body: scannerForm,
      });
      setScannerForm({ nim: '', name: '', roleName: 'Panitia Registrasi' });
      openScannersPanel(selectedEvent);
      loadDashboard();
    } catch (err) {
      setPanelNotice(err.message || 'Gagal menambahkan panitia scanner.');
    }
  };

  const handleDeleteScanner = async (scannerId) => {
    try {
      await apiRequest(`/organizer/events/${selectedEvent.id}/scanners/${scannerId}`, {
        method: 'DELETE',
      });
      openScannersPanel(selectedEvent);
      loadDashboard();
    } catch (err) {
      setPanelNotice(err.message || 'Gagal menghapus staf scanner.');
    }
  };

  const openAttendancePanel = async (ev) => {
    setSelectedEvent(ev);
    setActivePanel('attendance');
    setPanelNotice('');
    try {
      const res = await apiRequest(`/organizer/events/${ev.id}/registrations`);
      setRegistrations(res.registrations || []);
      setRegSummary(res.summary || null);
    } catch (err) {
      setPanelNotice(err.message || 'Gagal memuat data presensi.');
    }
  };

  const handleUpdateRegStatus = async (regId, status) => {
    try {
      await apiRequest(`/organizer/events/${selectedEvent.id}/registrations/${regId}`, {
        method: 'PATCH',
        body: { status },
      });
      openAttendancePanel(selectedEvent);
      loadDashboard();
    } catch (err) {
      setPanelNotice(err.message || 'Gagal memperbarui status peserta.');
    }
  };

  const handleExportExcel = async () => {
    try {
      const token = getAuthToken();
      const response = await fetch(`/api/organizer/events/${selectedEvent.id}/export`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('Gagal mengunduh file Excel.');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `Presensi-Event-${selectedEvent.id}.xlsx`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setPanelNotice(err.message || 'Gagal mengekspor file Excel.');
    }
  };

  const handleBulkIssueCertificates = async () => {
    setIssuingCerts(true);
    setPanelNotice('');
    try {
      const res = await apiRequest(`/organizer/events/${selectedEvent.id}/certificates/issue`, {
        method: 'POST',
      });
      setPanelNotice(res.message || 'Sertifikat berhasil diterbitkan.');
      openAttendancePanel(selectedEvent);
      loadDashboard();
    } catch (err) {
      setPanelNotice(err.message || 'Gagal menerbitkan sertifikat.');
    } finally {
      setIssuingCerts(false);
    }
  };

  const copyScannerLink = (eventId) => {
    const link = `${window.location.origin}/scan/${eventId}`;
    navigator.clipboard.writeText(link);
    setCopiedId(eventId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14 text-center text-stone-700 text-sm">
        Memuat dashboard penyelenggara...
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14 text-center space-y-4">
        <AlertCircle className="w-8 h-8 text-maroon-700 mx-auto" aria-hidden="true" />
        <p className="font-bold text-maroon-950">{loadError}</p>
        <button
          type="button"
          onClick={loadDashboard}
          className="min-h-[44px] px-5 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b]"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Organizer Header */}
      <section className="bg-[#f3efe8] text-[#18191c] py-9 border-b-2 border-[#6b0f1a]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="font-display text-3xl sm:text-4xl text-[#3a050c] tracking-tight">
                {organization?.name}
              </h1>
              <span
                className={`px-2.5 py-0.5 rounded text-xs font-bold ${
                  organization?.status === 'approved'
                    ? 'bg-[#cfa538] text-[#240307]'
                    : organization?.status === 'rejected'
                      ? 'bg-[#f9e4e7] text-[#6b0f1a] border border-[#e29aa4]'
                      : 'bg-white text-[#6b0f1a] border border-[#cfa538]'
                }`}
              >
                {organization?.status?.toUpperCase()}
              </span>
            </div>
            <p className="text-sm text-stone-800">{organization?.description}</p>
          </div>

          <button
            type="button"
            onClick={() => {
              setCreateError('');
              setShowCreateModal(true);
            }}
            disabled={organization?.status !== 'approved'}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 bg-gold-400 text-maroon-950 text-sm font-bold rounded-md hover:bg-gold-300 disabled:opacity-50 shrink-0 transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            Buat Event Baru
          </button>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Events List */}
        <section aria-label="Daftar event organisasi" className="space-y-4">
          {events.length === 0 ? (
            <div className="bg-white rounded-lg border border-ivory-200 p-10 text-center space-y-4">
              <img
                src="/images/empty-state.jpg"
                alt="Belum ada event"
                width="160"
                height="160"
                className="w-40 h-40 object-contain mx-auto"
              />
              <div className="space-y-1">
                <p className="font-bold text-maroon-950">Belum ada event yang dibuat</p>
                <p className="text-sm text-stone-700">
                  Klik &ldquo;Buat Event Baru&rdquo; di kanan atas untuk mempublikasikan kegiatan pertama organisasi Anda.
                </p>
              </div>
            </div>
          ) : (
            events.map((ev) => (
              <article
                key={ev.id}
                className="bg-white rounded-lg border border-ivory-200 p-5 hover:border-maroon-700 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-4 min-w-0">
                  <img
                    src={ev.posterUrl || '/images/event-placeholder.jpg'}
                    alt={ev.title}
                    width="80"
                    height="80"
                    className="w-20 h-20 rounded-md object-cover bg-maroon-950 shrink-0 border border-ivory-200"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-maroon-50 text-maroon-800 border border-maroon-200">
                        {ev.category?.name}
                      </span>
                      <span className="text-xs font-medium text-stone-700">
                        {ev.registeredCount}/{ev.quota} Peserta | {ev.attendedCount} Hadir |{' '}
                        {ev.certifiedCount} Sertifikat
                      </span>
                    </div>
                    <h2 className="font-display text-xl text-ink truncate">{ev.title}</h2>
                    <p className="text-xs text-stone-700 flex flex-wrap items-center gap-x-3 gap-y-1">
                      <span>
                        {new Date(ev.startAt).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-maroon-700" aria-hidden="true" />
                        {ev.location}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openAttendancePanel(ev)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-ivory-100 text-ink border border-ivory-300 text-xs font-bold hover:bg-ivory-200 transition-colors"
                  >
                    <Users className="w-4 h-4 text-maroon-700" aria-hidden="true" />
                    Presensi &amp; Sertifikat
                  </button>
                  <button
                    type="button"
                    onClick={() => openScannersPanel(ev)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-maroon-50 text-maroon-800 border border-maroon-200 text-xs font-bold hover:bg-maroon-100 transition-colors"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                    Staf Scanner ({ev.scannerCount})
                  </button>
                  <button
                    type="button"
                    onClick={() => copyScannerLink(ev.id)}
                    className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md border border-ivory-200 text-stone-700 text-xs font-semibold hover:bg-ivory-50"
                  >
                    {copiedId === ev.id ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-700" aria-hidden="true" /> Tersalin
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-maroon-700" aria-hidden="true" /> Link Scan
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteEvent(ev.id)}
                    aria-label={`Hapus event ${ev.title}`}
                    className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md text-maroon-700 hover:bg-maroon-50"
                  >
                    <Trash2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))
          )}
        </section>

        {/* Panel: Staf Scanner */}
        {activePanel === 'scanners' && selectedEvent && (
          <section className="bg-white rounded-lg border-2 border-maroon-800 p-6 space-y-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-ink">
                  Kelola Staf Scanner: {selectedEvent.title}
                </h2>
                <p className="text-xs text-stone-700 mt-0.5">
                  Panitia dapat login tanpa password di{' '}
                  <code className="font-mono bg-ivory-100 px-1.5 py-0.5 rounded text-maroon-800">
                    /scan/{selectedEvent.id}
                  </code>{' '}
                  menggunakan NIM dan Nama di bawah ini.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Tutup panel staf scanner"
                className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md hover:bg-ivory-100"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {panelNotice && (
              <p role="status" className="text-xs font-medium text-maroon-800 bg-maroon-50 border border-maroon-200 px-3 py-2 rounded-md">
                {panelNotice}
              </p>
            )}

            <form onSubmit={handleAddScanner} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
              <div>
                <label htmlFor="sc-nim" className="block text-xs font-semibold text-stone-700 mb-1">
                  NIM Panitia *
                </label>
                <input
                  id="sc-nim"
                  type="text"
                  required
                  placeholder="NIM Panitia"
                  value={scannerForm.nim}
                  onChange={(e) => setScannerForm({ ...scannerForm, nim: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700"
                />
              </div>
              <div>
                <label htmlFor="sc-name" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Lengkap *
                </label>
                <input
                  id="sc-name"
                  type="text"
                  required
                  placeholder="Nama Lengkap"
                  value={scannerForm.name}
                  onChange={(e) => setScannerForm({ ...scannerForm, name: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700"
                />
              </div>
              <div>
                <label htmlFor="sc-role" className="block text-xs font-semibold text-stone-700 mb-1">
                  Divisi / Role
                </label>
                <input
                  id="sc-role"
                  type="text"
                  placeholder="Divisi / Role"
                  value={scannerForm.roleName}
                  onChange={(e) => setScannerForm({ ...scannerForm, roleName: e.target.value })}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-4 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b]"
              >
                Tambah Panitia
              </button>
            </form>

            <div className="overflow-x-auto border border-ivory-200 rounded-md">
              <table className="w-full text-sm text-left">
                <thead className="bg-ivory-100 text-ink text-xs uppercase">
                  <tr>
                    <th className="px-4 py-3">NIM</th>
                    <th className="px-4 py-3">Nama</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200">
                  {scanners.map((sc) => (
                    <tr key={sc.id}>
                      <td className="px-4 py-3 font-mono">{sc.nim}</td>
                      <td className="px-4 py-3 font-semibold">{sc.name}</td>
                      <td className="px-4 py-3 text-stone-700">{sc.roleName}</td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleDeleteScanner(sc.id)}
                          className="text-maroon-800 hover:underline text-xs font-bold py-1 px-2"
                        >
                          Hapus
                        </button>
                      </td>
                    </tr>
                  ))}
                  {scanners.length === 0 && (
                    <tr>
                      <td colSpan={4} className="px-4 py-6 text-center text-stone-700">
                        Belum ada staf scanner terdaftar. Tambahkan panitia di atas agar mereka bisa memindai QR peserta.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Panel: Attendance Spreadsheet & Bulk Certificates */}
        {activePanel === 'attendance' && selectedEvent && (
          <section className="bg-white rounded-lg border-2 border-maroon-800 p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-2xl text-ink">
                  Spreadsheet Presensi: {selectedEvent.title}
                </h2>
                {regSummary && (
                  <p className="text-xs text-stone-700 mt-0.5">
                    Total: {regSummary.total} | Confirmed: {regSummary.confirmed} | Pending:{' '}
                    {regSummary.pending} | Hadir: {regSummary.attended} | Sertifikat:{' '}
                    {regSummary.certified}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-emerald-100 text-emerald-950 border border-emerald-400 text-xs font-bold hover:bg-emerald-200"
                >
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                  Ekspor Excel (.xlsx)
                </button>
                <button
                  type="button"
                  onClick={handleBulkIssueCertificates}
                  disabled={issuingCerts}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-xs font-bold hover:bg-[#dfc16b] disabled:opacity-60"
                >
                  <Award className="w-4 h-4 text-[#3a050c]" aria-hidden="true" />
                  {issuingCerts ? 'Menerbitkan...' : 'Terbitkan E-Sertifikat Massal'}
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  aria-label="Tutup panel presensi"
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md hover:bg-ivory-100"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {panelNotice && (
              <p role="status" className="text-xs font-medium text-maroon-900 bg-gold-50 border border-gold-300 px-3 py-2 rounded-md">
                {panelNotice}
              </p>
            )}

            <div className="overflow-x-auto border border-ivory-200 rounded-md">
              <table className="w-full text-xs text-left">
                <thead className="bg-ivory-100 text-ink uppercase">
                  <tr>
                    <th className="px-3 py-3">Tiket</th>
                    <th className="px-3 py-3">Peserta</th>
                    <th className="px-3 py-3">Identitas</th>
                    <th className="px-3 py-3">Status</th>
                    <th className="px-3 py-3">Presensi</th>
                    <th className="px-3 py-3">Sertifikat</th>
                    <th className="px-3 py-3 text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200">
                  {registrations.map((reg) => (
                    <tr key={reg.id} className="hover:bg-ivory-50">
                      <td className="px-3 py-3 font-mono font-bold text-maroon-800">{reg.ticketCode}</td>
                      <td className="px-3 py-3">
                        <p className="font-semibold text-ink">{reg.name}</p>
                        <p className="text-stone-700">{reg.email}</p>
                      </td>
                      <td className="px-3 py-3 text-stone-700">
                        {reg.participantType === 'mahasiswa'
                          ? `${reg.nim || '-'} | ${reg.prodi || '-'}`
                          : `${reg.profession || 'Umum'} | ${reg.institution || '-'}`}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`px-2 py-0.5 rounded font-bold ${
                            reg.status === 'confirmed'
                              ? 'bg-emerald-50 text-emerald-800'
                              : reg.status === 'pending'
                                ? 'bg-gold-50 text-gold-700'
                                : 'bg-maroon-50 text-maroon-800'
                          }`}
                        >
                          {reg.status}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        {reg.attendance ? (
                          <div>
                            <span className="text-emerald-800 font-bold">Hadir</span>
                            <p className="text-[11px] text-stone-700">
                              {new Date(reg.attendance.scannedAt).toLocaleTimeString('id-ID')} |{' '}
                              {reg.attendance.scannedByName}
                            </p>
                          </div>
                        ) : (
                          <span className="text-stone-700">Belum hadir</span>
                        )}
                      </td>
                      <td className="px-3 py-3">
                        {reg.certificate ? (
                          <span className="font-mono text-maroon-800 font-bold">
                            {reg.certificate.verifyCode}
                          </span>
                        ) : (
                          <span className="text-stone-600">-</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-right">
                        {reg.status === 'pending' && (
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => handleUpdateRegStatus(reg.id, 'confirmed')}
                              aria-label={`Setujui pendaftaran ${reg.name}`}
                              className="p-1.5 text-emerald-700 hover:bg-emerald-50 rounded"
                            >
                              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateRegStatus(reg.id, 'cancelled')}
                              aria-label={`Tolak pendaftaran ${reg.name}`}
                              className="p-1.5 text-maroon-700 hover:bg-maroon-50 rounded"
                            >
                              <XCircle className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {registrations.length === 0 && (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-stone-700">
                        Belum ada peserta yang mendaftar pada event ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Modal: Create Event */}
        {showCreateModal && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="create-event-title"
            className="fixed inset-0 z-50 bg-maroon-950/75 flex items-center justify-center p-3 sm:p-4 overflow-y-auto"
          >
            <div className="bg-white rounded-lg max-w-xl w-full p-4 sm:p-6 space-y-4 shadow-2xl border border-ivory-200 max-h-[92vh] overflow-y-auto">
              <div className="flex items-center justify-between border-b border-ivory-200 pb-3">
                <h2 id="create-event-title" className="font-display text-2xl text-ink">
                  Buat Event Baru
                </h2>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  aria-label="Tutup modal buat event"
                  className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-md hover:bg-ivory-100"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>

              <form onSubmit={handleCreateEvent} className="space-y-3.5">
                <div>
                  <label htmlFor="ev-title" className="block text-xs font-semibold text-stone-700 mb-1">
                    Judul Event *
                  </label>
                  <input
                    id="ev-title"
                    type="text"
                    required
                    value={eventForm.title}
                    onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ev-cat" className="block text-xs font-semibold text-stone-700 mb-1">
                      Kategori *
                    </label>
                    <select
                      id="ev-cat"
                      required
                      value={eventForm.categoryId}
                      onChange={(e) => setEventForm({ ...eventForm, categoryId: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-2 text-sm border border-ivory-200 rounded-md bg-ivory-50"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="ev-quota" className="block text-xs font-semibold text-stone-700 mb-1">
                      Kuota Peserta *
                    </label>
                    <input
                      id="ev-quota"
                      type="number"
                      min="1"
                      required
                      value={eventForm.quota}
                      onChange={(e) => setEventForm({ ...eventForm, quota: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ev-loc" className="block text-xs font-semibold text-stone-700 mb-1">
                    Lokasi / Ruangan *
                  </label>
                  <input
                    id="ev-loc"
                    type="text"
                    required
                    value={eventForm.location}
                    onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                    className="w-full min-h-[42px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="ev-start" className="block text-xs font-semibold text-stone-700 mb-1">
                      Waktu Mulai *
                    </label>
                    <input
                      id="ev-start"
                      type="datetime-local"
                      required
                      value={eventForm.startAt}
                      onChange={(e) => setEventForm({ ...eventForm, startAt: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="ev-end" className="block text-xs font-semibold text-stone-700 mb-1">
                      Waktu Selesai *
                    </label>
                    <input
                      id="ev-end"
                      type="datetime-local"
                      required
                      value={eventForm.endAt}
                      onChange={(e) => setEventForm({ ...eventForm, endAt: e.target.value })}
                      className="w-full min-h-[42px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="ev-poster" className="block text-xs font-semibold text-stone-700 mb-1">
                    Poster Event (JPG/PNG/WEBP, maks 5MB)
                  </label>
                  <input
                    id="ev-poster"
                    type="file"
                    accept="image/*"
                    onChange={(e) => setPosterFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-stone-700 file:mr-3 file:py-2 file:px-3 file:rounded-md file:border-0 file:bg-maroon-50 file:text-maroon-800 file:font-semibold"
                  />
                </div>

                <div>
                  <label htmlFor="ev-desc" className="block text-xs font-semibold text-stone-700 mb-1">
                    Deskripsi Event *
                  </label>
                  <textarea
                    id="ev-desc"
                    rows={3}
                    required
                    value={eventForm.description}
                    onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                    className="w-full px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md"
                  />
                </div>

                <label htmlFor="ev-approval" className="flex items-center gap-2 text-xs text-stone-700">
                  <input
                    id="ev-approval"
                    type="checkbox"
                    checked={eventForm.requireApproval}
                    onChange={(e) =>
                      setEventForm({ ...eventForm, requireApproval: e.target.checked })
                    }
                    className="rounded border-ivory-300 text-maroon-700 focus:ring-maroon-700"
                  />
                  Wajibkan persetujuan panitia sebelum tiket dikonfirmasi
                </label>

                {createError && (
                  <div role="alert" className="p-3 rounded-md bg-maroon-50 border border-maroon-200 text-maroon-800 text-xs font-medium">
                    {createError}
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    className="min-h-[44px] px-4 py-2 text-sm font-medium text-stone-700 hover:bg-ivory-100 rounded-md"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={creating}
                    className="min-h-[44px] px-5 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b] disabled:opacity-60"
                  >
                    {creating ? 'Menyimpan...' : 'Publikasikan Event'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
