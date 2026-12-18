import { useEffect, useState } from 'react';
import { Building2, LogOut, ShieldCheck, User as UserIcon, LayoutGrid, Settings2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '../store/useAuthStore';

/*
  Palette
  Ink     #0b1220 / #111a2e   navbar surface
  Teal    #14b8a6 / #2dd4bf   primary accent (active, glow, CTA)
  Gold    #f5c451             tiny accent for the admin badge only
  Mist    #e2e8f0 / #94a3b8   text on dark
*/

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLogout = () => {
    logout();
    toast.success('Signed out successfully');
    navigate('/login');
  };

  const linkClass = (path) =>
    `nb-link inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium ${
      location.pathname === path ? 'is-active' : 'text-slate-300 hover:text-white'
    }`;

  const isAdmin = user?.role === 'Admin';
  const initial = user?.name?.trim()?.charAt(0)?.toUpperCase() || '?';

  return (
    <header
      className={`nb-header sticky top-0 z-30 bg-[#0b1220]/80 backdrop-blur-xl ${scrolled ? 'is-scrolled' : ''}`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link to="/" className="nb-logo nb-in flex items-center gap-2.5">
          <div className="nb-logo-icon flex h-10 w-10 items-center justify-center rounded-xl text-white">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex items-center">
            <span className="text-lg font-bold tracking-tight text-white">StayNest</span>
            <span className="ml-2 rounded-md border border-teal-400/30 bg-teal-400/10 px-1.5 py-0.5 text-xs font-semibold text-teal-300">
              PG Manager
            </span>
          </div>
        </Link>

        <nav className="flex items-center gap-3 sm:gap-4">
          {user ? (
            <>
              <div className="nb-in nb-d1 hidden items-center gap-1.5 sm:flex">
                <Link to="/dashboard" className={linkClass('/dashboard')}>
                  <LayoutGrid className="h-4 w-4" />
                  Rooms & Bookings
                </Link>
                {isAdmin && (
                  <Link to="/admin" className={linkClass('/admin')}>
                    <Settings2 className="h-4 w-4" />
                    Admin Console
                  </Link>
                )}
              </div>

              {/* User chip */}
              <div className="nb-chip nb-in nb-d2">
                <div className="nb-chip-inner flex items-center gap-2.5 px-2.5 py-1.5">
                  <div className="nb-avatar flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white">
                    {initial}
                  </div>
                  <div className="text-left leading-tight">
                    <p className="text-xs font-semibold text-white">{user.name}</p>
                    <p
                      className={`flex items-center gap-1 text-[11px] font-medium ${
                        isAdmin ? 'text-amber-300' : 'text-slate-400'
                      }`}
                    >
                      {isAdmin ? <ShieldCheck className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
                      {user.role}
                    </p>
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="nb-logout nb-in nb-d3 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-sm font-medium text-slate-200"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <div className="nb-in nb-d1 flex items-center gap-2">
              <Link to="/login" className="nb-ghost rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300">
                Sign In
              </Link>
              <Link to="/register" className="nb-cta rounded-lg px-4 py-2 text-sm font-semibold text-white">
                Register
              </Link>
            </div>
          )}
        </nav>
      </div>

      <span className="nb-line" />
    </header>
  );
}