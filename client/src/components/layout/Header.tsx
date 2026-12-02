import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.js';
import { BrandLogo } from '../common/BrandLogo.js';
import { dropdownVariant, mobileMenuVariant, EASE_SMOOTH } from '../motion/motionConfig.js';

const PRIMARY_NAV_ITEMS = [
  { label: 'Web Tool', to: '/tools', hash: '' },
  { label: 'How it works', to: '/how-it-works', hash: '' },
  { label: 'Contact', to: '/contact', hash: '' },
] as const;

export function isWorkspacePath(pathname: string): boolean {
  return (
    pathname.startsWith('/ai-tools/chat') ||
    pathname === '/ai-chat' ||
    pathname === '/chat' ||
    pathname.startsWith('/studio') ||
    pathname.startsWith('/design-studio') ||
    pathname.startsWith('/ui-library') ||
    pathname.startsWith('/learning') ||
    pathname.startsWith('/study') ||
    pathname.startsWith('/study-space') ||
    pathname.startsWith('/discover') ||
    pathname.startsWith('/community') ||
    pathname.startsWith('/support') ||
    pathname.startsWith('/leaderboard') ||
    pathname.startsWith('/lovelink')
  );
}

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const location = useLocation();
  const isWorkspace = isWorkspacePath(location.pathname);

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  const profileMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsProfileMenuOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target as Node)) {
        setIsProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNavClick = (hash: string) => {
    setIsMobileMenuOpen(false);
    if (hash && location.pathname === '/') {
      const targetId = hash.replace('#', '');
      const el = document.getElementById(targetId);
      if (el && typeof el.scrollIntoView === 'function') {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const isNavItemActive = (to: string, hash: string) => {
    if (!hash) {
      if (to === '/tools') {
        return (
          location.pathname.startsWith('/tools') ||
          location.pathname.startsWith('/ai-tools') ||
          location.pathname.startsWith('/category')
        );
      }
      return location.pathname.startsWith(to);
    }
    return location.pathname === '/' && location.hash === hash;
  };

  if (isWorkspace) {
    return null;
  }

  return (
    <header
      className={`sticky top-0 z-40 w-full border-b border-[var(--theme-gray-border)] transition-all duration-300 ${
        isScrolled
          ? 'bg-[var(--surface)]/85 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.45)]'
          : 'bg-[var(--surface)]/65 backdrop-blur-sm'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link
          to="/"
          onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })}
          className="flex items-center shrink-0 group"
          aria-label="VexoraMods Home"
        >
          <BrandLogo size="md" />
        </Link>

        {/* Primary Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-6 lg:gap-8 text-xs font-mono font-bold uppercase tracking-widest"
        >
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item.to, item.hash);
            return (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => handleNavClick(item.hash)}
                className={`relative px-2 py-1.5 rounded-none transition-colors duration-200 whitespace-nowrap after:content-[''] after:absolute after:left-0 after:right-0 after:bottom-0 after:h-[2px] after:bg-[var(--cyan)] after:origin-left after:transition-transform after:duration-200 ${
                  active
                    ? 'text-white after:scale-x-0'
                    : 'text-[var(--rgb-muted)] hover:text-white after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ duration: 0.25, ease: EASE_SMOOTH }}
                    className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--cyan)]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right Section: Ratings + Auth Menu + Mobile Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            to="/reviews"
            className="button hidden sm:inline-flex !px-4 !py-2 text-xs whitespace-nowrap"
          >
            Ratings
          </Link>

          {/* User Account / Sign In */}
          {isAuthenticated && user ? (
            <div className="relative hidden md:block" ref={profileMenuRef}>
              <button
                onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                className="flex items-center gap-2 p-1 rounded-none border border-white/40 bg-[var(--black)] hover:border-[var(--cyan)] transition-colors duration-200 cursor-pointer"
                aria-label="User account menu"
              >
                <div className="w-8 h-8 rounded-none bg-[var(--rgb-panel)] text-white flex items-center justify-center font-bold text-xs uppercase overflow-hidden shrink-0">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name || user.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    (user.name || user.username || 'U').slice(0, 2).toUpperCase()
                  )}
                </div>
              </button>

              <AnimatePresence>
                {isProfileMenuOpen && (
                  <motion.div
                    variants={dropdownVariant}
                    initial="hidden"
                    animate="visible"
                    exit="exit"
                    className="absolute right-0 mt-2 w-60 p-3 bg-[var(--rgb-panel)] rounded-none border border-white/40 z-50 origin-top-right"
                  >
                  <div className="px-2 py-2 border-b border-[var(--rgb-rule)] flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-none bg-[var(--black)] text-white flex items-center justify-center font-bold text-xs uppercase border border-[var(--rgb-rule)] overflow-hidden shrink-0">
                      {user.avatarUrl ? (
                        <img
                          src={user.avatarUrl}
                          alt={user.name || user.username}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        (user.name || user.username || 'U').slice(0, 2).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">
                        {user.name || user.username}
                      </p>
                      <p className="text-[11px] font-mono text-[var(--rgb-muted)] truncate">
                        @{user.username || user.email}
                      </p>
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-none text-[var(--rgb-muted)] hover:text-white hover:bg-white/5 transition-colors duration-200"
                    >
                      <LayoutDashboard className="w-4 h-4 text-[var(--cyan)]" />
                      <span>Account Dashboard</span>
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        className="flex items-center gap-2 px-2.5 py-1.5 text-xs font-medium rounded-none text-white bg-[var(--black)] border border-[var(--rgb-rule)] hover:border-[var(--cyan)] transition-colors duration-200"
                      >
                        <ShieldCheck className="w-4 h-4 text-[var(--magenta)]" />
                        <span>Admin Console</span>
                      </Link>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--rgb-rule)]">
                    <button
                      onClick={() => logout()}
                      className="flex items-center gap-2 w-full px-2.5 py-1.5 text-xs font-bold rounded-none text-[var(--red)] hover:bg-[var(--red)]/15 transition-colors duration-200 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                to="/login"
                className="px-3 py-1.5 text-xs font-mono font-bold uppercase tracking-widest text-[var(--rgb-muted)] hover:text-white transition-colors duration-200"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="button button--outline !px-4 !py-1.5 text-xs"
              >
                Sign Up
              </Link>
            </div>
          )}

          {/* Mobile / Tablet menu button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle navigation menu"
            className="p-1 rounded-none border border-white/40 bg-[var(--black)] text-white hover:border-[var(--cyan)] transition-colors duration-200 md:hidden cursor-pointer"
          >
            {isAuthenticated && user ? (
              <div className="relative w-8 h-8 rounded-none bg-[var(--rgb-panel)] text-white flex items-center justify-center font-bold text-xs uppercase overflow-hidden shrink-0">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name || user.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (user.name || user.username || 'U').slice(0, 2).toUpperCase()
                )}
                {isMobileMenuOpen && (
                  <div className="absolute inset-0 bg-[var(--black)]/80 flex items-center justify-center">
                    <X className="w-4 h-4 text-white stroke-[2]" />
                  </div>
                )}
              </div>
            ) : isMobileMenuOpen ? (
              <div className="w-8 h-8 flex items-center justify-center">
                <X className="w-5 h-5 stroke-[2]" />
              </div>
            ) : (
              <div className="w-8 h-8 flex items-center justify-center">
                <Menu className="w-5 h-5 stroke-[2]" />
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            variants={mobileMenuVariant}
            initial="hidden"
            animate="visible"
            exit="exit"
            className="md:hidden overflow-hidden border-t border-[var(--rgb-rule)] bg-[var(--surface)]/95 backdrop-blur-md p-4 space-y-3"
          >
          <div className="space-y-2 font-medium">
            {isAuthenticated && user ? (
              <div className="p-3 bg-[var(--rgb-panel)] rounded-none border border-[var(--rgb-rule)] space-y-2 mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-none bg-[var(--black)] text-white flex items-center justify-center font-bold text-sm uppercase border border-[var(--rgb-rule)] overflow-hidden shrink-0">
                    {user.avatarUrl ? (
                      <img
                        src={user.avatarUrl}
                        alt={user.name || user.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      (user.name || user.username || 'U').slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">
                      {user.name || user.username}
                    </p>
                    <p className="text-xs font-mono text-[var(--rgb-muted)] truncate">
                      @{user.username || user.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-[var(--rgb-rule)]">
                  <Link
                    to="/dashboard"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-none text-sm font-medium text-white bg-[var(--black)] border border-[var(--rgb-rule)] hover:border-[var(--cyan)] transition-colors duration-200"
                  >
                    <LayoutDashboard className="w-4 h-4 text-[var(--cyan)]" />
                    <span>Account Dashboard</span>
                  </Link>

                  {user?.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-none text-sm font-medium text-white bg-[var(--black)] border border-[var(--rgb-rule)] hover:border-[var(--magenta)]"
                    >
                      <ShieldCheck className="w-4 h-4 text-[var(--magenta)]" />
                      <span>Admin Console</span>
                    </Link>
                  )}

                  <button
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      logout();
                    }}
                    className="flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-none text-sm font-bold text-[var(--red)] bg-[var(--black)] border border-[var(--red)] hover:bg-[var(--red)]/15 transition-colors duration-200 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="pb-2 flex gap-2">
                <Link
                  to="/login"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="button button--outline flex-1 !py-2 text-center text-xs"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="button flex-1 !py-2 text-center text-xs"
                >
                  Sign Up
                </Link>
              </div>
            )}

            {PRIMARY_NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => handleNavClick(item.hash)}
                className={`flex items-center justify-between px-4 py-2.5 rounded-none border text-xs font-mono uppercase tracking-widest font-bold transition-colors duration-200 ${
                  isNavItemActive(item.to, item.hash)
                    ? 'bg-white text-[var(--black)] border-white'
                    : 'bg-[var(--rgb-panel)] text-white border-[var(--rgb-rule)] hover:border-[var(--cyan)]'
                }`}
              >
                <span>{item.label}</span>
              </Link>
            ))}

            <Link
              to="/reviews"
              onClick={() => setIsMobileMenuOpen(false)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-none border text-xs font-mono uppercase tracking-widest font-bold transition-colors duration-200 ${
                location.pathname.startsWith('/reviews')
                  ? 'bg-white text-[var(--black)] border-white'
                  : 'bg-[var(--rgb-panel)] text-white border-[var(--rgb-rule)] hover:border-[var(--cyan)]'
              }`}
            >
              <Star className="w-4 h-4" />
              <span>Ratings</span>
            </Link>
          </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
