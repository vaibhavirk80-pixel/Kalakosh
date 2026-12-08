import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Menu, X, Flame, LogOut, LayoutDashboard, MessageSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    setOpen(false);
    navigate('/');
  };

  const navClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-saffron' : 'text-ivory/80 hover:text-saffron'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-midnight/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron to-terracotta flex items-center justify-center shadow-glow">
            <Flame className="w-5 h-5 text-midnight" />
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-wide text-ivory group-hover:text-saffron transition">
              KalaKosh
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.2em] text-peacock -mt-1">
              Midnight Bazaar
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7">
          <NavLink to="/" className={navClass} end>
            Home
          </NavLink>
          <NavLink to="/products" className={navClass}>
            Explore Crafts
          </NavLink>
          <NavLink to="/artisans" className={navClass}>
            Meet the Makers
          </NavLink>

          {user?.role === 'customer' && (
            <NavLink to="/my-enquiries" className={navClass}>
              My Enquiries
            </NavLink>
          )}
          {user?.role === 'artisan' && (
            <NavLink to="/artisan/dashboard" className={navClass}>
              Artisan Studio
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin/dashboard" className={navClass}>
              Admin Portal
            </NavLink>
          )}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-xs font-semibold text-ivory leading-tight">{user.name}</p>
                <span className="text-[10px] uppercase tracking-wider text-saffron">{user.role}</span>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-xl border border-white/15 hover:border-terracotta hover:text-terracotta transition"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-outline text-sm py-2 px-4">
                Sign In
              </Link>
              <Link to="/register" className="btn-saffron text-sm py-2 px-4">
                Join Bazaar
              </Link>
            </>
          )}
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="md:hidden p-2 rounded-lg text-ivory/80 hover:text-saffron"
          aria-label="Toggle Menu"
        >
          {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-midnightLight/95 backdrop-blur-xl px-4 py-4 space-y-3">
          <Link to="/" onClick={() => setOpen(false)} className="block py-1.5 text-ivory/90">
            Home
          </Link>
          <Link to="/products" onClick={() => setOpen(false)} className="block py-1.5 text-ivory/90">
            Explore Crafts
          </Link>
          <Link to="/artisans" onClick={() => setOpen(false)} className="block py-1.5 text-ivory/90">
            Meet the Makers
          </Link>
          {user?.role === 'customer' && (
            <Link to="/my-enquiries" onClick={() => setOpen(false)} className="flex items-center gap-2 py-1.5 text-saffron">
              <MessageSquare className="w-4 h-4" /> My Enquiries
            </Link>
          )}
          {user?.role === 'artisan' && (
            <Link to="/artisan/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2 py-1.5 text-saffron">
              <LayoutDashboard className="w-4 h-4" /> Artisan Studio
            </Link>
          )}
          {user?.role === 'admin' && (
            <Link to="/admin/dashboard" onClick={() => setOpen(false)} className="flex items-center gap-2 py-1.5 text-saffron">
              <LayoutDashboard className="w-4 h-4" /> Admin Portal
            </Link>
          )}

          <div className="pt-3 border-t border-white/10 flex gap-3">
            {user ? (
              <button onClick={handleLogout} className="btn-outline w-full text-sm">
                Logout ({user.name})
              </button>
            ) : (
              <>
                <Link to="/login" onClick={() => setOpen(false)} className="btn-outline flex-1 text-center text-sm">
                  Sign In
                </Link>
                <Link to="/register" onClick={() => setOpen(false)} className="btn-saffron flex-1 text-center text-sm">
                  Join Bazaar
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}