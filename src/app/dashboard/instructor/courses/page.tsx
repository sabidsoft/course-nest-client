'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import Link from 'next/link';
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import CourseForm from '@/components/courses/CourseForm';
import ConfirmModal, {
  type Confirmation,
} from '@/components/shared/ConfirmModal';
import type { Course } from '@/types/course';

type MyCourse = Omit<Course, 'instructor'>;

export default function MyCoursesPage() {
  const { user } = useAuth();
  const client = useQueryClient();

  const [editing, setEditing] = useState<MyCourse | null>(
    null
  );

  const [confirmation, setConfirmation] =
    useState<Confirmation | null>(null);

  // Get Instructor Courses
  const courses = useQuery({
    queryKey: ['my-courses', user?.id],

    enabled: user?.role === 'INSTRUCTOR',

    queryFn: async (): Promise<MyCourse[]> => {
      const response = await fetch('/api/courses/mine', {
        credentials: 'include',
        cache: 'no-store',
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Could not load courses.'
        );
      }

      return result.data;
    },
  });

  // Delete Course
  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch('/api/courses/' + id, {
        method: 'DELETE',
        credentials: 'include',
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Could not delete course.'
        );
      }
    },

    onSuccess: async () => {
      toast.success('Course deleted successfully');

      for (const key of [
        'courses',
        'featured-courses',
        'course',
        'checkout-course',
        'instructor-dashboard',
      ]) {
        client.invalidateQueries({
          queryKey: [key],
        });
      }

      await client.invalidateQueries({
        queryKey: ['my-courses'],
      });
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Loading State
  if (courses.isPending) {
    return <p role="status">Loading courses...</p>;
  }

  // Error State
  if (courses.isError) {
    return (
      <div role="alert">
        <p className="text-danger">
          {courses.error.message}
        </p>

        <button
          className="mt-3 text-primary"
          onClick={() => courses.refetch()}
        >
          Try Again
        </button>
      </div>
    );
  }

  // Edit Course
  if (editing) {
    return (
      <section className="mx-auto max-w-4xl">
        <h2 className="mb-6 text-3xl font-bold">
          Edit Course
        </h2>

        <CourseForm
          course={editing}
          onClose={() => setEditing(null)}
        />
      </section>
    );
  }

  return (
    <section className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">
          My Courses ({courses.data.length})
        </h2>

        <Link
          href="/dashboard/instructor/add-course"
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          + Add Course
        </Link>
      </div>

      {/* Empty State */}
      {courses.data.length === 0 && (
        <p className="py-10 text-center text-muted">
          Create your first course to get started.
        </p>
      )}

      {/* Course List */}
      <div className="grid gap-5 xl:grid-cols-2">
        {courses.data.map((course) => (
          <article
            key={course.id}
            className="flex min-w-0 flex-col rounded-2xl border border-border bg-white p-6"
          >
            {/* Category and Duration */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-primary">
                {course.category}
              </span>

              <span className="text-muted">
                {course.duration}
              </span>
            </div>

            {/* Course Title */}
            <Link
              href={'/courses/' + course.id}
              className="mt-4 text-xl font-bold wrap-anywhere hover:text-primary"
            >
              {course.title}
            </Link>

            {/* Description */}
            <p className="mt-2 mb-5 line-clamp-2 text-sm leading-6 wrap-anywhere text-muted">
              {course.description}
            </p>

            {/* Course Actions */}
            <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm font-semibold">
              <span className="mr-auto text-lg">
                ৳{course.price.toLocaleString('en-US')}
              </span>

              {/* Edit Button */}
              <button
                type="button"
                className="text-primary"
                disabled={remove.isPending}
                onClick={() => setEditing(course)}
              >
                Edit
              </button>

              {/* Delete Button */}
              <button
                type="button"
                className="text-danger"
                disabled={remove.isPending}
                onClick={() => {
                  setConfirmation({
                    title: 'Delete course?',
                    message: `Delete "${course.title}" permanently?`,
                    confirmText: 'Delete course',
                    danger: true,

                    onConfirm: () => {
                      remove.mutate(course.id);
                    },
                  });
                }}
              >
                {remove.isPending &&
                remove.variables === course.id
                  ? 'Deleting...'
                  : 'Delete'}
              </button>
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