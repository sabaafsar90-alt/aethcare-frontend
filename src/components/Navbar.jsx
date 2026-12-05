import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleSpecialistsClick = (e) => {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      const target = document.getElementById('specialists');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleCareClick = (e) => {
    setMobileMenuOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      const target = document.getElementById('clinical-care');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const handleLogout = () => {
    setMobileMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#00f5d4]/15 bg-[#060d18]/85 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileMenuOpen(false)}
          className="flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f5d4] rounded-md"
        >
          <svg
            width="26"
            height="26"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="shrink-0"
          >
            <rect
              x="1.5"
              y="1.5"
              width="25"
              height="25"
              rx="6"
              fill="#0f1c2e"
              stroke="#00f5d4"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <path
              d="M14 7.5V20.5M7.5 14H20.5"
              stroke="#00f5d4"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>
          <span>AetherCare HMS</span>
        </Link>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300">
          <Link
            to="/#specialists"
            onClick={handleSpecialistsClick}
            className="hover:text-[#00f5d4] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            Specialists
          </Link>
          <Link
            to="/#clinical-care"
            onClick={handleCareClick}
            className="hover:text-[#00f5d4] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline"
          >
            Clinical Care
          </Link>
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className={`transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline ${
                location.pathname === '/dashboard'
                  ? 'text-[#00f5d4]'
                  : 'text-slate-300 hover:text-[#00f5d4]'
              }`}
            >
              Dashboard
            </Link>
          )}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 text-xs text-slate-300 whitespace-nowrap shrink-0">
                <span className="max-w-[140px] truncate font-medium text-slate-100">
                  {user?.name}
                </span>
                <span aria-hidden="true" className="text-slate-600">
                  /
                </span>
                <span className="font-mono text-[11px] uppercase tracking-wider text-[#00f5d4]">
                  {user?.role}
                </span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-[#0f1c2e] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-[#00f5d4]/45 hover:text-[#00f5d4] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f5d4]"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="inline-flex items-center justify-center rounded-lg bg-[#00f5d4] px-4 py-2 text-xs font-semibold text-[#060d18] transition-colors hover:bg-[#00bbf9] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00f5d4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#060d18]"
            >
              Patient Portal
            </Link>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-[#0f1c2e] text-slate-200 hover:border-[#00f5d4]/45 hover:text-[#00f5d4]"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-[#00f5d4]/15 bg-[#060d18]/95 px-4 py-4 space-y-3">
          <div className="flex flex-col space-y-2.5 text-sm font-medium text-slate-300">
            <Link
              to="/#specialists"
              onClick={handleSpecialistsClick}
              className="py-1.5 hover:text-[#00f5d4]"
            >
              Specialists
            </Link>
            <Link
              to="/#clinical-care"
              onClick={handleCareClick}
              className="py-1.5 hover:text-[#00f5d4]"
            >
              Clinical Care
            </Link>
            {isAuthenticated && (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1.5 hover:text-[#00f5d4]"
              >
                Dashboard
              </Link>
            )}
          </div>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
            {isAuthenticated ? (
              <>
                <div className="text-xs text-slate-300 truncate">
                  <span className="font-medium text-slate-100">{user?.name}</span>
                  <span className="mx-1.5 text-slate-600">/</span>
                  <span className="font-mono uppercase text-[#00f5d4]">{user?.role}</span>
                </div>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0f1c2e] px-3.5 py-2 text-xs font-medium text-slate-200 whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center rounded-lg bg-[#00f5d4] px-4 py-2.5 text-xs font-semibold text-[#060d18]"
              >
                Patient Portal
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
