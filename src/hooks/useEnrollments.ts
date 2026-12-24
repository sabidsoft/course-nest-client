import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';

interface Enrollment {
  id: string;
  courseId: string;
  amount: number;
  status:
    | 'PENDING'
    | 'CHECKOUT'
    | 'PAID'
    | 'COMPLETED'
    | 'CANCELLED';

  course: {
    title: string;
  };

  payments: {
    id: string;
    amount: number;
    currency: string;
    createdAt: string;
    status: 'PENDING' | 'PAID' | 'FAILED' | 'REVIEW';
  }[];
}

export function useEnrollments() {
  const { user } = useAuth();

  return useQuery({
    queryKey: ['enrollments', user?.id],

    enabled: user?.role === 'STUDENT',

    queryFn: async (): Promise<Enrollment[]> => {
      const response = await fetch('/api/enrollments/mine', {
        credentials: 'include',
        cache: 'no-store',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load enrollments');
      }

      return result.data;
    },
  });
}