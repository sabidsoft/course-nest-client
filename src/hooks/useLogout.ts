'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useLogout() {
  const router = useRouter();
  const pathname = usePathname();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Logout failed. Please try again.'
        );
      }
    },

    onSuccess: () => {
      if (pathname.startsWith('/dashboard')) {
        queryClient.clear();
      } else {
        queryClient.setQueryData(['auth-user'], null);
        queryClient.removeQueries({ type: 'inactive' });
      }

      toast.success('Logged out successfully');

      router.replace('/');
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });
}