'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Users,
  BookOpen,
  GraduationCap,
  Wallet,
  CreditCard,
  LoaderCircle,
} from 'lucide-react';
import StatsCard from '@/components/dashboard/StatsCard';
import DashboardChart from '@/components/dashboard/DashboardChart';
import { useAuth } from '@/hooks/useAuth';

interface AdminDashboardData {
  stats: {
    totalUsers: number;
    totalCourses: number;
    totalEnrollments: number;
    totalRevenue: number;
  };
  chart: {
    month: string;
    value: number;
  }[];
  recent: {
    id: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
    enrollment: {
      course: {
        title: string;
      };
      student: {
        name: string;
      };
    };
  }[];
}

export default function AdminDashboardPage() {
  const { user } = useAuth();

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-dashboard', user?.id],

    enabled: user?.role === 'ADMIN',

    queryFn: async (): Promise<AdminDashboardData> => {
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

  if (isError) {
    return (
      <div className="py-20 text-center">
        <p className="text-danger">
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
            Monitor platform activity, users and revenue.
          </p>
        </div>

        <Link
          href="/dashboard/admin/users"
          className="inline-flex w-fit items-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white hover:bg-primary-hover"
        >
          <Users size={18} />
          Manage Users
        </Link>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard
          title="Total Users"
          value={stats.totalUsers}
          icon={Users}
          color="bg-indigo-100 text-indigo-600"
        />

        <StatsCard
          title="Total Courses"
          value={stats.totalCourses}
          icon={BookOpen}
          color="bg-blue-100 text-blue-600"
        />

        <StatsCard
          title="Total Enrollments"
          value={stats.totalEnrollments}
          icon={GraduationCap}
          color="bg-emerald-100 text-emerald-600"
        />

        <StatsCard
          title="Total Revenue"
          value={stats.totalRevenue}
          icon={Wallet}
          color="bg-orange-100 text-orange-600"
          isCurrency
        />
      </div>

      {/* Revenue Chart */}
      <DashboardChart
        title="Platform Revenue"
        data={chart}
        isCurrency
      />

      {/* Recent Payments */}
      <div className="rounded-2xl border border-border bg-white">
        <div className="flex items-center justify-between border-b border-border p-6">
          <h2 className="text-lg font-bold text-heading">
            Recent Payments
          </h2>

          <Link
            href="/dashboard/admin/payments"
            className="text-sm font-semibold text-primary hover:underline"
          >
            View All
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="py-14 text-center">
            <CreditCard size={48} className="mx-auto text-muted" />

            <h3 className="mt-4 font-semibold text-heading">
              No payments yet
            </h3>

            <p className="mt-2 text-sm text-muted">
              Recent payment transactions will appear here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Course</th>
                  <th className="px-6 py-4">Amount</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {recent.map((payment) => (
                  <tr
                    key={payment.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-6 py-5 font-semibold">
                      {payment.enrollment.student.name}
                    </td>

                    <td className="px-6 py-5">
                      {payment.enrollment.course.title}
                    </td>

                    <td className="px-6 py-5 font-semibold">
                      ৳{payment.amount.toLocaleString('en-US')}
                    </td>

                    <td className="px-6 py-5 text-muted">
                      {new Date(
                        payment.createdAt
                      ).toLocaleDateString('en-GB')}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          payment.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-700'
                            : payment.status === 'PENDING'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {payment.status}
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