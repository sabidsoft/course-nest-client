'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  GraduationCap,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef<HTMLDivElement>(null);

  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { user, isPending, isError } = useAuth();

  // Close dropdown on outside click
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
        setProfileOpen(false);
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Logout
  const logoutMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Logout failed');
      }
    },

    onSuccess: () => {
      queryClient.setQueryData(['auth-user'], null);

      queryClient.removeQueries({
        type: 'inactive',
      });

      setProfileOpen(false);
      setIsOpen(false);

      router.replace('/');
    },
  });

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-white">
      <nav className="container flex h-18 items-center justify-between">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2"
          onClick={() => setIsOpen(false)}
        >
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
            <GraduationCap size={26} />
          </div>

          <span className="text-2xl font-bold tracking-tight text-heading">
            Course<span className="text-primary">Nest</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-8 md:flex">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              aria-current={pathname === link.href ? 'page' : undefined}
              className={`text-sm font-semibold transition-colors hover:text-primary ${
                pathname === link.href
                  ? 'text-primary'
                  : 'text-secondary'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* Desktop Authentication */}
        <div className="hidden items-center gap-6 md:flex">
          {isPending ? (
            <div className="h-10 w-36 animate-pulse rounded-lg bg-slate-200" />
          ) : isError ? (
            <span className="text-sm text-danger">
              Unable to load profile
            </span>
          ) : user ? (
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
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-primary">
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <div className="text-left">
                  <p className="max-w-36 truncate text-sm font-semibold text-heading">
                    {user.name}
                  </p>

                  <p className="text-xs text-muted capitalize">
                    {user.role.toLowerCase()}
                  </p>
                </div>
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
                <div className="border-b border-border px-3 py-3">
                  <p className="truncate font-semibold text-heading">
                    {user.name}
                  </p>

                  <p className="mt-1 truncate text-sm text-muted">
                    {user.email}
                  </p>
                </div>

                <Link
                  href="/dashboard"
                  onClick={() => setProfileOpen(false)}
                  className="mt-2 flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors hover:bg-indigo-50 hover:text-primary"
                >
                  <LayoutDashboard size={18} />
                  Dashboard
                </Link>

                <button
                  type="button"
                  disabled={logoutMutation.isPending}
                  onClick={() => logoutMutation.mutate()}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-danger transition-colors hover:bg-red-50 disabled:opacity-50"
                >
                  <LogOut size={18} />

                  {logoutMutation.isPending
                    ? 'Logging out...'
                    : 'Logout'}
                </button>

                {logoutMutation.isError && (
                  <p className="px-3 py-2 text-sm text-danger">
                    {logoutMutation.error.message}
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-semibold text-secondary transition-colors hover:text-primary"
              >
                Login
              </Link>

              <Link
                href="/register"
                className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
              >
                Get Started
              </Link>
            </>
          )}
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
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                className={`text-sm font-semibold ${
                  pathname === link.href
                    ? 'text-primary'
                    : 'text-secondary'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col gap-4 border-t border-border pt-5">
              {isPending ? (
                <div className="h-10 animate-pulse rounded-lg bg-slate-200" />
              ) : isError ? (
                <p className="text-sm text-danger">
                  Unable to load profile
                </p>
              ) : user ? (
                <>
                  <div className="flex items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-primary">
                      {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                      <p className="text-sm font-semibold">
                        {user.name}
                      </p>

                      <p className="text-xs text-muted capitalize">
                        {user.role.toLowerCase()}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/dashboard"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-2 text-sm font-semibold"
                  >
                    <LayoutDashboard size={18} />
                    Dashboard
                  </Link>

                  <button
                    type="button"
                    disabled={logoutMutation.isPending}
                    onClick={() => logoutMutation.mutate()}
                    className="flex items-center gap-2 text-sm font-semibold text-danger disabled:opacity-50"
                  >
                    <LogOut size={18} />

                    {logoutMutation.isPending
                      ? 'Logging out...'
                      : 'Logout'}
                  </button>

                  {logoutMutation.isError && (
                    <p className="text-sm text-danger">
                      {logoutMutation.error.message}
                    </p>
                  )}
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg border border-border py-3 text-center text-sm font-semibold"
                  >
                    Login
                  </Link>

                  <Link
                    href="/register"
                    onClick={() => setIsOpen(false)}
                    className="rounded-lg bg-primary py-3 text-center text-sm font-semibold text-white hover:bg-primary-hover"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}