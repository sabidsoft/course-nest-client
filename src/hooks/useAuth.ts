'use client';

import { useQuery } from '@tanstack/react-query';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'STUDENT' | 'INSTRUCTOR' | 'ADMIN';
  isBlocked: boolean;
}

export function useAuth() {
  const { data, isPending, isError } = useQuery({
    queryKey: ['auth-user'],

    queryFn: async (): Promise<User | null> => {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (response.status === 401 || response.status === 403) {
        return null;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error('Failed to load user');
      }

      return result.data;
    },

    retry: false,
  });

  return {
    user: data,
    isPending,
    isError,
  };
}