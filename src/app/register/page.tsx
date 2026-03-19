'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { saveLocalUser, findLocalUserByEmail, setCurrentUser } from '@/lib/localAuth';
import Button from '@/components/ui/Button';
import cn from '@/utils/cn';
import { useChannels } from '@/context/ChannelContext';

const schema = z
  .object({
    name: z.string().min(2, 'Full name must be at least 2 characters').max(80, 'Name too long'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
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

export default function RegisterPage() {
  const router = useRouter();
  const authLogin = useAuthStore((s) => s.login);
  const { ensureUserChannel } = useChannels();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [apiError, setApiError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = (values: FormValues) => {
    setApiError('');
    const existing = findLocalUserByEmail(values.email);
    if (existing) {
      setApiError('An account with this email already exists.');
      return;
    }

    const newUser = {
      id: `local-${Date.now()}`,
      name: values.name,
      email: values.email,
      password: values.password,
      role: 'user' as const,
      createdAt: new Date().toISOString(),
      avatarUrl: null,
      channelId: null,
      subscribedChannels: [],
    };

    saveLocalUser(newUser);
    setCurrentUser(newUser);
    ensureUserChannel(newUser);
    authLogin(
      {
        id: newUser.id,
        username: newUser.name,
        email: newUser.email,
        avatarUrl: newUser.avatarUrl,
        channelId: newUser.channelId,
        createdAt: newUser.createdAt,
      },
      'local-token',
      'local-refresh'
    );
    router.push('/profile');
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-gray-50 dark:bg-gray-950">
      <div className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-8 flex flex-col gap-6">
        {/* Logo */}
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 rounded-xl bg-red-600 flex items-center justify-center">
            <span className="text-white font-bold text-lg">▶</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create your account</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Join YTClone and start watching and sharing videos.
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <Field label="Full Name" error={errors.name?.message}>
            <input
              {...register('name')}
              type="text"
              placeholder="Jane Doe"
              autoComplete="name"
              className={inputClass}
              disabled={isSubmitting}
            />
          </Field>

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
                autoComplete="new-password"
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

          <Field label="Confirm Password" error={errors.confirmPassword?.message}>
            <div className="relative">
              <input
                {...register('confirmPassword')}
                type={showConfirm ? 'text' : 'password'}
                placeholder="••••••••"
                autoComplete="new-password"
                className={cn(inputClass, 'pr-10')}
                disabled={isSubmitting}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
                tabIndex={-1}
              >
                {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>

          {apiError && (
            <p className="rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 px-3 py-2 text-sm text-red-600 dark:text-red-400">
              {apiError}
            </p>
          )}

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full mt-1">
            <UserPlus className="h-4 w-4" />
            Create account
          </Button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="text-red-600 dark:text-red-400 font-medium hover:underline">
            Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
