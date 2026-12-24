'use client';

import Link from 'next/link';
import { CreditCard } from 'lucide-react';
import { useEnrollments } from '@/hooks/useEnrollments';

export default function PaymentHistory() {
  const mine = useEnrollments();

  if (mine.isPending) {
    return <p className="text-muted">Loading payments...</p>;
  }

  if (mine.isError) {
    return (
      <div className="py-16 text-center">
        <p className="text-danger">Failed to load payments.</p>

        <button
          onClick={() => mine.refetch()}
          className="mt-4 font-semibold text-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  const payments = mine.data
    .flatMap((item) =>
      item.payments.map((payment) => ({
        ...payment,
        title: item.course.title,
      }))
    )
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <section className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-heading sm:text-3xl">
          Payment History
        </h2>

        <p className="mt-2 text-sm text-muted">
          Track your course payments and transaction status.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {payments.length === 0 ? (
          <div className="py-16 text-center">
            <CreditCard
              size={48}
              className="mx-auto text-muted"
            />

            <h3 className="mt-4 font-semibold">
              No payments yet
            </h3>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-slate-50 text-muted">
                <tr>
                  <th className="px-5 py-4">Course</th>
                  <th className="px-5 py-4">Amount</th>
                  <th className="px-5 py-4">Date</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {payments.map((payment) => (
                  <tr
                    key={payment.id}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-5 font-semibold">
                      {payment.title}
                    </td>

                    <td className="px-5 py-5 font-medium">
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
                            ? 'bg-green-100 text-green-700'
                            : payment.status === 'FAILED'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-amber-100 text-amber-700'
                        }`}
                      >
                        {payment.status}
                      </span>
                    </td>

                    <td className="px-5 py-5">
                      <Link
                        href={`/payment/result?id=${payment.id}`}
                        className="font-semibold text-primary hover:underline"
                        prefetch={false}
                      >
                        Check Status
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}