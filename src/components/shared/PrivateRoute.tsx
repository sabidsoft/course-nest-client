'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { LoaderCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface PrivateRouteProps {
  children: React.ReactNode;
  allowedRole?: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
}

export default function PrivateRoute({
  children,
  allowedRole,
}: PrivateRouteProps) {
  const { user, isPending, isError } = useAuth();

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (isPending || isError) {
      return;
    }

    if (!user) {
      const redirect = encodeURIComponent(pathname);

      router.replace(`/login?redirect=${redirect}`);
      return;
    }

    if (allowedRole && user.role !== allowedRole) {
      router.replace(`/dashboard/${user.role.toLowerCase()}`);
    }
  }, [user, isPending, isError, allowedRole, pathname, router]);

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4">
        <p className="text-danger">
          Failed to verify your account.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (isPending || !user || (allowedRole && user.role !== allowedRole)) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <LoaderCircle
          size={40}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  return <>{children}</>;
}