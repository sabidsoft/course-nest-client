'use client';

import Link from 'next/link';
import { Download } from 'lucide-react';
import {
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { useAuth } from '@/hooks/useAuth';
import { useEnrollments } from '@/hooks/useEnrollments';
import { downloadReceipt } from '@/lib/downloadReceipt';

export default function PaymentHistory() {
  const { user } = useAuth();

  const mine = useEnrollments();

  const client = useQueryClient();

  // Get All Payments
  const payments = (mine.data ?? [])
    .flatMap((item) =>
      item.payments.map((payment) => ({
        ...payment,
        title: item.course.title,
      }))
    )
    .sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );

  // Download Payment Receipt
  const receipt = useMutation({
    mutationFn: async (id: string) => {
      const payment = payments.find(
        (item) => item.id === id
      );

      if (!user || payment?.status !== 'PAID') {
        throw new Error('Receipt unavailable.');
      }

      // Verify Payment
      const response = await fetch(
        `/api/payments/${id}/verify`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );

      const result = await response.json().catch(() => null);

      if (
        !response.ok ||
        !result?.success ||
        result.data?.status !== 'PAID'
      ) {
        client.invalidateQueries({
          queryKey: ['enrollments'],
        });

        throw new Error(
          'Payment could not be confirmed. Check status again.'
        );
      }

      // Generate Receipt
      await downloadReceipt({
        ...payment,
        name: user.name,
        email: user.email,
      });
    },

    onSuccess: () => {
      toast.success('Receipt download started.');
    },

    onError: (error) => {
      toast.error(error.message);
    },
  });

  // Loading State
  if (mine.isPending) {
    return (
      <p className="text-muted">
        Loading payments...
      </p>
    );
  }

  // Error State
  if (mine.isError) {
    return (
      <div className="py-16 text-center">
        <p className="text-danger">
          Failed to load payments.
        </p>

        <button
          onClick={() => mine.refetch()}
          className="mt-4 font-semibold text-primary"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-bold text-heading sm:text-3xl">
          Payment History
        </h2>

        <p className="mt-2 text-sm text-muted">
          Check payment status and download your receipts.
        </p>
      </div>

      {/* Payment Table */}
      <div className="overflow-x-auto rounded-2xl border border-border bg-white">
        {payments.length === 0 ? (
          <div className="py-16 text-center">
            <h3 className="font-semibold text-muted">
              No payments yet.
            </h3>
          </div>
        ) : (
          <table className="w-full min-w-[780px] text-left text-sm">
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
                  {/* Course Title */}
                  <td className="px-5 py-5 font-semibold">
                    {payment.title}
                  </td>

                  {/* Amount */}
                  <td className="px-5 py-5 font-medium">
                    ৳{payment.amount.toLocaleString('en-US')}
                  </td>

                  {/* Payment Date */}
                  <td className="px-5 py-5 text-muted">
                    {new Date(
                      payment.createdAt
                    ).toLocaleDateString('en-GB', {
                      timeZone: 'Asia/Dhaka',
                    })}
                  </td>

                  {/* Payment Status */}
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

                  {/* Payment Actions */}
                  <td className="px-5 py-5">
                    <div className="flex flex-wrap items-center gap-3">
                      {/* Check Status */}
                      <Link
                        href={`/payment/result?id=${payment.id}`}
                        className="font-semibold text-primary hover:underline"
                        prefetch={false}
                      >
                        Check Status
                      </Link>

                      {/* Download Receipt */}
                      {payment.status === 'PAID' && (
                        <button
                          type="button"
                          disabled={receipt.isPending}
                          onClick={() =>
                            receipt.mutate(payment.id)
                          }
                          className="flex items-center gap-2 rounded-lg bg-primary px-3 py-2 text-white transition-colors hover:bg-primary-hover disabled:opacity-50"
                        >
                          <Download size={16} />

                          {receipt.isPending &&
                          receipt.variables === payment.id
                            ? 'Preparing...'
                            : 'Download PDF'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}