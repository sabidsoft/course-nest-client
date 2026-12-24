'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  BookOpen,
  GraduationCap,
  CircleCheck,
  Wallet,
  ArrowRight,
  LoaderCircle,
} from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardChart from '@/components/dashboard/DashboardChart';
import { useAuth } from '@/hooks/useAuth';

interface StudentDashboardData {
  stats: {
    totalEnrollments: number;
    activeCourses: number;
    completedCourses: number;
    totalSpent: number;
  };
  chart: {
    month: string;
    value: number;
  }[];
  recent: {
    id: string;
    status: string;
    amount: number;
    createdAt: string;
    course: {
      id: string;
      title: string;
    };
  }[];
}

export default function StudentDashboardPage() {
  const { user } = useAuth();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['student-dashboard', user?.id],

    enabled: user?.role === 'STUDENT',

    queryFn: async (): Promise<StudentDashboardData> => {
      const response = await fetch('/api/dashboard/stats', {
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load dashboard');
      }

      return result.data;
    },
  });

  // Loading State
  if (isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <LoaderCircle
          size={40}
          className="animate-spin text-primary"
        />
      </div>
    );
  }

  // Error State
  if (isError) {
    return (
      <div className="py-20 text-center">
        <p className="font-medium text-danger">
          Failed to load dashboard statistics.
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const { stats, chart, recent } = data;

  return (
    <div className="space-y-8">
      {/* Welcome Section */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-2xl font-bold text-heading sm:text-3xl">
            Welcome back, {user?.name}!
          </h2>

          <p className="mt-2 text-sm text-muted">
            Here is an overview of your learning progress.
          </p>
        </div>

        <Link
          href="/courses"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover"
        >
          Explore Courses
          <ArrowRight size={18} />
        </Link>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Enrollments"
          value={stats.totalEnrollments}
          icon={GraduationCap}
          color="bg-indigo-100 text-indigo-600"
        />

        <StatsCard
          title="Active Courses"
          value={stats.activeCourses}
          icon={BookOpen}
          color="bg-blue-100 text-blue-600"
        />

        <StatsCard
          title="Completed Courses"
          value={stats.completedCourses}
          icon={CircleCheck}
          color="bg-emerald-100 text-emerald-600"
        />

        <StatsCard
          title="Total Spent"
          value={stats.totalSpent}
          icon={Wallet}
          color="bg-orange-100 text-orange-600"
          isCurrency
        />
      </div>

      {/* Enrollment Chart */}
      <DashboardChart
        title="Enrollment Overview"
        data={chart}
      />

      {/* Recent Enrollments */}
      <div className="rounded-2xl border border-border bg-white">
        <div className="flex items-center justify-between gap-3 border-b border-border p-5 sm:p-6">
          <h2 className="text-lg font-bold text-heading">
            Recent Enrollments
          </h2>

          <Link
            href="/dashboard/student/enrollments"
            className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
          >
            View All
            <ArrowRight size={16} />
          </Link>
        </div>

        {/* Empty State */}
        {recent.length === 0 ? (
          <div className="py-14 text-center">
            <BookOpen
              size={48}
              className="mx-auto text-muted"
            />

            <h3 className="mt-4 text-lg font-semibold text-heading">
              No enrollments yet
            </h3>

            <p className="mt-2 text-sm text-muted">
              Explore courses to start your learning journey.
            </p>

            <Link
              href="/courses"
              className="mt-5 inline-block rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
            >
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px] text-left text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-6 py-4 font-semibold">
                    Course
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Amount
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Enrolled Date
                  </th>

                  <th className="px-6 py-4 font-semibold">
                    Status
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {recent.map((enrollment) => (
                  <tr
                    key={enrollment.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-6 py-5">
                      <Link
                        href={`/courses/${enrollment.course.id}`}
                        className="font-semibold text-heading hover:text-primary"
                      >
                        {enrollment.course.title}
                      </Link>
                    </td>

                    <td className="px-6 py-5 font-medium">
                      ৳{enrollment.amount.toLocaleString('en-US')}
                    </td>

                    <td className="px-6 py-5 text-muted">
                      {new Date(
                        enrollment.createdAt
                      ).toLocaleDateString('en-GB')}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          enrollment.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-700'
                            : enrollment.status === 'COMPLETED'
                              ? 'bg-blue-100 text-blue-700'
                              : enrollment.status === 'PENDING'
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {enrollment.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}