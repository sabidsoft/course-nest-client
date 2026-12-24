import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

const quickLinks = [
  { label: 'Home', href: '/' },
  { label: 'Courses', href: '/courses' },
];

const accountLinks = [
  { label: 'Login', href: '/login' },
  { label: 'Register', href: '/register' },
  { label: 'Dashboard', href: '/dashboard' },
];

export default function Footer() {
  return (
    <footer className="bg-secondary text-white">
      <div className="container">
        <div className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="sm:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2"
            >
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary">
                <GraduationCap size={26} />
              </div>

              <span className="text-2xl font-bold tracking-tight">
                Course<span className="text-indigo-400">Nest</span>
              </span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-400">
              Learn new skills, explore expert-led courses, and
              take the next step in your career with CourseNest.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h2 className="mb-5 font-semibold">Quick Links</h2>

            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h2 className="mb-5 font-semibold">Account</h2>

            <ul className="space-y-3">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-400 transition-colors hover:text-white"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="border-t border-slate-800 py-6 text-center">
          <p className="text-sm text-slate-400">
            © {new Date().getFullYear()} CourseNest. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}