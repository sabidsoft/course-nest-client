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
  const { data, isPending, isError, error } = useQuery({
    queryKey: ['auth-user'],

    queryFn: async (): Promise<User | null> => {
      const response = await fetch('/api/auth/me', {
        credentials: 'include',
      });

      if (response.status === 401 || response.status === 403) {
        return null;
      }

      if (response.status === 429) {
        throw new Error('Too many requests. Please try again later.');
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load user');
      }

      return result.data;
    },

    staleTime: 60 * 1000,
    retry: false,
  });

  return {
    user: data,
    isPending,
    isError,
    error,
  };
}