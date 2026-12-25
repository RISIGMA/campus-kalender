import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import EventDetailPage from './pages/EventDetailPage';
import TicketLookupPage from './pages/TicketLookupPage';
import VerifyCertificatePage from './pages/VerifyCertificatePage';
import ScannerPage from './pages/ScannerPage';
import OrganizerLoginPage from './pages/OrganizerLoginPage';
import OrganizerDashboardPage from './pages/OrganizerDashboardPage';
import AdminLoginPage from './pages/AdminLoginPage';
import AdminDashboardPage from './pages/AdminDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-ivory-50 text-ink">
        <Navbar />
        <main className="flex-1">
          <Routes>
            {/* Portal 1: Publik & Mahasiswa (Zero-Friction) */}
            <Route path="/" element={<HomePage />} />
            <Route path="/events/:id" element={<EventDetailPage />} />
            <Route path="/tickets/lookup" element={<TicketLookupPage />} />
            <Route path="/certificates/verify/:verifyCode" element={<VerifyCertificatePage />} />

            {/* Portal 2: Rapid Scanner Panitia (Mobile-First) */}
            <Route path="/scan/:eventId" element={<ScannerPage />} />

            {/* Portal 3: Penyelenggara UKM / BEM */}
            <Route path="/penyelenggara/login" element={<OrganizerLoginPage />} />
            <Route path="/penyelenggara/dashboard" element={<OrganizerDashboardPage />} />

            {/* Portal 4: Admin Dekanat */}
            <Route path="/admin/login" element={<AdminLoginPage />} />
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        <footer className="bg-[#f3efe8] text-[#18191c] border-t-2 border-[#6b0f1a]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm">
            <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
              <span className="font-display text-xl text-[#3a050c] tracking-tight">
                CampusEvent
              </span>
              <span className="text-stone-700 text-xs">
                Sistem Kalender &amp; Manajemen Kegiatan Kampus
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[#18191c] font-semibold text-xs sm:text-sm">
              <Link to="/" className="py-1 hover:text-[#6b0f1a] transition-colors">
                Kalender
              </Link>
              <Link to="/tickets/lookup" className="py-1 hover:text-[#6b0f1a] transition-colors">
                Cek Tiket
              </Link>
              <Link to="/penyelenggara/login" className="py-1 hover:text-[#6b0f1a] transition-colors">
                Portal UKM
              </Link>
              <Link to="/admin/login" className="py-1 hover:text-[#6b0f1a] transition-colors">
                Admin Dekanat
              </Link>
            </div>
          </div>
        </footer>
      </div>
    </BrowserRouter>
  );
}
