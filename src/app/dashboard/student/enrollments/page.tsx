'use client';

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useEnrollments } from '@/hooks/useEnrollments';
import ConfirmModal, {
  type Confirmation,
} from '@/components/shared/ConfirmModal';

export default function MyEnrollments() {
  const mine = useEnrollments();
  const queryClient = useQueryClient();

  const [confirmation, setConfirmation] =
    useState<Confirmation | null>(null);

  // Cancel or Delete Enrollment
  const update = useMutation({
    mutationFn: async ({
      id,
      cancel,
    }: {
      id: string;
      cancel: boolean;
    }) => {
      const endpoint = cancel
        ? `/api/enrollments/${id}/cancel`
        : `/api/enrollments/${id}`;

      const response = await fetch(endpoint, {
        method: cancel ? 'PATCH' : 'DELETE',
        credentials: 'include',
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Request failed'
        );
      }

      return result.message;
    },

    onSuccess: (_, action) => {
      toast.success(
        action.cancel
          ? 'Enrollment cancelled.'
          : 'Enrollment deleted.'
      );
    },

    onError: (error) => {
      toast.error(error.message);
    },

    onSettled: async () => {
      queryClient.invalidateQueries({
        queryKey: ['student-dashboard'],
      });

      await queryClient.invalidateQueries({
        queryKey: ['enrollments'],
      });
    },
  });

  // Loading State
  if (mine.isPending) {
    return <p role="status">Loading enrollments...</p>;
  }

  // Error State
  if (mine.isError) {
    return (
      <div className="py-20 text-center">
        <p className="text-danger">
          Failed to load enrollments.
        </p>

        <button
          onClick={() => mine.refetch()}
          className="mt-4 rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold sm:text-3xl">
          My Enrollments
        </h2>

        <p className="mt-2 text-sm text-muted">
          Manage your enrolled courses and payment progress.
        </p>
      </div>

      {/* Empty State */}
      {mine.data.length === 0 && (
        <div className="rounded-2xl bg-white py-16 text-center">
          <h3 className="text-xl font-semibold">
            No enrollments yet
          </h3>

          <Link
            href="/courses"
            className="mt-5 inline-block rounded-lg bg-primary px-5 py-3 text-white"
          >
            Browse Courses
          </Link>
        </div>
      )}

      {/* Enrollment List */}
      <div className="grid gap-5 xl:grid-cols-2">
        {mine.data.map((item) => (
          <article
            key={item.id}
            className="rounded-2xl border border-border bg-white p-6"
          >
            {/* Enrollment Status */}
            <span
              className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                item.status === 'PAID'
                  ? 'bg-green-100 text-green-700'
                  : item.status === 'COMPLETED'
                    ? 'bg-blue-100 text-blue-700'
                    : item.status === 'CANCELLED'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-700'
              }`}
            >
              {item.status}
            </span>

            {/* Course Title */}
            <h3 className="mt-5 text-lg font-bold text-heading">
              {item.course.title}
            </h3>

            {/* Course Price */}
            <p className="mt-3 text-xl font-bold text-primary">
              ৳{item.amount.toLocaleString('en-US')}
            </p>

            {/* Actions */}
            <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-border pt-5 text-sm font-semibold">
              <Link href={`/courses/${item.courseId}`}>
                View Course
              </Link>

              {['PENDING', 'CHECKOUT'].includes(
                item.status
              ) && (
                <Link
                  className="text-primary"
                  href={`/checkout/${item.courseId}`}
                >
                  Continue Checkout
                </Link>
              )}

              {item.payments.length > 0 && (
                <Link
                  className="text-primary"
                  href="/dashboard/student/payments"
                >
                  Payment History
                </Link>
              )}

              {/* Cancel Enrollment */}
              {item.status === 'PENDING' && (
                <button
                  className="text-danger disabled:opacity-50"
                  disabled={update.isPending}
                  onClick={() => {
                    setConfirmation({
                      title: 'Cancel enrollment?',

                      message: `Cancel your enrollment in "${item.course.title}"?`,

                      confirmText: 'Cancel enrollment',

                      cancelText: 'Keep enrollment',

                      danger: true,

                      onConfirm: () => {
                        update.mutate({
                          id: item.id,
                          cancel: true,
                        });
                      },
                    });
                  }}
                >
                  {update.isPending &&
                  update.variables?.id === item.id
                    ? 'Cancelling...'
                    : 'Cancel'}
                </button>
              )}

              {/* Delete Enrollment */}
              {item.status === 'CANCELLED' &&
                item.payments.length === 0 && (
                  <button
                    className="text-danger disabled:opacity-50"
                    disabled={update.isPending}
                    onClick={() => {
                      setConfirmation({
                        title: 'Delete enrollment?',

                        message: `Permanently delete the cancelled enrollment for "${item.course.title}"?`,

                        confirmText: 'Delete enrollment',

                        danger: true,

                        onConfirm: () => {
                          update.mutate({
                            id: item.id,
                            cancel: false,
                          });
                        },
                      });
                    }}
                  >
                    {update.isPending &&
                    update.variables?.id === item.id
                      ? 'Deleting...'
                      : 'Delete'}
                  </button>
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