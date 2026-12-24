'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { GoogleOAuthProvider, GoogleLogin } from '@react-oauth/google';
import {
  GraduationCap,
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react';
import {
  loginSchema,
  type LoginInput,
} from '@/validations/auth.validation';

const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();

  const [showPassword, setShowPassword] = useState(false);
  const [googleError, setGoogleError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  const { mutate, isPending, error } = useMutation({
    mutationFn: async (data: LoginInput | { credential: string }) => {
      const endpoint = 'credential' in data
        ? '/api/auth/google'
        : '/api/auth/login';

      const response = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Login failed');
      }

      return result.data;
    },

    onSuccess: (user) => {
      queryClient.setQueryData(['auth-user'], user);

      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect');

      const dashboard = `/dashboard/${user.role.toLowerCase()}`;

      if (redirect) {
        const isOwnDashboard =
          redirect === dashboard ||
          redirect.startsWith(`${dashboard}/`);

        const isCheckout =
          user.role === 'STUDENT' &&
          redirect.startsWith('/checkout/');

        if (isOwnDashboard || isCheckout) {
          router.replace(redirect);
          return;
        }
      }

      router.replace(dashboard);
    },
  });

  function onSubmit(data: LoginInput) {
    setGoogleError('');
    mutate(data);
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-50 via-white to-indigo-100 px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-border bg-white p-6 shadow-lg sm:p-9">
        {/* Logo */}
        <div className="mb-8 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-2"
          >
            <div className="flex size-11 items-center justify-center rounded-xl bg-primary text-white">
              <GraduationCap size={28} />
            </div>

            <span className="text-2xl font-bold tracking-tight text-heading">
              Course<span className="text-primary">Nest</span>
            </span>
          </Link>

          <h1 className="mt-7 text-2xl font-bold text-heading">
            Welcome back
          </h1>

          <p className="mt-2 text-sm text-muted">
            Login to continue your learning journey.
          </p>
        </div>

        {/* Error Message */}
        {(error || googleError) && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-danger"
          >
            {googleError || error?.message}
          </div>
        )}

        {/* Google Login */}
        {googleClientId && (
          <>
            <div className="flex justify-center">
              <GoogleOAuthProvider
                clientId={googleClientId}
                locale="en"
              >
                <GoogleLogin
                  onSuccess={(response) => {
                    if (response.credential) {
                      setGoogleError('');

                      mutate({
                        credential: response.credential,
                      });
                    } else {
                      setGoogleError('Google login failed');
                    }
                  }}
                  onError={() => {
                    setGoogleError('Google login failed');
                  }}
                  text="signin_with"
                  shape="rectangular"
                  size="large"
                />
              </GoogleOAuthProvider>
            </div>

            {/* Divider */}
            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-border" />

              <span className="text-xs text-muted">
                OR CONTINUE WITH EMAIL
              </span>

              <div className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        {/* Login Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5"
          noValidate
        >
          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-semibold text-heading"
            >
              Email Address
            </label>

            <input
              id="email"
              type="email"
              autoComplete="email"
              placeholder="Enter your email address"
              {...register('email')}
              className="w-full rounded-lg border border-border px-4 py-3 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-indigo-100"
            />

            {errors.email && (
              <p className="mt-1.5 text-sm text-danger">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-semibold text-heading"
            >
              Password
            </label>

            <div className="relative">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Enter your password"
                {...register('password')}
                className="w-full rounded-lg border border-border py-3 pr-12 pl-4 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-indigo-100"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? 'Hide password' : 'Show password'
                }
                className="absolute top-1/2 right-4 -translate-y-1/2 text-muted hover:text-primary"
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>

            {errors.password && (
              <p className="mt-1.5 text-sm text-danger">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isPending}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary py-3.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60"
          >
            {isPending ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Logging in...
              </>
            ) : (
              'Login'
            )}
          </button>
        </form>

        {/* Registration Link */}
        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-semibold text-primary hover:underline"
          >
            Create Account
          </Link>
        </p>
      </div>
    </main>
  );
}