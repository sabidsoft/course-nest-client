'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { GraduationCap, Menu, X } from 'lucide-react';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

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
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          className="rounded-lg p-2 hover:bg-slate-100 md:hidden"
          onClick={() => setIsOpen(!isOpen)}
          aria-label={isOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
        >
          {isOpen ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {isOpen && (
        <div
          id="mobile-menu"
          className="border-t border-border bg-white md:hidden"
        >
          <div className="container flex flex-col gap-5 py-5">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                aria-current={pathname === link.href ? 'page' : undefined}
                className={`text-sm font-semibold ${
                  pathname === link.href
                    ? 'text-primary'
                    : 'text-secondary'
                }`}
              >
                {link.label}
              </Link>
            ))}

            <div className="flex flex-col gap-3 border-t border-border pt-5">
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
            </div>
          </div>
        </div>
      )}
    </header>
  );
}