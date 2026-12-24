'use client';

import { toast } from 'sonner';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  useQuery,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import PrivateRoute from '@/components/shared/PrivateRoute';
import { useEnrollments } from '@/hooks/useEnrollments';
import {
  checkoutSchema,
  type CheckoutInput,
} from '@/validations/checkout.validation';
import type { Course } from '@/types/course';

export default function CheckoutPage() {
  return (
    <PrivateRoute allowedRole="STUDENT">
      <Checkout />
    </PrivateRoute>
  );
}

function Checkout() {
  const { id } = useParams<{ id: string }>();

  const queryClient = useQueryClient();

  const mine = useEnrollments();

  const enrollment = mine.data?.find(
    (item) => item.courseId === id
  );

  // Get Course Details
  const course = useQuery({
    queryKey: ['checkout-course', id],

    queryFn: async (): Promise<Course> => {
      const response = await fetch(`/api/courses/${id}`);

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Failed to load course'
        );
      }

      return result.data;
    },
  });

  // Checkout Form
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutInput>({
    resolver: zodResolver(checkoutSchema),
  });

  // Create Enrollment
  const enroll = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/enrollments', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          courseId: id,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Enrollment failed'
        );
      }

      return result.data;
    },

    onSuccess: () => {
      toast.success(
        'Enrollment created. Complete payment to confirm.'
      );
    },

    onError: (error) => {
      toast.error(error.message);
    },

    onSettled: () => {
      queryClient.invalidateQueries({
        queryKey: ['student-dashboard'],
      });

      return queryClient.invalidateQueries({
        queryKey: ['enrollments'],
      });
    },
  });

  // Create Payment Session
  const pay = useMutation({
    mutationFn: async (values: CheckoutInput) => {
      if (!enrollment) {
        throw new Error('Create an enrollment first');
      }

      const response = await fetch('/api/payments/checkout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          enrollmentId: enrollment.id,
          ...values,
        }),
      });

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        throw new Error(
          result?.message || 'Checkout failed'
        );
      }

      const { checkoutUrl, paymentId } = result.data;

      const url = new URL(checkoutUrl);

      if (
        url.protocol !== 'https:' ||
        url.origin !== 'https://sandbox.sslcommerz.com'
      ) {
        throw new Error('Invalid payment gateway URL');
      }

      sessionStorage.setItem('paymentId', paymentId);

      toast.info('Opening SSLCommerz...');

      window.location.assign(url.href);
    },

    onError: (error) => {
      toast.error(error.message);

      return queryClient.invalidateQueries({
        queryKey: ['enrollments'],
      });
    },
  });

  // Error State
  if (course.isError || mine.isError) {
    return (
      <div className="py-24 text-center">
        <p className="text-danger">
          Unable to load checkout.
        </p>

        <button
          onClick={() => window.location.reload()}
          className="mt-4 rounded-lg bg-primary px-5 py-3 text-white"
        >
          Try Again
        </button>
      </div>
    );
  }

  // Loading State
  if (course.isPending || mine.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted">
          Loading checkout...
        </p>
      </div>
    );
  }

  const payable =
    enrollment &&
    ['PENDING', 'CHECKOUT'].includes(enrollment.status);

  const review = enrollment?.payments.some(
    (payment) => payment.status === 'REVIEW'
  );

  return (
    <main className="min-h-screen bg-background px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl border border-border bg-white p-6 shadow-sm sm:p-8">
        {/* Header */}
        <Link
          href="/dashboard/student/enrollments"
          className="text-sm font-semibold text-primary"
        >
          ← My Enrollments
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-heading">
          Checkout
        </h1>

        {/* Course Summary */}
        <div className="my-6 rounded-xl bg-indigo-50 p-5">
          <p className="text-sm text-muted">
            Selected Course
          </p>

          <h2 className="mt-2 text-lg font-bold text-heading">
            {course.data.title}
          </h2>

          <p className="mt-2 text-sm text-muted">
            {course.data.instructor.name} · {course.data.duration}
          </p>

          <div className="mt-5 flex items-center justify-between border-t border-indigo-200 pt-4">
            <span className="font-semibold">
              Total Amount
            </span>

            <span className="text-2xl font-bold text-primary">
              ৳{(
                enrollment?.amount ?? course.data.price
              ).toLocaleString('en-US')}
            </span>
          </div>
        </div>

        {/* Create Enrollment */}
        {!enrollment ? (
          <button
            disabled={enroll.isPending || mine.isFetching}
            onClick={() => enroll.mutate()}
            className="w-full rounded-lg bg-primary py-3.5 font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
          >
            {enroll.isPending
              ? 'Creating Enrollment...'
              : 'Create Enrollment'}
          </button>
        ) : payable && !review ? (
          <form
            onSubmit={handleSubmit((values) =>
              pay.mutate(values)
            )}
            className="space-y-5"
            noValidate
          >
            <h2 className="text-lg font-bold">
              Billing Information
            </h2>

            {/* Phone */}
            <div>
              <label
                htmlFor="phone"
                className="mb-2 block text-sm font-semibold"
              >
                Phone Number
              </label>

              <input
                id="phone"
                type="tel"
                placeholder="01711111111"
                {...register('phone')}
                className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary"
              />

              <p className="mt-1 text-sm text-danger">
                {errors.phone?.message}
              </p>
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-semibold"
              >
                Address
              </label>

              <input
                id="address"
                placeholder="Mirpur 10"
                {...register('address')}
                className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary"
              />

              <p className="mt-1 text-sm text-danger">
                {errors.address?.message}
              </p>
            </div>

            {/* City and Postcode */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="city"
                  className="mb-2 block text-sm font-semibold"
                >
                  City
                </label>

                <input
                  id="city"
                  placeholder="Dhaka"
                  {...register('city')}
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                />

                <p className="mt-1 text-sm text-danger">
                  {errors.city?.message}
                </p>
              </div>

              <div>
                <label
                  htmlFor="postcode"
                  className="mb-2 block text-sm font-semibold"
                >
                  Postcode
                </label>

                <input
                  id="postcode"
                  placeholder="1216"
                  {...register('postcode')}
                  className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary"
                />

                <p className="mt-1 text-sm text-danger">
                  {errors.postcode?.message}
                </p>
              </div>
            </div>

            {/* Payment Button */}
            <button
              type="submit"
              disabled={pay.isPending || mine.isFetching}
              className="w-full rounded-lg bg-primary py-3.5 font-semibold text-white hover:bg-primary-hover disabled:opacity-50"
            >
              {pay.isPending
                ? 'Opening Payment Gateway...'
                : enrollment.status === 'CHECKOUT'
                  ? 'Resume Checkout'
                  : 'Pay with SSLCommerz'}
            </button>

            <p className="text-center text-xs text-muted">
              Secure payment through SSLCommerz Sandbox
            </p>
          </form>
        ) : (
          <div className="rounded-lg bg-indigo-50 p-4 text-center font-semibold text-primary">
            {review
              ? 'Payment is under review'
              : `Enrollment status: ${enrollment.status}`}
          </div>
        )}

        {/* Payment History */}
        <Link
          href="/dashboard/student/payments"
          className="mt-5 block text-center text-sm font-semibold text-primary"
        >
          Check Payment History
        </Link>
      </div>
    </main>
  );
}