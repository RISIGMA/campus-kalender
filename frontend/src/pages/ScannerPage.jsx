import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  QrCode,
  UserCheck,
  LogOut,
  Keyboard,
} from 'lucide-react';
import { apiRequest } from '../services/api';

export default function ScannerPage() {
  const { eventId } = useParams();
  const [eventInfo, setEventInfo] = useState(null);
  const [scannerSession, setScannerSession] = useState(() => {
    const saved = sessionStorage.getItem(`scanner_session_${eventId}`);
    return saved ? JSON.parse(saved) : null;
  });

  const [nim, setNim] = useState('');
  const [name, setName] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [manualCode, setManualCode] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [cameraError, setCameraError] = useState('');
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({ totalConfirmed: 0, totalAttended: 0 });
  const [cameraActive, setCameraActive] = useState(false);

  const scannerRef = useRef(null);
  const lastScannedRef = useRef({ code: '', time: 0 });

  useEffect(() => {
    apiRequest(`/scanner/event/${eventId}`)
      .then((res) => setEventInfo(res.event))
      .catch((err) => setAuthError(err.message));
  }, [eventId]);

  const fetchHistory = async (token) => {
    try {
      const res = await apiRequest('/scanner/history', { token });
      setHistory(res.attendances || []);
      setStats(res.stats || { totalConfirmed: 0, totalAttended: 0 });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (scannerSession?.token) {
      fetchHistory(scannerSession.token);
    }
  }, [scannerSession]);

  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(() => {});
      }
    };
  }, []);

  const handleScannerLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await apiRequest('/scanner/auth', {
        method: 'POST',
        body: { eventId: Number(eventId), nim, name },
      });
      const sessionData = { token: res.token, scanner: res.scanner };
      sessionStorage.setItem(`scanner_session_${eventId}`, JSON.stringify(sessionData));
      setScannerSession(sessionData);
      setEventInfo(res.event);
    } catch (err) {
      setAuthError(err.message || 'Gagal login panitia.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    await stopCamera();
    sessionStorage.removeItem(`scanner_session_${eventId}`);
    setScannerSession(null);
  };

  const processCheckin = async (ticketCode) => {
    if (!ticketCode || !scannerSession?.token) return;
    const now = Date.now();
    if (
      lastScannedRef.current.code === ticketCode &&
      now - lastScannedRef.current.time < 3000
    ) {
      return;
    }
    lastScannedRef.current = { code: ticketCode, time: now };

    try {
      const res = await apiRequest('/scanner/checkin', {
        method: 'POST',
        token: scannerSession.token,
        body: { ticketCode },
      });
      setScanResult({
        type: 'success',
        message: res.message,
        participant: res.registration,
      });
      fetchHistory(scannerSession.token);
    } catch (err) {
      const status = err.data?.status;
      setScanResult({
        type: status === 'duplicate' ? 'warning' : 'error',
        message: err.message,
        participant: err.data?.registration,
      });
    }
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      if (scannerRef.current && scannerRef.current.isScanning) {
        await scannerRef.current.stop();
      }
      const html5QrCode = new Html5Qrcode('qr-reader');
      scannerRef.current = html5QrCode;

      const config = { fps: 10, qrbox: { width: 240, height: 240 } };
      const onSuccess = (decodedText) => {
        processCheckin(decodedText.trim());
      };

      try {
        await html5QrCode.start({ facingMode: 'environment' }, config, onSuccess, () => {});
      } catch {
        const cameras = await Html5Qrcode.getCameras();
        if (!cameras || cameras.length === 0) {
          throw new Error('Tidak ada kamera terdeteksi pada perangkat ini.');
        }
        await html5QrCode.start(cameras[0].id, config, onSuccess, () => {});
      }

      setCameraActive(true);
    } catch (err) {
      setCameraError(
        err?.message ||
          'Tidak dapat mengakses kamera. Pastikan izin kamera aktif atau gunakan input manual.'
      );
      setCameraActive(false);
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      await scannerRef.current.stop();
      scannerRef.current.clear();
    }
    setCameraActive(false);
  };

  const handleManualSubmit = (e) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    processCheckin(manualCode.trim());
    setManualCode('');
  };

  if (!scannerSession) {
    return (
      <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-10 bg-[#faf8f5]">
        <div className="w-full max-w-md bg-white rounded-lg overflow-hidden border-2 border-[#6b0f1a]">
          <div className="bg-[#f5ecd0] px-6 py-5 text-[#3a050c] border-b-2 border-[#6b0f1a] flex items-center gap-3">
            <div className="w-11 h-11 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] flex items-center justify-center shrink-0">
              <QrCode className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-wider text-[#6b0f1a]">
                Rapid Scanner Panitia
              </p>
              <h1 className="font-display text-xl text-[#3a050c] truncate">
                {eventInfo ? eventInfo.title : `Event #${eventId}`}
              </h1>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {eventInfo && (
              <p className="text-xs font-medium text-stone-700 bg-ivory-50 border border-ivory-200 px-3 py-2 rounded-md">
                {eventInfo.organization?.name} | {eventInfo.location}
              </p>
            )}

            <form onSubmit={handleScannerLogin} className="space-y-4">
              <div>
                <label htmlFor="scanner-nim" className="block text-xs font-semibold text-stone-700 mb-1">
                  NIM Panitia *
                </label>
                <input
                  id="scanner-nim"
                  type="text"
                  required
                  value={nim}
                  onChange={(e) => setNim(e.target.value)}
                  placeholder="Contoh: 220411100042"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="scanner-name" className="block text-xs font-semibold text-stone-700 mb-1">
                  Nama Lengkap (sesuai daftar panitia) *
                </label>
                <input
                  id="scanner-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                />
              </div>

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-md bg-maroon-50 border border-maroon-200 text-maroon-800 text-xs font-medium"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[44px] py-2.5 bg-[#cfa538] text-[#240307] border border-[#9a6e06] font-bold text-sm rounded-md hover:bg-[#dfc16b] disabled:opacity-60 transition-colors"
              >
                {authLoading ? 'Memverifikasi...' : 'Masuk Mode Scanner'}
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-[#faf8f5] text-[#18191c] px-4 py-6">
      <div className="max-w-lg mx-auto space-y-5">
        {/* Header Bar */}
        <div className="bg-white border-2 border-[#6b0f1a] rounded-lg p-4 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#6b0f1a] font-bold truncate">
              {eventInfo?.title || `Event #${eventId}`}
            </p>
            <h1 className="font-display text-lg text-[#18191c] truncate">
              {scannerSession.scanner.name} ({scannerSession.scanner.nim})
            </h1>
            <p className="text-xs text-stone-700">{scannerSession.scanner.roleName}</p>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Keluar dari mode scanner"
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-md bg-[#f5ecd0] text-[#3a050c] hover:bg-[#ebd89e] border border-[#9a6e06] shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Live Stats */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#f5ecd0] border border-[#cfa538] rounded-lg p-4">
            <p className="text-xs font-semibold text-stone-800">Sudah Hadir</p>
            <p className="font-display text-3xl text-[#3a050c] mt-1">{stats.totalAttended}</p>
          </div>
          <div className="bg-white border border-ivory-200 rounded-lg p-4">
            <p className="text-xs font-semibold text-stone-800">Total Terkonfirmasi</p>
            <p className="font-display text-3xl text-[#18191c] mt-1">{stats.totalConfirmed}</p>
          </div>
        </div>

        {/* Camera Scanner Box */}
        <div className="bg-white border border-ivory-200 rounded-lg p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold flex items-center gap-2 text-[#18191c]">
              <Camera className="w-4 h-4 text-[#6b0f1a]" aria-hidden="true" />
              Scanner Kamera QR
            </h2>
            {!cameraActive ? (
              <button
                type="button"
                onClick={startCamera}
                className="min-h-[40px] px-4 py-1.5 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-xs font-bold hover:bg-[#dfc16b]"
              >
                Aktifkan Kamera
              </button>
            ) : (
              <button
                type="button"
                onClick={stopCamera}
                className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-1.5 rounded-md bg-[#f9e4e7] text-[#6b0f1a] border border-[#e29aa4] text-xs font-bold hover:bg-[#f0c4ca]"
              >
                <CameraOff className="w-3.5 h-3.5" aria-hidden="true" />
                Matikan
              </button>
            )}
          </div>

          <div className="relative w-full rounded-md overflow-hidden bg-[#f3efe8] border border-dashed border-[#6b0f1a]/50 min-h-[220px]">
            <div id="qr-reader" className="w-full" />
            {!cameraActive && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none px-4 text-center">
                <p className="text-xs font-medium text-stone-700">Kamera belum aktif</p>
              </div>
            )}
          </div>

          {cameraError && (
            <div
              role="alert"
              className="p-3 rounded-md bg-[#fdf4f5] border border-[#e29aa4] text-[#6b0f1a] text-xs font-medium"
            >
              {cameraError}
            </div>
          )}

          {/* Manual Fallback */}
          <form onSubmit={handleManualSubmit} className="flex gap-2">
            <div className="relative flex-1">
              <label htmlFor="manual-ticket-code" className="sr-only">
                Input kode tiket manual
              </label>
              <Keyboard
                className="w-4 h-4 text-stone-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="manual-ticket-code"
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value)}
                placeholder="Input kode tiket manual (TKT-...)"
                className="w-full min-h-[44px] pl-9 pr-3 py-2 bg-white border border-ivory-200 rounded-md text-sm text-[#18191c] placeholder:text-stone-600 focus:outline-none focus:border-gold-400"
              />
            </div>
            <button
              type="submit"
              className="min-h-[44px] px-4 py-2 bg-gold-400 text-maroon-950 text-sm font-bold rounded-md hover:bg-gold-300"
            >
              Check-in
            </button>
          </form>
        </div>

        {/* Instant Feedback Banner */}
        {scanResult && (
          <div
            role="status"
            className={`rounded-lg p-4 border flex items-start gap-3 ${
              scanResult.type === 'success'
                ? 'bg-emerald-950 border-emerald-400 text-emerald-100'
                : scanResult.type === 'warning'
                  ? 'bg-gold-700/40 border-gold-400 text-gold-100'
                  : 'bg-maroon-800 border-maroon-400 text-maroon-100'
            }`}
          >
            {scanResult.type === 'success' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-400 shrink-0" aria-hidden="true" />
            ) : scanResult.type === 'warning' ? (
              <AlertTriangle className="w-6 h-6 text-gold-300 shrink-0" aria-hidden="true" />
            ) : (
              <XCircle className="w-6 h-6 text-maroon-200 shrink-0" aria-hidden="true" />
            )}
            <div className="text-sm">
              <p className="font-bold">{scanResult.message}</p>
              {scanResult.participant && (
                <p className="text-xs opacity-90 mt-0.5">
                  {scanResult.participant.ticketCode} | {scanResult.participant.email}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Recent Scans */}
        <div className="bg-white border border-ivory-200 rounded-lg p-4 space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2 text-[#18191c]">
            <UserCheck className="w-4 h-4 text-[#6b0f1a]" aria-hidden="true" />
            Riwayat Check-in Terbaru
          </h2>
          {history.length === 0 ? (
            <p className="text-xs text-stone-700">
              Belum ada peserta yang check-in pada event ini.
            </p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {history.map((att) => (
                <div
                  key={att.id}
                  className="bg-[#faf8f5] border border-ivory-200 rounded-md p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-semibold text-[#18191c]">{att.registration?.name}</p>
                    <p className="text-stone-700">
                      {att.registration?.ticketCode} | Petugas: {att.scannedByName}
                    </p>
                  </div>
                  <span className="text-[#6b0f1a] font-mono font-bold shrink-0">
                    {new Date(att.scannedAt).toLocaleTimeString('id-ID', {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
