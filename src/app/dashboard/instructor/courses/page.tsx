'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/hooks/useAuth';
import CourseForm from '@/components/courses/CourseForm';
import type { Course } from '@/types/course';

type MyCourse = Omit<Course, 'instructor'>;

export default function MyCoursesPage() {
  const { user } = useAuth();
  const client = useQueryClient();
  const [editing, setEditing] = useState<MyCourse | null>(null);

  const courses = useQuery({
    queryKey: ['my-courses', user?.id],
    enabled: user?.role === 'INSTRUCTOR',
    queryFn: async (): Promise<MyCourse[]> => {
      const response = await fetch('/api/courses/mine', { cache: 'no-store' });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Could not load courses.');
      return result.data;
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch('/api/courses/' + id, { method: 'DELETE' });
      const result = await response.json();
      if (!response.ok || !result.success)
        throw new Error(result.message || 'Could not delete course.');
    },
    onSuccess: async () => {
      for (const key of [
        'courses',
        'featured-courses',
        'course',
        'instructor-dashboard',
      ]) {
        client.invalidateQueries({ queryKey: [key] });
      }
      await client.invalidateQueries({ queryKey: ['my-courses'] });
    },
  });

  if (courses.isPending) return <p role="status">Loading courses...</p>;
  if (courses.isError)
    return (
      <div role="alert">
        <p className="text-danger">{courses.error.message}</p>
        <button className="mt-3 text-primary" onClick={() => courses.refetch()}>
          Try Again
        </button>
      </div>
    );

  if (editing)
    return (
      <section className="mx-auto max-w-4xl">
        <h2 className="mb-6 text-3xl font-bold">Edit Course</h2>
        <CourseForm course={editing} onClose={() => setEditing(null)} />
      </section>
    );

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">
          My Courses ({courses.data.length})
        </h2>
        <Link
          href="/dashboard/instructor/add-course"
          className="rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white"
        >
          + Add Course
        </Link>
      </div>
      {remove.error && (
        <p role="alert" className="text-danger">
          {remove.error.message}
        </p>
      )}
      {remove.isSuccess && (
        <p role="status" className="text-success">
          Course deleted.
        </p>
      )}
      {courses.data.length === 0 && (
        <p className="py-10 text-center text-muted">
          Create your first course to get started.
        </p>
      )}

      <div className="grid gap-5 xl:grid-cols-2">
        {courses.data.map((course) => (
          <article
            key={course.id}
            className="flex min-w-0 flex-col rounded-2xl border border-border bg-white p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
              <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-primary">
                {course.category}
              </span>
              <span className="text-muted">{course.duration}</span>
            </div>
            <Link
              href={'/courses/' + course.id}
              className="mt-4 text-xl font-bold wrap-anywhere hover:text-primary"
            >
              {course.title}
            </Link>
            <p className="mt-2 mb-5 line-clamp-2 text-sm leading-6 wrap-anywhere text-muted">
              {course.description}
            </p>
            <div className="mt-auto flex flex-wrap items-center gap-4 border-t border-border pt-4 text-sm font-semibold">
              <span className="mr-auto text-lg">
                ৳{course.price.toLocaleString('en-US')}
              </span>
              <button
                className="text-primary"
                disabled={remove.isPending}
                onClick={() => {
                  remove.reset();
                  setEditing(course);
                }}
              >
                Edit
              </button>
              <button
                className="text-danger"
                disabled={remove.isPending}
                onClick={() => {
                  if (
                    window.confirm('Delete "' + course.title + '" permanently?')
                  )
                    remove.mutate(course.id);
                }}
              >
                {remove.isPending && remove.variables === course.id
                  ? 'Deleting...'
                  : 'Delete'}
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
