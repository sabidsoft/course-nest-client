'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  CreditCard,
  LoaderCircle,
  Search,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface Payment {
  id: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: string;
  createdAt: string;
  enrollment: {
    id: string;
    course: {
      id: string;
      title: string;
    };
    student: {
      id: string;
      name: string;
      email: string;
    };
  };
}

export default function AdminPaymentsPage() {
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const { data, isPending, isError, refetch } = useQuery({
    queryKey: ['admin-payments', user?.id],

    enabled: user?.role === 'ADMIN',

    queryFn: async (): Promise<Payment[]> => {
      const response = await fetch('/api/payments', {
        credentials: 'include',
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Failed to load payments');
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
          Failed to load payments.
        </p>

        <button
          onClick={() => refetch()}
          className="mt-4 rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  const filteredPayments = data.filter((payment) => {
    const keyword = search.trim().toLowerCase();

    const matchesSearch =
      payment.enrollment.student.name.toLowerCase().includes(keyword) ||
      payment.enrollment.student.email.toLowerCase().includes(keyword) ||
      payment.enrollment.course.title.toLowerCase().includes(keyword) ||
      payment.transactionId.toLowerCase().includes(keyword);

    const matchesStatus = !status || payment.status === status;

    return matchesSearch && matchesStatus;
  });

  const totalRevenue = data
    .filter((payment) => payment.status === 'PAID')
    .reduce((total, payment) => total + payment.amount, 0);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-heading sm:text-3xl">
          All Payments
        </h2>

        <p className="mt-2 text-sm text-muted">
          Monitor course payments and transaction history.
        </p>
      </div>

      {/* Payment Summary */}
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-border bg-white p-6">
          <p className="text-sm font-medium text-muted">
            Total Transactions
          </p>

          <h3 className="mt-3 text-3xl font-bold text-heading">
            {data.length}
          </h3>
        </div>

        <div className="rounded-2xl border border-border bg-white p-6">
          <p className="text-sm font-medium text-muted">
            Total Revenue
          </p>

          <h3 className="mt-3 text-3xl font-bold text-primary">
            ৳{totalRevenue.toLocaleString('en-US')}
          </h3>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-4 rounded-xl border border-border bg-white p-5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute top-1/2 left-4 -translate-y-1/2 text-muted"
          />

          <input
            type="search"
            placeholder="Search student, course or transaction ID"
            aria-label="Search payments"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full rounded-lg border border-border py-3 pr-4 pl-11 text-sm outline-none focus:border-primary"
          />
        </div>

        <select
          value={status}
          aria-label="Filter payment status"
          onChange={(event) => setStatus(event.target.value)}
          className="rounded-lg border border-border bg-white px-5 py-3 text-sm outline-none focus:border-primary"
        >
          <option value="">All Status</option>
          <option value="PAID">Paid</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Payment Table */}
      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {filteredPayments.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard
              size={48}
              className="mx-auto text-muted"
            />

            <h3 className="mt-4 font-semibold text-heading">
              No payments found
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-5 py-4">Student</th>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Transaction ID</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {filteredPayments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="transition-colors hover:bg-slate-50"
                  >
                    <td className="px-5 py-5">
                      <p className="font-semibold text-heading">
                        {payment.enrollment.student.name}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        {payment.enrollment.student.email}
                      </p>
                    </td>

                    <td className="px-5 py-5 font-medium">
                      {payment.enrollment.course.title}
                    </td>

                    <td className="px-5 py-5 font-mono text-xs text-muted">
                      {payment.transactionId}
                    </td>

                    <td className="px-5 py-5 font-semibold">
                      ৳{payment.amount.toLocaleString('en-US')}
                    </td>

                    <td className="px-5 py-5 text-muted">
                      {new Date(
                        payment.createdAt
                      ).toLocaleDateString('en-GB')}
                    </td>

                    <td className="px-5 py-5">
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