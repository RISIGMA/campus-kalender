import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Building2,
  Calendar,
  Users,
  CheckCircle2,
  Award,
  UserPlus,
  Plus,
  Trash2,
  Copy,
  Check,
  XCircle,
  AlertCircle,
} from 'lucide-react';
import { apiRequest, getAuthUser } from '../services/api';

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const user = getAuthUser();

  const [stats, setStats] = useState(null);
  const [organizations, setOrganizations] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');

  const [newCategoryName, setNewCategoryName] = useState('');
  const [genForm, setGenForm] = useState({ orgName: '', picName: '', email: '' });
  const [generating, setGenerating] = useState(false);
  const [generatedCreds, setGeneratedCreds] = useState(null);
  const [copiedCreds, setCopiedCreds] = useState(false);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    loadAll();
  }, []);

  const loadAll = async () => {
    setLoading(true);
    setLoadError('');
    try {
      const [statsRes, orgsRes, catsRes] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/organizations'),
        apiRequest('/admin/categories'),
      ]);
      setStats(statsRes.stats);
      setOrganizations(orgsRes.organizations || []);
      setCategories(catsRes.categories || []);
    } catch (err) {
      setLoadError(err.message || 'Gagal memuat dashboard Admin Dekanat.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateUkm = async (e) => {
    e.preventDefault();
    setGenerating(true);
    setActionError('');
    try {
      const res = await apiRequest('/admin/organizations/generate', {
        method: 'POST',
        body: genForm,
      });
      setGeneratedCreds(res.credentials);
      setGenForm({ orgName: '', picName: '', email: '' });
      loadAll();
    } catch (err) {
      setActionError(err.message || 'Gagal generate akun UKM.');
    } finally {
      setGenerating(false);
    }
  };

  const handleVerifyOrg = async (id, status) => {
    setActionError('');
    try {
      await apiRequest(`/admin/organizations/${id}/verify`, {
        method: 'PATCH',
        body: { status },
      });
      loadAll();
    } catch (err) {
      setActionError(err.message || 'Gagal memverifikasi organisasi.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setActionError('');
    try {
      await apiRequest('/admin/categories', {
        method: 'POST',
        body: { name: newCategoryName.trim() },
      });
      setNewCategoryName('');
      loadAll();
    } catch (err) {
      setActionError(err.message || 'Gagal menambahkan kategori.');
    }
  };

  const handleDeleteCategory = async (id) => {
    setActionError('');
    try {
      await apiRequest(`/admin/categories/${id}`, { method: 'DELETE' });
      loadAll();
    } catch (err) {
      setActionError(err.message || 'Gagal menghapus kategori.');
    }
  };

  const copyGeneratedCreds = () => {
    if (!generatedCreds) return;
    const text = `Organisasi: ${generatedCreds.orgName}\nEmail: ${generatedCreds.email}\nPassword: ${generatedCreds.password}`;
    navigator.clipboard.writeText(text);
    setCopiedCreds(true);
    setTimeout(() => setCopiedCreds(false), 2000);
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-14 text-center text-stone-700 text-sm">
        Memuat dashboard Admin Dekanat...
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
          onClick={loadAll}
          className="min-h-[44px] px-5 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-sm font-bold rounded-md hover:bg-[#dfc16b]"
        >
          Coba Lagi
        </button>
      </div>
    );
  }

  const statItems = [
    { label: 'Total Organisasi', value: stats?.totalOrgs ?? 0, icon: Building2 },
    { label: 'Total Event', value: stats?.totalEvents ?? 0, icon: Calendar },
    { label: 'Total Pendaftar', value: stats?.totalRegistrations ?? 0, icon: Users },
    { label: 'Total Hadir', value: stats?.totalAttendances ?? 0, icon: CheckCircle2 },
    { label: 'E-Sertifikat Terbit', value: stats?.totalCertificates ?? 0, icon: Award },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex items-center gap-3.5 border-b border-ivory-200 pb-5">
        <div className="w-12 h-12 rounded-lg bg-maroon-900 text-gold-300 flex items-center justify-center border border-gold-500/40 shrink-0">
          <ShieldCheck className="w-6 h-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="font-display text-3xl sm:text-4xl text-ink">
            Dashboard Admin Dekanat
          </h1>
          <p className="text-xs text-stone-700">
            Monitoring kegiatan kampus, verifikasi organisasi/UKM, dan manajemen kategori.
          </p>
        </div>
      </div>

      {actionError && (
        <div role="alert" className="p-3 rounded-md bg-maroon-50 border border-maroon-200 text-maroon-800 text-xs font-medium">
          {actionError}
        </div>
      )}

      {/* System Stats Strip */}
      <dl className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 bg-white border border-ivory-200 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-ivory-200">
        {statItems.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`p-4 sm:p-5 space-y-1 ${idx === statItems.length - 1 ? 'col-span-2 sm:col-span-1' : ''}`}
            >
              <dt className="flex items-center gap-1.5 text-xs font-semibold text-stone-700">
                <Icon className="w-4 h-4 text-maroon-700 shrink-0" aria-hidden="true" />
                {item.label}
              </dt>
              <dd className="font-display text-3xl text-ink">{item.value}</dd>
            </div>
          );
        })}
      </dl>

      {/* 1-Klik Generate Akun UKM */}
      <section className="bg-[#f3efe8] rounded-lg p-6 sm:p-7 text-[#18191c] border-2 border-[#6b0f1a] space-y-4">
        <div className="flex items-center gap-2.5">
          <UserPlus className="w-5 h-5 text-[#6b0f1a]" aria-hidden="true" />
          <h2 className="font-display text-2xl text-[#3a050c] tracking-tight">
            1-Klik Generate Akun UKM / Organisasi
          </h2>
        </div>
        <p className="text-xs text-stone-800">
          Otomatis membuat akun <code className="bg-white border border-ivory-200 px-1.5 py-0.5 rounded text-[#6b0f1a] font-semibold">organizer</code> dan profil{' '}
          <code className="bg-white border border-ivory-200 px-1.5 py-0.5 rounded text-[#6b0f1a] font-semibold">Organization</code> berstatus{' '}
          <strong className="text-[#3a050c]">approved</strong> beserta password acak. Kosongkan field jika ingin dibuat otomatis.
        </p>

        <form onSubmit={handleGenerateUkm} className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div>
            <label htmlFor="gen-org" className="block text-xs font-semibold text-stone-800 mb-1">
              Nama UKM (opsional)
            </label>
            <input
              id="gen-org"
              type="text"
              placeholder="Contoh: UKM Robotika"
              value={genForm.orgName}
              onChange={(e) => setGenForm({ ...genForm, orgName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-md bg-white border border-ivory-200 text-[#18191c] placeholder:text-stone-600 focus:outline-none focus:border-gold-400"
            />
          </div>
          <div>
            <label htmlFor="gen-pic" className="block text-xs font-semibold text-stone-800 mb-1">
              Nama PIC (opsional)
            </label>
            <input
              id="gen-pic"
              type="text"
              placeholder="Nama penanggung jawab"
              value={genForm.picName}
              onChange={(e) => setGenForm({ ...genForm, picName: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-md bg-white border border-ivory-200 text-[#18191c] placeholder:text-stone-600 focus:outline-none focus:border-gold-400"
            />
          </div>
          <div>
            <label htmlFor="gen-email" className="block text-xs font-semibold text-stone-800 mb-1">
              Email Login (opsional)
            </label>
            <input
              id="gen-email"
              type="email"
              placeholder="ukm@kampus.ac.id"
              value={genForm.email}
              onChange={(e) => setGenForm({ ...genForm, email: e.target.value })}
              className="w-full min-h-[44px] px-3.5 py-2 text-sm rounded-md bg-white border border-ivory-200 text-[#18191c] placeholder:text-stone-600 focus:outline-none focus:border-gold-400"
            />
          </div>
          <button
            type="submit"
            disabled={generating}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 bg-[#cfa538] text-[#240307] border border-[#9a6e06] font-bold text-sm rounded-md hover:bg-[#dfc16b] disabled:opacity-60 transition-colors"
          >
            <UserPlus className="w-4 h-4" aria-hidden="true" />
            {generating ? 'Membuat...' : 'Generate Akun UKM'}
          </button>
        </form>

        {generatedCreds && (
          <div className="bg-white border-2 border-[#cfa538] rounded-md p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs space-y-1 text-[#18191c]">
              <p className="font-bold text-[#6b0f1a]">Kredensial Akun UKM Baru (Simpan sekarang):</p>
              <p>
                Organisasi: <strong>{generatedCreds.orgName}</strong> | Email:{' '}
                <code className="font-mono bg-[#faf8f5] border border-ivory-200 px-1.5 py-0.5 rounded">{generatedCreds.email}</code> | Password:{' '}
                <code className="font-mono bg-[#faf8f5] border border-ivory-200 px-1.5 py-0.5 rounded">{generatedCreds.password}</code>
              </p>
            </div>
            <button
              type="button"
              onClick={copyGeneratedCreds}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-md bg-[#cfa538] text-[#240307] border border-[#9a6e06] text-xs font-bold hover:bg-[#dfc16b] shrink-0"
            >
              {copiedCreds ? <Check className="w-4 h-4" aria-hidden="true" /> : <Copy className="w-4 h-4" aria-hidden="true" />}
              {copiedCreds ? 'Tersalin!' : 'Salin Kredensial'}
            </button>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Verifikasi Organisasi / UKM */}
        <section className="lg:col-span-8 bg-white rounded-lg border border-ivory-200 p-6 space-y-4">
          <h2 className="font-display text-2xl text-ink">
            Daftar &amp; Verifikasi Organisasi ({organizations.length})
          </h2>

          <div className="overflow-x-auto border border-ivory-200 rounded-md">
            <table className="w-full text-xs text-left">
              <thead className="bg-ivory-100 text-ink uppercase">
                <tr>
                  <th className="px-3 py-3">Organisasi</th>
                  <th className="px-3 py-3">Akun PIC</th>
                  <th className="px-3 py-3">Event</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-200">
                {organizations.map((org) => (
                  <tr key={org.id} className="hover:bg-ivory-50">
                    <td className="px-3 py-3">
                      <p className="font-bold text-ink">{org.name}</p>
                      <p className="text-stone-700 line-clamp-1">{org.description}</p>
                    </td>
                    <td className="px-3 py-3">
                      <p className="font-medium text-ink">{org.user?.name}</p>
                      <p className="text-stone-700">{org.user?.email}</p>
                    </td>
                    <td className="px-3 py-3 font-bold text-maroon-800">{org._count?.events ?? 0}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`px-2 py-0.5 rounded font-bold ${
                          org.status === 'approved'
                            ? 'bg-emerald-50 text-emerald-800'
                            : org.status === 'rejected'
                              ? 'bg-maroon-50 text-maroon-800'
                              : 'bg-gold-50 text-gold-700'
                        }`}
                      >
                        {org.status}
                      </span>
                    </td>
                    <td className="px-3 py-3 text-right">
                      <div className="inline-flex gap-1">
                        {org.status !== 'approved' && (
                          <button
                            type="button"
                            onClick={() => handleVerifyOrg(org.id, 'approved')}
                            aria-label={`Setujui ${org.name}`}
                            className="p-1.5 rounded text-emerald-700 hover:bg-emerald-50"
                          >
                            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                        {org.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleVerifyOrg(org.id, 'rejected')}
                            aria-label={`Tolak ${org.name}`}
                            className="p-1.5 rounded text-maroon-700 hover:bg-maroon-50"
                          >
                            <XCircle className="w-4 h-4" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {organizations.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-stone-700">
                      Belum ada organisasi terdaftar. Gunakan form Generate Akun UKM di atas untuk membuat akun pertama.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Kelola Kategori Event */}
        <section className="lg:col-span-4 bg-white rounded-lg border border-ivory-200 p-6 space-y-4">
          <h2 className="font-display text-2xl text-ink">Kategori Event</h2>

          <form onSubmit={handleCreateCategory} className="flex gap-2">
            <label htmlFor="new-cat-name" className="sr-only">
              Nama kategori baru
            </label>
            <input
              id="new-cat-name"
              type="text"
              required
              placeholder="Nama kategori baru..."
              value={newCategoryName}
              onChange={(e) => setNewCategoryName(e.target.value)}
              className="flex-1 min-h-[44px] px-3 py-2 text-sm bg-ivory-50 border border-ivory-200 rounded-md focus:outline-none focus:border-maroon-700"
            />
            <button
              type="submit"
              aria-label="Tambah kategori baru"
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-[#cfa538] text-[#240307] border border-[#9a6e06] rounded-md hover:bg-[#dfc16b]"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="divide-y divide-ivory-200">
            {categories.map((cat) => (
              <div key={cat.id} className="py-2.5 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-ink">{cat.name}</p>
                  <p className="text-xs text-stone-700">
                    /{cat.slug} | {cat._count?.events ?? 0} event
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  aria-label={`Hapus kategori ${cat.name}`}
                  className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center text-maroon-700 hover:bg-maroon-50 rounded"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
            {categories.length === 0 && (
              <p className="py-4 text-xs text-stone-700">
                Belum ada kategori. Tambahkan kategori baru di atas.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
