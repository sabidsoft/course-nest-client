'use client';

import { Suspense, useEffect } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  CircleCheck,
  CircleX,
  Clock,
  LoaderCircle,
} from 'lucide-react';
import { toast } from 'sonner';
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

  // Verify Payment
  const verify = useQuery({
    queryKey: ['payment-result', user?.id, paymentId],

    enabled: Boolean(paymentId),

    retry: false,
    gcTime: 0,
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,

    queryFn: async (): Promise<string> => {
      const response = await fetch(
        `/api/payments/${paymentId}/verify`,
        {
          method: 'POST',
          credentials: 'include',
        }
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Payment verification failed'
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

  const status = verify.data;

  // Payment Toast
  useEffect(() => {
    if (
      !paymentId ||
      verify.isFetching ||
      verify.isPending
    ) {
      return;
    }

    const options = {
      id: 'payment-' + paymentId,
    };

    if (verify.isError) {
      toast.error(
        'Could not verify payment. Check again before paying.',
        options
      );
    } else if (status === 'PAID') {
      toast.success(
        'Payment verified. Enrollment confirmed.',
        options
      );
    } else if (status === 'FAILED') {
      toast.error('Payment failed.', options);
    } else if (status === 'REVIEW') {
      toast.warning(
        'Payment under review. Do not pay again.',
        options
      );
    } else {
      toast.info(
        'Payment pending. Check again before paying.',
        options
      );
    }
  }, [
    paymentId,
    status,
    verify.isFetching,
    verify.isPending,
    verify.isError,
  ]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-white p-8 text-center shadow-sm">
        {/* Missing Payment ID */}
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
            {/* Loading State */}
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
            {/* Verification Error */}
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
        ) : status === 'PAID' ? (
          <>
            {/* Successful Payment */}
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
        ) : status === 'FAILED' ? (
          <>
            {/* Failed Payment */}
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
            {/* Pending or Review */}
            <Clock
              size={72}
              className="mx-auto text-warning"
            />

            <h1 className="mt-5 text-2xl font-bold">
              {status === 'REVIEW'
                ? 'Payment Under Review'
                : 'Payment Pending'}
            </h1>

            <p className="mt-3 text-muted">
              Your payment is not confirmed yet.
              Please check again before making another payment.
            </p>
          </>
        )}

        {/* Actions */}
        <div className="mt-8 flex flex-col gap-3">
          {paymentId &&
            status !== 'PAID' &&
            !verify.isFetching && (
              <button
                onClick={() => verify.refetch()}
                className="rounded-lg border border-primary px-5 py-3 font-semibold text-primary hover:bg-indigo-50"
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
            className="rounded-lg border border-border px-5 py-3 font-semibold text-heading hover:bg-slate-50"
          >
            Payment History
          </Link>
        </div>
      </div>
    </main>
  );
}