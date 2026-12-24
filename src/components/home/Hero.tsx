import Link from 'next/link';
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
    title: 'UI/UX Design',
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
              href="/register"
              className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-6 py-4 text-sm font-semibold text-heading transition-colors hover:border-primary hover:text-primary"
            >
              Get Started Free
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

          <div className="relative rounded-3xl bg-primary p-6 shadow-xl sm:p-9">
            <div className="mb-7 flex items-center justify-between">
              <div>
                <p className="text-sm text-indigo-200">
                  Find your passion
                </p>

                <h2 className="mt-1 text-2xl font-bold text-white">
                  Start Learning
                </h2>
              </div>

              <div className="rounded-2xl bg-white/15 p-3 text-white">
                <GraduationCap size={32} />
              </div>
            </div>

            <div className="space-y-4">
              {categories.map((category) => (
                <div
                  key={category.title}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4"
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
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}