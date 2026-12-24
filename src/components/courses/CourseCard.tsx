'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Clock,
  CodeXml,
  Palette,
  UserRound,
} from 'lucide-react';
import type { Course } from '@/types/course';

interface CourseCardProps {
  course: Course;
}

export default function CourseCard({ course }: CourseCardProps) {
  const [imageError, setImageError] = useState(false);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      {/* Course Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        {course.imageUrl && !imageError ? (
          <Image
            src={course.imageUrl}
            alt={course.title}
            fill
            unoptimized
            onError={() => setImageError(true)}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full items-center justify-center ${
              course.category === 'Design'
                ? 'bg-linear-to-br from-orange-100 to-amber-200'
                : course.category === 'Programming'
                  ? 'bg-linear-to-br from-emerald-100 to-teal-200'
                  : 'bg-linear-to-br from-indigo-100 to-violet-200'
            }`}
          >
            <div className="rounded-2xl bg-white/80 p-5 shadow-sm transition-transform duration-300 group-hover:scale-110">
              {course.category === 'Design' ? (
                <Palette size={48} className="text-orange-500" />
              ) : course.category === 'Programming' ? (
                <CodeXml size={48} className="text-emerald-600" />
              ) : (
                <BookOpen size={48} className="text-primary" />
              )}
            </div>
          </div>
        )}

        {/* Category */}
        <span className="absolute top-4 left-4 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-primary shadow-sm">
          {course.category}
        </span>
      </div>

      {/* Course Information */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-2 text-xl font-bold text-heading transition-colors group-hover:text-primary md:min-h-14">
          {course.title}
        </h3>

        <p className="mt-3 line-clamp-2 text-sm leading-6 text-muted md:min-h-12">
          {course.description}
        </p>

        {/* Instructor and Duration */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
          <div className="flex items-center gap-2">
            <UserRound size={16} />
            <span>{course.instructor.name}</span>
          </div>

          <div className="flex items-center gap-2">
            <Clock size={16} />
            <span>{course.duration}</span>
          </div>
        </div>

        {/* Price and Details */}
        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-border pt-5">
            <span className="text-2xl font-bold text-primary">
              ৳{course.price.toLocaleString('en-US')}
            </span>

            <Link
              href={`/courses/${course.id}`}
              className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              View Details
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}