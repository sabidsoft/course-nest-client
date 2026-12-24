'use client';

import { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
} from 'lucide-react';
import { z } from 'zod';
import PrivateRoute from '@/components/shared/PrivateRoute';
import { useAuth } from '@/hooks/useAuth';

export default function PaymentResultPage() {
  return (
    <PrivateRoute allowedRole="STUDENT">
      <Suspense fallback={<p>Loading payment...</p>}>
        <PaymentResult />
      </Suspense>
    </PrivateRoute>
  );
}

function PaymentResult() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const params = useSearchParams();

  const savedPaymentId =
    typeof window === 'undefined'
      ? null
      : sessionStorage.getItem('paymentId');

  const paymentId = z.uuid().safeParse(
    params.get('id') ??
      (params.has('status') ? savedPaymentId : null)
  ).data;

  const verify = useQuery({
    queryKey: ['payment-result', user?.id, paymentId],

    enabled: Boolean(paymentId),

    retry: false,

    refetchOnWindowFocus: false,

    queryFn: async (): Promise<string> => {
      const response = await fetch(
        `/api/payments/${paymentId}/verify`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || 'Payment verification failed'
        );
      }

      queryClient.invalidateQueries({
        queryKey: ['enrollments'],
      });

      queryClient.invalidateQueries({
        queryKey: ['student-dashboard'],
      });

      return result.data.status;
    },
  });

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-8 text-center shadow-lg">
        {!paymentId ? (
          <>
            <Clock
              size={64}
              className="mx-auto text-warning"
            />

            <h1 className="mt-5 text-2xl font-bold">
              Payment Status
            </h1>

            <p className="mt-3 text-muted">
              Select a payment from your payment history.
            </p>
          </>
        ) : verify.isFetching ? (
          <>
            <LoaderCircle
              size={64}
              className="mx-auto animate-spin text-primary"
            />

            <h1 className="mt-5 text-2xl font-bold">
              Verifying Payment
            </h1>

            <p className="mt-3 text-muted">
              Please wait while we verify your transaction.
            </p>
          </>
        ) : verify.isError ? (
          <>
            <CircleX
              size={64}
              className="mx-auto text-danger"
            />

            <h1 className="mt-5 text-2xl font-bold">
              Verification Unavailable
            </h1>

            <p className="mt-3 text-muted">
              Please check your payment status before paying again.
            </p>
          </>
        ) : verify.data === 'PAID' ? (
          <>
            <CircleCheck
              size={72}
              className="mx-auto text-success"
            />

            <h1 className="mt-5 text-2xl font-bold text-success">
              Payment Successful!
            </h1>

            <p className="mt-3 text-muted">
              Your course enrollment has been confirmed.
            </p>
          </>
        ) : verify.data === 'FAILED' ? (
          <>
            <CircleX
              size={72}
              className="mx-auto text-danger"
            />

            <h1 className="mt-5 text-2xl font-bold text-danger">
              Payment Failed
            </h1>

            <p className="mt-3 text-muted">
              Your payment could not be completed.
            </p>
          </>
        ) : (
          <>
            <Clock
              size={72}
              className="mx-auto text-warning"
            />

            <h1 className="mt-5 text-2xl font-bold">
              {verify.data === 'REVIEW'
                ? 'Payment Under Review'
                : 'Payment Pending'}
            </h1>

            <p className="mt-3 text-muted">
              Your payment is not confirmed yet.
              Please check again before making another payment.
            </p>
          </>
        )}

        <div className="mt-8 flex flex-col gap-3">
          {paymentId &&
            verify.data !== 'PAID' &&
            !verify.isFetching && (
              <button
                onClick={() => verify.refetch()}
                className="rounded-lg border border-primary px-5 py-3 font-semibold text-primary"
              >
                Check Again
              </button>
            )}

          <Link
            href="/dashboard/student/enrollments"
            className="rounded-lg bg-primary px-5 py-3 font-semibold text-white hover:bg-primary-hover"
          >
            My Enrollments
          </Link>

          <Link
            href="/dashboard/student/payments"
            className="rounded-lg border border-border px-5 py-3 font-semibold text-heading"
          >
            Payment History
          </Link>
        </div>
      </div>
    </main>
  );
}