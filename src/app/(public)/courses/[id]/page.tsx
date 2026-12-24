'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  BookOpen,
  Clock,
  UserRound,
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  FolderOpen,
} from 'lucide-react';
import type { Course } from '@/types/course';

export default function CourseDetailsPage() {
  const { id } = useParams<{ id: string }>();

  const [imageError, setImageError] = useState(false);

  const {
    data: course,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ['course', id],

    queryFn: async (): Promise<Course | null> => {
      const response = await fetch(`/api/courses/${id}`);

      const result = await response.json();

      if (response.status === 404 || response.status === 400) {
        return null;
      }

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load course');
      }

      return result.data;
    },
  });

  // Loading State
  if (isPending) {
    return (
      <div className="container animate-pulse py-16">
        <div className="mb-8 h-6 w-40 rounded bg-slate-200" />

        <div className="grid gap-8 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <div className="aspect-video rounded-2xl bg-slate-200" />
            <div className="h-8 w-3/4 rounded bg-slate-200" />
            <div className="h-5 rounded bg-slate-200" />
            <div className="h-5 w-2/3 rounded bg-slate-200" />
          </div>

          <div className="h-96 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="container py-24 text-center">
        <h2 className="text-xl font-semibold text-danger">
          Failed to load course details.
        </h2>

        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Course Not Found
  if (!course) {
    return (
      <div className="container py-24 text-center">
        <BookOpen size={56} className="mx-auto text-muted" />

        <h1 className="mt-5 text-3xl font-bold text-heading">
          Course Not Found
        </h1>

        <p className="mt-3 text-muted">
          The course you are looking for is unavailable.
        </p>

        <Link
          href="/courses"
          className="mt-6 inline-block font-semibold text-primary"
        >
          Browse Courses
        </Link>
      </div>
    );
  }

  return (
    <section className="container py-10 lg:py-14">
      {/* Back Button */}
      <Link
        href="/courses"
        className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-muted hover:text-primary"
      >
        <ArrowLeft size={18} />
        Back to Courses
      </Link>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        {/* Left Content */}
        <div className="space-y-8 lg:col-span-2">
          {/* Course Thumbnail */}
          <div className="relative aspect-video overflow-hidden rounded-2xl">
            {course.imageUrl && !imageError ? (
              <Image
                src={course.imageUrl}
                alt={course.title}
                fill
                unoptimized
                onError={() => setImageError(true)}
                className="object-cover"
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-5 bg-linear-to-br from-indigo-500 to-violet-700">
                <div className="rounded-3xl bg-white/15 p-6">
                  <GraduationCap
                    size={72}
                    className="text-white"
                  />
                </div>

                <span className="text-xl font-semibold text-white">
                  {course.category}
                </span>
              </div>
            )}
          </div>

          {/* Course Information */}
          <div>
            <span className="rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-primary">
              {course.category}
            </span>

            <h1 className="mt-5 text-3xl leading-tight font-bold text-heading md:text-4xl">
              {course.title}
            </h1>

            <div className="mt-5 flex flex-wrap gap-6 text-sm text-muted">
              <div className="flex items-center gap-2">
                <UserRound size={18} />
                {course.instructor.name}
              </div>

              <div className="flex items-center gap-2">
                <Clock size={18} />
                {course.duration}
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <h2 className="mb-4 text-xl font-bold text-heading">
              About This Course
            </h2>

            <p className="leading-8 whitespace-pre-line text-muted">
              {course.description}
            </p>
          </div>

          {/* Instructor */}
          <div className="rounded-2xl border border-border bg-white p-6">
            <h2 className="mb-5 text-xl font-bold text-heading">
              Meet Your Instructor
            </h2>

            <div className="flex items-center gap-4">
              <div className="flex size-14 items-center justify-center rounded-full bg-indigo-100 text-xl font-bold text-primary">
                {course.instructor.name.charAt(0).toUpperCase()}
              </div>

              <div>
                <h3 className="font-semibold text-heading">
                  {course.instructor.name}
                </h3>

                <p className="mt-1 text-sm text-muted">
                  Course Instructor
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Content */}
        <aside className="rounded-2xl border border-border bg-white p-6 shadow-sm lg:sticky lg:top-24">
          <p className="text-sm font-medium text-muted">
            Course Price
          </p>

          <h2 className="mt-2 text-4xl font-bold text-primary">
            ৳{course.price.toLocaleString('en-US')}
          </h2>

          <div className="my-6 space-y-5 border-y border-border py-6">
            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-muted">
                <Clock size={18} />
                Duration
              </span>

              <span className="text-sm font-semibold">
                {course.duration}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-muted">
                <FolderOpen size={18} />
                Category
              </span>

              <span className="text-right text-sm font-semibold">
                {course.category}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-sm text-muted">
                <UserRound size={18} />
                Instructor
              </span>

              <span className="text-right text-sm font-semibold">
                {course.instructor.name}
              </span>
            </div>
          </div>

          {/* Enrollment Button */}
          <Link
            href={`/checkout/${course.id}`}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
          >
            Enroll Now
            <ArrowRight size={19} />
          </Link>

          <div className="mt-5 flex items-center justify-center gap-2 text-sm text-muted">
            <ShieldCheck size={18} className="text-success" />
            Secure payment via SSLCommerz
          </div>
        </aside>
      </div>
    </section>
  );
}