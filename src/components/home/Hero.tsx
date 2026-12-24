'use client';

import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import {
  ArrowRight,
  BookOpen,
  CodeXml,
  GraduationCap,
  Palette,
  CheckCircle2,
} from 'lucide-react';

const categories = [
  {
    title: 'Web Development',
    description: 'Build modern websites',
    icon: CodeXml,
    color: 'bg-indigo-100 text-indigo-600',
  },
  {
    title: 'Design',
    description: 'Design better experiences',
    icon: Palette,
    color: 'bg-orange-100 text-orange-600',
  },
  {
    title: 'Programming',
    description: 'Improve problem-solving skills',
    icon: BookOpen,
    color: 'bg-emerald-100 text-emerald-600',
  },
];

export default function Hero() {
  const { user, isPending } = useAuth();

  return (
    <section className="overflow-hidden bg-linear-to-br from-indigo-50 via-white to-indigo-50">
      <div className="container grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-24">
        {/* Left Content */}
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-indigo-100 px-4 py-2 text-sm font-medium text-primary">
            <GraduationCap size={18} />
            Learn without limits
          </div>

          <h1 className="mt-6 text-4xl leading-tight font-bold tracking-tight text-heading sm:text-5xl lg:text-6xl">
            Learn new skills.
            <br />
            Build your
            <span className="text-primary"> future.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-muted sm:text-lg">
            Explore practical courses, learn from experienced
            instructors, and develop the skills you need to
            grow your career.
          </p>

          <div className="mt-8 flex flex-col gap-4 sm:flex-row">
            <Link
              href="/courses"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
            >
              Explore Courses
              <ArrowRight size={18} />
            </Link>

            <Link
              href={
                user
                  ? '/dashboard'
                  : isPending
                    ? '#featured'
                    : '/register'
              }
              className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-6 py-4 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
            >
              {user
                ? 'My Dashboard'
                : isPending
                  ? 'Featured Courses'
                  : 'Create Account'}
            </Link>
          </div>

          <div className="mt-8 flex flex-wrap gap-5 text-sm text-muted">
            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-success" />
              Expert instructors
            </span>

            <span className="flex items-center gap-2">
              <CheckCircle2 size={17} className="text-success" />
              Secure payments
            </span>
          </div>
        </div>

        {/* Right Content */}
        <div className="relative mx-auto w-full max-w-lg">
          <div className="absolute inset-0 rotate-6 rounded-3xl bg-indigo-200" />

          <div className="relative rounded-3xl bg-primary p-4 shadow-xl sm:p-9">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-100">
                  Explore by subject
                </p>

                <h2 className="mt-1 text-2xl font-bold text-white">
                  Browse Categories
                </h2>
              </div>

              <div className="rounded-2xl bg-white/15 p-3 text-white">
                <GraduationCap size={32} />
              </div>
            </div>

            <div className="space-y-4">
              {categories.map((category) => (
                <Link
                  key={category.title}
                  href={`/courses?category=${encodeURIComponent(category.title)}`}
                  className="group flex items-center gap-3 rounded-2xl bg-white p-4 transition-colors hover:bg-indigo-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <div className={`rounded-xl p-3 ${category.color}`}>
                    <category.icon size={24} />
                  </div>

                  <div>
                    <h3 className="text-sm font-bold text-heading sm:text-base">
                      {category.title}
                    </h3>

                    <p className="mt-1 text-xs text-muted sm:text-sm">
                      {category.description}
                    </p>
                  </div>

                  <ArrowRight
                    size={18}
                    className="ml-auto shrink-0 text-primary transition-transform group-hover:translate-x-1"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}