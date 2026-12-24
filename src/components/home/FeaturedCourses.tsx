'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight, BookOpen } from 'lucide-react';
import CourseCard from '@/components/courses/CourseCard';
import type { Course } from '@/types/course';

export default function FeaturedCourses() {
  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['featured-courses'],

    queryFn: async (): Promise<Course[]> => {
      const response = await fetch('/api/courses?limit=6');

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load courses');
      }

      return result.data.courses;
    },
  });

  return (
    <section className="bg-white py-16 lg:py-24">
      <div className="container">
        {/* Section Header */}
        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="text-sm font-semibold tracking-wider text-primary uppercase">
              Explore Courses
            </span>

            <h2 className="mt-2 text-3xl font-bold text-heading md:text-4xl">
              Featured Courses
            </h2>

            <p className="mt-3 text-muted">
              Discover new skills and find your next learning opportunity.
            </p>
          </div>

          <Link
            href="/courses"
            className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary-hover"
          >
            View All Courses
            <ArrowRight size={18} />
          </Link>
        </div>

        {/* Loading State */}
        {isPending && (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl border border-border"
              >
                <div className="aspect-video bg-slate-200" />

                <div className="space-y-4 p-5">
                  <div className="h-6 w-3/4 rounded bg-slate-200" />
                  <div className="h-4 rounded bg-slate-200" />
                  <div className="h-4 w-2/3 rounded bg-slate-200" />
                  <div className="h-10 rounded bg-slate-200" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error State */}
        {isError && (
          <div className="py-12 text-center">
            <p className="font-medium text-danger">
              Failed to load courses. Please try again.
            </p>

            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Try Again
            </button>
          </div>
        )}

        {/* Empty State */}
        {data?.length === 0 && (
          <div className="py-12 text-center">
            <BookOpen className="mx-auto text-muted" size={48} />

            <h3 className="mt-4 text-xl font-semibold text-heading">
              No courses available
            </h3>

            <p className="mt-2 text-muted">
              Check back later for new courses.
            </p>
          </div>
        )}

        {/* Course List */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data?.map((course) => (
            <CourseCard key={course.id} course={course} />
          ))}
        </div>
      </div>
    </section>
  );
}