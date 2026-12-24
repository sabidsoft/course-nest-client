import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center bg-indigo-50 px-5 text-center">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xl font-bold"
        >
          <GraduationCap className="text-primary" />
          CourseNest
        </Link>

        <p className="mt-10 text-8xl font-bold text-primary">
          404
        </p>

        <h1 className="mt-5 text-3xl font-bold">
          Page not found
        </h1>

        <p className="mt-3 text-slate-600">
          Check the link or explore our courses.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-6 font-semibold">
          <Link
            href="/"
            className="rounded-lg bg-primary px-5 py-3 text-white"
          >
            Back to home
          </Link>

          <Link
            href="/courses"
            className="text-primary"
          >
            Browse courses
          </Link>
        </div>
      </div>
    </main>
  );
}