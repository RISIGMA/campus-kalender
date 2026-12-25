import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail } from 'lucide-react';
import { apiRequest, setAuthSession } from '../services/api';

export default function AdminLoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: { email, password },
      });

      if (res.user.role !== 'admin') {
        setError('Akun ini bukan akun Admin Dekanat.');
        setLoading(false);
        return;
      }

      setAuthSession(res.token, res.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setError(err.message || 'Login gagal.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-4xl bg-white rounded-lg border border-ivory-200 overflow-hidden grid grid-cols-1 md:grid-cols-12">
        {/* Left Context Panel */}
        <div className="md:col-span-5 bg-[#f3efe8] text-[#18191c] p-8 flex flex-col justify-between gap-6 border-b md:border-b-0 md:border-r-2 border-[#6b0f1a]">
          <div className="space-y-4">
            <img
              src="/images/certificate-seal.jpg"
              alt="Lambang Dekanat"
              width="64"
              height="64"
              className="w-16 h-16 rounded-full object-cover border-2 border-[#cfa538] bg-white"
            />
            <p className="text-xs font-bold uppercase tracking-wider text-[#6b0f1a]">
              Otoritas Kampus
            </p>
            <h2 className="font-display text-3xl text-[#3a050c] leading-tight">
              Portal Admin Dekanat
            </h2>
            <p className="text-xs text-stone-800 leading-relaxed">
              Pantau statistik kegiatan kampus, kelola kategori acara, verifikasi UKM, dan buat akun organisasi dengan 1 klik.
            </p>
          </div>
          <div className="pt-5 border-t border-ivory-300 text-xs text-stone-800 space-y-1">
            <p className="font-bold text-[#6b0f1a]">Akun Demo (Seed):</p>
            <p>
              Email: <code className="font-mono bg-white border border-ivory-200 px-1.5 py-0.5 rounded text-[#18191c]">admin@kampus.ac.id</code>
            </p>
            <p>
              Password: <code className="font-mono bg-white border border-ivory-200 px-1.5 py-0.5 rounded text-[#18191c]">admin123</code>
            </p>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-maroon-50 text-maroon-800 flex items-center justify-center border border-maroon-200">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-3xl text-ink">Masuk Admin Dekanat</h1>
              <p className="text-xs text-stone-700">Akses khusus pengelola kemahasiswaan</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className="block text-xs font-semibold text-stone-700 mb-1">
                Email Admin
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@kampus.ac.id"
                  className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="admin-password" className="block text-xs font-semibold text-stone-700 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-stone-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700 focus:bg-white"
                />
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="p-3 rounded-md bg-maroon-50 border border-maroon-200 text-maroon-800 text-xs font-medium"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[44px] py-2.5 bg-[#cfa538] text-[#240307] font-bold text-sm rounded-md hover:bg-[#dfc16b] disabled:opacity-60 transition-colors border border-[#9a6e06]"
            >
              {loading ? 'Memproses...' : 'Masuk Dashboard Admin'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
