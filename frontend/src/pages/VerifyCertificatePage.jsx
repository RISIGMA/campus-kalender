import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShieldCheck, ShieldAlert, Download, ArrowLeft } from 'lucide-react';
import { apiRequest } from '../services/api';

export default function VerifyCertificatePage() {
  const { verifyCode } = useParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const verify = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await apiRequest(`/public/certificates/verify/${encodeURIComponent(verifyCode)}`);
        setResult(res.certificate);
      } catch (err) {
        setError(err.message || 'Sertifikat tidak ditemukan.');
      } finally {
        setLoading(false);
      }
    };
    verify();
  }, [verifyCode]);

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14 text-center text-stone-700 text-sm">
        Memverifikasi keaslian sertifikat...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-10 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 min-h-[44px] text-sm font-semibold text-maroon-800 hover:text-maroon-950"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        Kembali ke Beranda
      </Link>

      {error || !result ? (
        <div className="bg-white rounded-lg border-2 border-maroon-300 p-8 text-center space-y-3">
          <div className="w-14 h-14 rounded-full bg-maroon-100 text-maroon-700 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-8 h-8" aria-hidden="true" />
          </div>
          <h1 className="font-display text-3xl text-maroon-950">Sertifikat Tidak Valid</h1>
          <p className="text-sm text-stone-700">{error}</p>
        </div>
      ) : (
        <div className="bg-white rounded-lg border-2 border-gold-500 overflow-hidden shadow-md">
          <div className="bg-[#f5ecd0] px-6 py-5 text-[#3a050c] flex items-center justify-between gap-4 border-b-2 border-[#6b0f1a]">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-6 h-6" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#6b0f1a]">
                  Terverifikasi Asli
                </p>
                <h1 className="font-display text-2xl text-[#3a050c]">
                  E-Sertifikat Resmi Kampus
                </h1>
              </div>
            </div>
            <img
              src="/images/certificate-seal.jpg"
              alt="Stempel Akademik Resmi"
              width="56"
              height="56"
              className="w-14 h-14 rounded-full object-cover border-2 border-gold-400 bg-white shrink-0"
            />
          </div>

          <div className="p-6 sm:p-8 space-y-6">
            <dl className="bg-ivory-50 border border-ivory-200 rounded-md p-4 sm:p-5 space-y-3 text-sm">
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                <dt className="text-stone-700">Nomor Sertifikat</dt>
                <dd className="font-mono font-bold text-ink break-all sm:text-right">{result.certNumber}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                <dt className="text-stone-700">Kode Verifikasi</dt>
                <dd className="font-mono font-bold text-maroon-800 break-all sm:text-right">{result.verifyCode}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                <dt className="text-stone-700">Nama Penerima</dt>
                <dd className="font-bold text-ink sm:text-right">{result.participantName}</dd>
              </div>
              {result.nim && (
                <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                  <dt className="text-stone-700">NIM / Prodi</dt>
                  <dd className="font-semibold text-ink sm:text-right">
                    {result.nim} ({result.prodi})
                  </dd>
                </div>
              )}
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                <dt className="text-stone-700">Kegiatan</dt>
                <dd className="font-semibold text-ink sm:text-right">{result.eventTitle}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4 border-b border-ivory-200 pb-2.5">
                <dt className="text-stone-700">Penyelenggara</dt>
                <dd className="font-semibold text-ink sm:text-right">{result.organizationName}</dd>
              </div>
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-4">
                <dt className="text-stone-700">Diterbitkan Pada</dt>
                <dd className="font-semibold text-ink sm:text-right">
                  {new Date(result.issuedAt).toLocaleDateString('id-ID', {
                    dateStyle: 'long',
                  })}
                </dd>
              </div>
            </dl>

            <a
              href={`/api/public/certificates/download/${result.verifyCode}`}
              target="_blank"
              rel="noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] py-3 px-4 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] font-bold text-sm hover:bg-[#dfc16b] transition-colors"
            >
              <Download className="w-4 h-4 text-[#3a050c]" aria-hidden="true" />
              Unduh E-Sertifikat (PDF)
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
