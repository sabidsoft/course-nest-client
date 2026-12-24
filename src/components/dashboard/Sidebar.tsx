'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  CreditCard,
  Compass,
  PlusCircle,
  Users,
  House,
  LogOut,
  X,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const menuItems = {
  STUDENT: [
    {
      label: 'Overview',
      href: '/dashboard/student',
      icon: LayoutDashboard,
    },
    {
      label: 'My Enrollments',
      href: '/dashboard/student/enrollments',
      icon: BookOpen,
    },
    {
      label: 'Payment History',
      href: '/dashboard/student/payments',
      icon: CreditCard,
    },
    {
      label: 'Browse Courses',
      href: '/courses',
      icon: Compass,
    },
  ],

  INSTRUCTOR: [
    {
      label: 'Overview',
      href: '/dashboard/instructor',
      icon: LayoutDashboard,
    },
    {
      label: 'My Courses',
      href: '/dashboard/instructor/courses',
      icon: BookOpen,
    },
    {
      label: 'Add Course',
      href: '/dashboard/instructor/add-course',
      icon: PlusCircle,
    },
    {
      label: 'Enrolled Students',
      href: '/dashboard/instructor/students',
      icon: Users,
    },
  ],

  ADMIN: [
    {
      label: 'Overview',
      href: '/dashboard/admin',
      icon: LayoutDashboard,
    },
    {
      label: 'Manage Users',
      href: '/dashboard/admin/users',
      icon: Users,
    },
    {
      label: 'All Payments',
      href: '/dashboard/admin/payments',
      icon: CreditCard,
    },
  ],
};

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user } = useAuth();

  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();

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
      queryClient.clear();
      router.replace('/');
    },
  });

  if (!user) {
    return null;
  }

  const menus = menuItems[user.role];

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-50 flex h-dvh w-64 flex-col border-r border-border bg-white transition-transform duration-300 lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center justify-between border-b border-border px-6">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-white">
              <GraduationCap size={26} />
            </div>

            <span className="text-xl font-bold tracking-tight text-heading">
              Course<span className="text-primary">Nest</span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="text-muted lg:hidden"
          >
            <X size={22} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-4 px-4 text-xs font-semibold tracking-wider text-muted uppercase">
            {user.role} Menu
          </p>

          <nav className="space-y-2">
            {menus.map((item) => {
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onClose}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-primary text-white'
                      : 'text-muted hover:bg-indigo-50 hover:text-primary'
                  }`}
                >
                  <item.icon size={20} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Navigation */}
        <div className="space-y-2 border-t border-border p-4">
          <Link
            href="/"
            onClick={onClose}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-muted transition-colors hover:bg-indigo-50 hover:text-primary"
          >
            <House size={20} />
            Back to Home
          </Link>

          <button
            type="button"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-danger transition-colors hover:bg-red-50 disabled:opacity-50"
          >
            <LogOut size={20} />

            {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
          </button>

          {logoutMutation.isError && (
            <p className="px-4 text-sm text-danger">
              {logoutMutation.error.message}
            </p>
          )}
        </div>
      </aside>
    </>
  );
}