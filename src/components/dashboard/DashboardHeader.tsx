'use client';

import { Menu } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface DashboardHeaderProps {
  onMenuClick: () => void;
}

export default function DashboardHeader({
  onMenuClick,
}: DashboardHeaderProps) {
  const { user } = useAuth();

  if (!user) {
    return null;
  }

  return (
    <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-border bg-white px-4 sm:px-6 lg:px-8">
      {/* Left Content */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open sidebar"
          className="rounded-lg p-2 text-heading hover:bg-slate-100 lg:hidden"
        >
          <Menu size={24} />
        </button>

        <h1 className="text-lg font-bold text-heading capitalize sm:text-xl">
          {user.role.toLowerCase()} Dashboard
        </h1>
      </div>

      {/* User Profile */}
      <div className="flex items-center gap-3">
        <div className="hidden text-right sm:block">
          <p className="text-sm font-semibold text-heading">
            {user.name}
          </p>

          <p className="mt-0.5 text-xs text-muted capitalize">
            {user.role.toLowerCase()}
          </p>
        </div>

        <div className="flex size-11 items-center justify-center rounded-full bg-indigo-100 text-lg font-bold text-primary">
          {user.name.charAt(0).toUpperCase()}
        </div>
      </div>
    </header>
  );
}