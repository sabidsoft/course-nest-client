import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  ReceiptText,
} from 'lucide-react';
import Hero from '@/components/home/Hero';
import FeaturedCourses from '@/components/home/FeaturedCourses';

const benefits = [
  {
    icon: BookOpen,
    title: 'Find a course that fits',
    text: 'Search by topic and compare course fees, duration and instructors before you enroll.',
  },
  {
    icon: CalendarDays,
    title: 'Track your learning',
    text: 'See your active and completed courses together in your student dashboard.',
  },
  {
    icon: ReceiptText,
    title: 'Check every payment',
    text: 'Review past payments and check a pending transaction before paying again.',
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero Section */}
      <Hero />

      {/* Featured Courses */}
      <div id="featured" className="scroll-mt-20">
        <FeaturedCourses />
      </div>

      {/* Why Choose CourseNest */}
      <section className="container py-16 lg:py-20">
        <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
          Why choose CourseNest?
        </h2>

        <div className="mt-10 grid gap-8 md:grid-cols-3">
          {benefits.map((benefit) => (
            <div key={benefit.title}>
              <benefit.icon
                className="text-primary"
                size={30}
                aria-hidden="true"
              />

              <h3 className="mt-4 text-lg font-bold">
                {benefit.title}
              </h3>

              <p className="mt-2 max-w-sm leading-7 text-slate-600">
                {benefit.text}
              </p>
            </div>
          ))}
        </div>

        {/* Call To Action */}
        <div className="mt-14 flex flex-col items-start justify-between gap-6 rounded-3xl bg-primary p-7 text-white sm:p-10 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">
              What will you learn next?
            </h2>

            <p className="mt-2 text-indigo-100">
              Browse the catalog and compare courses at your own pace.
            </p>
          </div>

          <Link
            href="/courses"
            className="flex shrink-0 items-center gap-3 rounded-xl bg-white px-5 py-3 font-semibold text-primary hover:bg-indigo-50"
          >
            Browse courses
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}