'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import ConfirmModal, {
  type Confirmation,
} from '@/components/shared/ConfirmModal';

interface Enrollment {
  id: string;

  student: {
    name: string;
    email: string;
  };

  course: {
    title: string;
  };

  status: 'PAID' | 'COMPLETED';
  createdAt: string;
}

export default function EnrolledStudentsPage() {
  const { user } = useAuth();
  const client = useQueryClient();

  const [search, setSearch] = useState('');

  const [confirmation, setConfirmation] =
    useState<Confirmation | null>(null);

  // Get Enrolled Students
  const enrollments = useQuery({
    queryKey: ['instructor-students', user?.id],

    enabled: user?.role === 'INSTRUCTOR',

    queryFn: async (): Promise<Enrollment[]> => {
      const response = await fetch(
        '/api/enrollments/instructor',
        {
          credentials: 'include',
          cache: 'no-store',
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Could not load students.'
        );
      }

      return result.data;
    },
  });

  // Complete Enrollment
  const complete = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(
        `/api/enrollments/${id}/complete`,
        {
          method: 'PATCH',
          credentials: 'include',
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message ||
            'Could not complete enrollment.'
        );
      }
    },

    onSuccess: async () => {
      toast.success('Enrollment marked as completed.');

      client.invalidateQueries({
        queryKey: ['instructor-dashboard'],
      });

      await client.invalidateQueries({
        queryKey: ['instructor-students'],
      });
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Loading State
  if (enrollments.isPending) {
    return <p role="status">Loading students...</p>;
  }

  // Error State
  if (enrollments.isError) {
    return (
      <div role="alert">
        <p className="text-danger">
          {enrollments.error.message}
        </p>

        <button
          className="mt-3 text-primary"
          onClick={() => enrollments.refetch()}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Search Students
  const keyword = search.trim().toLowerCase();

  const rows = enrollments.data.filter(
    ({ student, course }) =>
      [student.name, student.email, course.title].some(
        (text) => text.toLowerCase().includes(keyword)
      )
  );

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">
        Enrolled Students
      </h2>

      {/* Search */}
      <input
        type="search"
        aria-label="Search students or courses"
        placeholder="Search by name, email or course"
        value={search}
        onChange={(event) =>
          setSearch(event.target.value)
        }
        className="w-full max-w-md rounded-lg border border-border bg-white p-3 text-sm focus:outline-primary"
      />

      {/* Student List */}
      <div className="divide-y divide-border rounded-2xl border border-border bg-white">
        {rows.length === 0 && (
          <p className="px-4 py-12 text-center text-muted">
            {keyword
              ? 'No matching enrollments.'
              : 'No confirmed enrollments yet.'}
          </p>
        )}

        {rows.map((row) => (
          <article
            key={row.id}
            className="grid items-center gap-4 p-5 text-sm xl:grid-cols-3"
          >
            {/* Student Information */}
            <div className="wrap-anywhere">
              <h3 className="font-semibold">
                {row.student.name}
              </h3>

              <p className="mt-1 text-muted">
                {row.student.email}
              </p>
            </div>

            {/* Course Information */}
            <div className="wrap-anywhere">
              <p className="font-semibold">
                {row.course.title}
              </p>

              <p className="mt-1 text-muted">
                Enrolled{' '}
                {new Date(
                  row.createdAt
                ).toLocaleDateString('en-GB')}
              </p>
            </div>

            {/* Enrollment Actions */}
            <div className="flex flex-wrap items-center gap-3 xl:justify-end">
              {row.status === 'PAID' ? (
                <>
                  <span className="font-semibold text-success">
                    Paid
                  </span>

                  <button
                    disabled={complete.isPending}
                    className="rounded-lg bg-primary px-4 py-2 text-white hover:bg-primary-hover disabled:opacity-50"
                    onClick={() => {
                      setConfirmation({
                        title: 'Mark course as completed?',

                        message: `Mark "${row.course.title}" complete for ${row.student.name}? This cannot be undone.`,

                        confirmText: 'Mark completed',

                        onConfirm: () => {
                          complete.mutate(row.id);
                        },
                      });
                    }}
                  >
                    {complete.isPending &&
                    complete.variables === row.id
                      ? 'Saving...'
                      : 'Mark Completed'}
                  </button>
                </>
              ) : (
                <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-primary">
                  Completed
                </span>
              )}
            </div>
          </article>
        ))}
      </div>

      {/* Confirmation Modal */}
      {confirmation && (
        <ConfirmModal
          action={confirmation}
          onClose={() => setConfirmation(null)}
        />
      )}
    </section>
  );
}