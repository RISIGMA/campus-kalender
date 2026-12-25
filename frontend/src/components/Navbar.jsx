import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut } from 'lucide-react';
import { clearAuthSession, getAuthUser } from '../services/api';

export default function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const user = getAuthUser();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  const handleLogout = () => {
    clearAuthSession();
    setMobileOpen(false);
    navigate('/');
  };

  const navItems = [
    {
      to: '/',
      label: 'Kalender',
      match: (p) => p === '/' || p.startsWith('/events'),
    },
    {
      to: '/tickets/lookup',
      label: 'Cek Tiket',
      match: (p) => p.startsWith('/tickets') || p.startsWith('/certificates'),
    },
    user?.role === 'organizer'
      ? {
          to: '/penyelenggara/dashboard',
          label: 'Dashboard UKM',
          match: (p) => p.startsWith('/penyelenggara'),
        }
      : {
          to: '/penyelenggara/login',
          label: 'Portal UKM',
          match: (p) => p.startsWith('/penyelenggara'),
        },
    user?.role === 'admin'
      ? {
          to: '/admin/dashboard',
          label: 'Dashboard Admin',
          match: (p) => p.startsWith('/admin'),
        }
      : {
          to: '/admin/login',
          label: 'Admin Dekanat',
          match: (p) => p.startsWith('/admin'),
        },
  ];

  const isActive = (item) => item.match(location.pathname);

  return (
    <header className="sticky top-0 z-30 bg-white border-b-2 border-ivory-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <svg
            width="36"
            height="36"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect width="36" height="36" rx="6" fill="#6B0F1A" />
            <rect x="6" y="9" width="24" height="19" rx="2" stroke="#DFC16B" strokeWidth="2" />
            <path
              d="M12 6V11M24 6V11M6 15H30"
              stroke="#DFC16B"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <rect x="11" y="19" width="5" height="4" fill="#FFFFFF" />
          </svg>
          <div className="flex flex-col leading-tight">
            <span className="font-display text-2xl text-maroon-900 tracking-tight leading-none">
              CampusEvent
            </span>
            <span className="hidden sm:inline text-[11px] font-semibold text-stone-800 mt-0.5">
              Agenda Kampus
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1.5">
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`inline-flex items-center min-h-[44px] px-4 rounded-md text-[15px] font-semibold whitespace-nowrap shrink-0 border-b-[3px] transition-colors ${
                  active
                    ? 'bg-[#f5ecd0] text-[#3a050c] border-[#6b0f1a]'
                    : 'text-[#18191c] border-transparent hover:bg-[#fdf4f5] hover:text-[#6b0f1a]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 ml-1 rounded-md text-[15px] font-semibold text-maroon-900 border border-maroon-200 hover:bg-maroon-50 transition-colors"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </nav>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={mobileOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-md border border-stone-300 text-stone-900 hover:bg-ivory-100"
        >
          {mobileOpen ? (
            <X className="w-5 h-5" aria-hidden="true" />
          ) : (
            <Menu className="w-5 h-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          id="mobile-nav-drawer"
          aria-label="Navigasi seluler"
          className="md:hidden bg-white border-t border-ivory-200 px-4 py-3 space-y-1"
        >
          {navItems.map((item) => {
            const active = isActive(item);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center min-h-[44px] px-3.5 rounded-r-md text-base font-semibold border-l-4 transition-colors ${
                  active
                    ? 'bg-[#f5ecd0] text-[#3a050c] border-[#6b0f1a]'
                    : 'text-[#18191c] border-transparent hover:bg-[#fdf4f5] hover:text-[#6b0f1a] rounded-md'
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          {user && (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center gap-2 min-h-[44px] px-3.5 rounded-md text-base font-semibold text-maroon-900 hover:bg-maroon-50 text-left"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          )}
        </nav>
      )}
    </header>
  );
}
