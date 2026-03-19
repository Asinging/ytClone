'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import Button from '@/components/ui/Button';
import cn from '@/utils/cn';
import { useAuthStore } from '@/store/useAuthStore';
import { findLocalUser, getCurrentUser, setCurrentUser } from '@/lib/localAuth';
import { useChannels } from '@/context/ChannelContext';

const schema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

type FormValues = z.infer<typeof schema>;

const inputClass = cn(
  'w-full rounded-lg border border-gray-300 dark:border-gray-600',
  'bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white',
  'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500',
  'disabled:opacity-50'
);

interface FieldProps {
  label: string;
  error?: string;
  children: React.ReactNode;
}

function Field({ label, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 dark:text-red-400">{error}</p>}
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const authLogin = useAuthStore((s) => s.login);
  const { ensureUserChannel } = useChannels();
  const [showPassword, setShowPassword] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    setApiError('');
    const user = findLocalUser(values.email, values.password);
    if (!user) {
      setApiError('Invalid email or password.');
      return;
    }

    setCurrentUser(user);
    ensureUserChannel(user);
    const hydrated = getCurrentUser() ?? user;

    authLogin(
      {
        id: hydrated.id,
        username: hydrated.name,
        email: hydrated.email,
        avatarUrl: hydrated.avatarUrl,
        channelId: hydrated.channelId,
        createdAt: hydrated.createdAt,
      },
      'local-token',
      'local-refresh'
    );

    const returnUrl = typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('returnUrl')
      : null;
    router.push(returnUrl || '/profile');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 flex flex-col gap-6">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-red-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">▶</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Welcome back</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Log in to access your profile and subscriptions.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Field label="Email" error={errors.email?.message}>
            <input
              {...register('email')}
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              className={inputClass}
              disabled={isSubmitting}
            />
          </Field>

          <Field label="Password" error={errors.password?.message}>
            <div className="relative">
              <input
                {...register('password')}
                type={showPassword ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="current-password"
                className={cn(inputClass, 'pr-10')}
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          {apiError && (
            <p className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {apiError}
            </p>
          )}

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full mt-1">
            <LogIn className="h-4 w-4" />
            Log in
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-red-600 dark:text-red-400 font-medium hover:underline">
            Create one
          </Link>
        </p>
      </div>
    </div>
  );
}
