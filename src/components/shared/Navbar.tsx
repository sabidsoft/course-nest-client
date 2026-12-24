'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useLogout } from '@/hooks/useLogout';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
];

export default function Navbar() {
  const pathname = usePathname();

  const { user, isPending, isError } = useAuth();
  const logout = useLogout();

  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  function closeMenus() {
    setIsOpen(false);
    setProfileOpen(false);
  }

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        profileRef.current &&
        !profileRef.current.contains(event.target as Node)
      ) {
        setProfileOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeMenus();
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Navigation Links
  const links = navLinks.map((link) => {
    const active =
      pathname === link.href ||
      pathname.startsWith(link.href + '/');

    return (
      <Link
        key={link.href}
        href={link.href}
        onClick={closeMenus}
        aria-current={active ? 'page' : undefined}
        className={`text-sm font-semibold transition-colors hover:text-primary ${
          active ? 'text-primary' : 'text-secondary'
        }`}
      >
        {link.label}
      </Link>
    );
  });

  // User Profile
  const profile = user && (
    <>
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-primary">
        {user.name.charAt(0).toUpperCase()}
      </span>

      <span className="min-w-0 text-left">
        <span className="block max-w-40 truncate text-sm font-semibold text-heading">
          {user.name}
        </span>

        <span className="block text-xs text-muted capitalize">
          {user.role.toLowerCase()}
        </span>
      </span>
    </>
  );

  // Dashboard and Logout
  const accountActions = (
    <>
      <Link
        href="/dashboard"
        onClick={closeMenus}
        className="flex items-center gap-3 rounded-lg p-3 text-sm font-medium hover:bg-indigo-50 hover:text-primary"
      >
        <LayoutDashboard size={18} />
        Dashboard
      </Link>

      <button
        type="button"
        disabled={logout.isPending}
        onClick={() =>
          logout.mutate(undefined, {
            onSuccess: closeMenus,
          })
        }
        className="flex w-full items-center gap-3 rounded-lg p-3 text-sm font-medium text-danger hover:bg-red-50 disabled:opacity-50"
      >
        <LogOut size={18} />

        {logout.isPending ? 'Logging out...' : 'Logout'}
      </button>
    </>
  );

  // Guest Navigation
  const guestLinks = (
    <>
      <Link
        href="/login"
        onClick={closeMenus}
        className="rounded-lg border border-border py-3 text-center text-sm font-semibold hover:text-primary md:border-0"
      >
        Login
      </Link>

      <Link
        href="/register"
        onClick={closeMenus}
        className="rounded-lg bg-primary px-5 py-3 text-center text-sm font-semibold text-white hover:bg-primary-hover"
      >
        Get Started
      </Link>
    </>
  );

  // Authentication Loading and Error
  const authStatus = isPending ? (
    <div className="h-10 w-36 animate-pulse rounded-lg bg-slate-200" />
  ) : isError ? (
    <span className="text-sm text-danger">
      Unable to load profile
    </span>
  ) : null;

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <nav className="container flex h-18 items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          onClick={closeMenus}
          className="flex items-center gap-2"
        >
          <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
            <GraduationCap size={26} />
          </span>

          <span className="text-2xl font-bold tracking-tight text-heading">
            Course<span className="text-primary">Nest</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {links}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-6 md:flex">
          {authStatus ||
            (user ? (
              <div ref={profileRef} className="relative">
                {/* Profile Button */}
                <button
                  type="button"
                  onClick={() => setProfileOpen(!profileOpen)}
                  aria-expanded={profileOpen}
                  aria-controls="profile-dropdown"
                  className={`flex items-center gap-3 rounded-xl px-3 py-2 transition-colors duration-200 hover:bg-indigo-50 ${
                    profileOpen ? 'bg-indigo-50' : ''
                  }`}
                >
                  {profile}
                </button>

                {/* Profile Dropdown */}
                <div
                  id="profile-dropdown"
                  className={`absolute right-0 mt-3 w-60 origin-top-right rounded-xl border border-border bg-white p-2 shadow-lg transition-all duration-200 ${
                    profileOpen
                      ? 'visible translate-y-0 scale-100 opacity-100'
                      : 'invisible -translate-y-2 scale-95 opacity-0'
                  }`}
                >
                  <div className="mb-2 border-b border-border p-3">
                    <p className="truncate font-semibold text-heading">
                      {user.name}
                    </p>

                    <p className="mt-1 truncate text-sm text-muted">
                      {user.email}
                    </p>
                  </div>

                  {accountActions}
                </div>
              </div>
            ) : (
              guestLinks
            ))}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="border-t border-border bg-white md:hidden">
          <div className="container flex flex-col gap-5 py-5">
            {links}

            <div className="flex flex-col gap-3 border-t border-border pt-5">
              {authStatus ||
                (user ? (
                  <>
                    <div className="flex items-center gap-3">
                      {profile}
                    </div>

                    {accountActions}
                  </>
                ) : (
                  guestLinks
                ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}