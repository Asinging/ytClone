'use client';
import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Eye, EyeOff, LogIn, UserPlus } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { login, register } from '@/api/authApi';
import { useAuthStore } from '@/store/useAuthStore';
import cn from '@/utils/cn';

interface LoginModalProps {
 open: boolean;
 onClose: () => void;
}

// ─── Schemas ────────────────────────────────────────────────────────────────

const signInSchema = z.object({
 email: z.string().email('Enter a valid email address'),
 password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
 username: z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be at most 30 characters')
  .regex(/^[a-zA-Z0-9_]+$/, 'Username may only contain letters, numbers, and underscores'),
 email: z.string().email('Enter a valid email address'),
 password: z.string().min(6, 'Password must be at least 6 characters'),
});

type SignInValues = z.infer<typeof signInSchema>;
type RegisterValues = z.infer<typeof registerSchema>;

// ─── Field component ─────────────────────────────────────────────────────────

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

const inputClass = cn(
 'w-full rounded-lg border border-gray-300 dark:border-gray-600',
 'bg-white dark:bg-gray-800 px-3 py-2 text-sm text-gray-900 dark:text-white',
 'placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500',
 'disabled:opacity-50'
);

// ─── Sign In form ─────────────────────────────────────────────────────────────

interface SignInFormProps {
 onSuccess: () => void;
}

function SignInForm({ onSuccess }: SignInFormProps) {
 const [showPassword, setShowPassword] = useState(false);
 const [apiError, setApiError] = useState('');
 const authLogin = useAuthStore((s) => s.login);

 const {
  register: reg,
  handleSubmit,
  formState: { errors },
 } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) });

 const mutation = useMutation({
  mutationFn: login,
  onSuccess: (data) => {
   authLogin(data.user, data.accessToken, data.refreshToken);
   onSuccess();
  },
  onError: (err: Error) => {
   setApiError(err.message || 'Invalid email or password. Please try again.');
  },
 });

 const onSubmit = (values: SignInValues) => {
  setApiError('');
  mutation.mutate(values);
 };

 return (
  <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
   <Field label="Email" error={errors.email?.message}>
    <input
     {...reg('email')}
     type="email"
     placeholder="you@example.com"
     autoComplete="email"
     className={inputClass}
     disabled={mutation.isPending}
    />
   </Field>

   <Field label="Password" error={errors.password?.message}>
    <div className="relative">
     <input
      {...reg('password')}
      type={showPassword ? 'text' : 'password'}
      placeholder="••••••••"
      autoComplete="current-password"
      className={cn(inputClass, 'pr-10')}
      disabled={mutation.isPending}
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

   <Button
    type="submit"
    variant="primary"
    size="md"
    isLoading={mutation.isPending}
    className="w-full mt-1"
   >
    <LogIn className="h-4 w-4" />
    Sign in
   </Button>
  </form>
 );
}

// ─── Register form ────────────────────────────────────────────────────────────

interface RegisterFormProps {
 onSuccess: () => void;
}

function RegisterForm({ onSuccess }: RegisterFormProps) {
 const [showPassword, setShowPassword] = useState(false);
 const [apiError, setApiError] = useState('');
 const authLogin = useAuthStore((s) => s.login);

 const {
  register: reg,
  handleSubmit,
  formState: { errors },
 } = useForm<RegisterValues>({ resolver: zodResolver(registerSchema) });

 const mutation = useMutation({
  mutationFn: register,
  onSuccess: (data) => {
   authLogin(data.user, data.accessToken, data.refreshToken);
   onSuccess();
  },
  onError: (err: Error) => {
   setApiError(err.message || 'Account creation failed. Please try again.');
  },
 });

 const onSubmit = (values: RegisterValues) => {
  setApiError('');
  mutation.mutate(values);
 };

 return (
  <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
   <Field label="Username" error={errors.username?.message}>
    <input
     {...reg('username')}
     type="text"
     placeholder="cooluser42"
     autoComplete="username"
     className={inputClass}
     disabled={mutation.isPending}
    />
   </Field>

   <Field label="Email" error={errors.email?.message}>
    <input
     {...reg('email')}
     type="email"
     placeholder="you@example.com"
     autoComplete="email"
     className={inputClass}
     disabled={mutation.isPending}
    />
   </Field>

   <Field label="Password" error={errors.password?.message}>
    <div className="relative">
     <input
      {...reg('password')}
      type={showPassword ? 'text' : 'password'}
      placeholder="••••••••"
      autoComplete="new-password"
      className={cn(inputClass, 'pr-10')}
      disabled={mutation.isPending}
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

   <Button
    type="submit"
    variant="primary"
    size="md"
    isLoading={mutation.isPending}
    className="w-full mt-1"
   >
    <UserPlus className="h-4 w-4" />
    Create account
   </Button>
  </form>
 );
}

// ─── Modal shell ──────────────────────────────────────────────────────────────

type Tab = 'signin' | 'register';

export default function LoginModal({ open, onClose }: LoginModalProps) {
 const [tab, setTab] = useState<Tab>('signin');

 const handleClose = () => {
  setTab('signin');
  onClose();
 };

 return (
  <Modal open={open} onClose={handleClose}>
   {/* Header */}
   <div className="flex flex-col items-center gap-1 mb-6">
    <div className="h-10 w-10 rounded-xl bg-red-600 flex items-center justify-center mb-2">
     <span className="text-white font-bold text-lg">▶</span>
    </div>
    <h2 className="text-xl font-bold text-gray-900 dark:text-white">
     {tab === 'signin' ? 'Welcome back' : 'Create your account'}
    </h2>
    <p className="text-sm text-gray-500 dark:text-gray-400">
     {tab === 'signin'
      ? 'Sign in to like, comment, and upload videos.'
      : 'Join YTClone and start sharing videos with the world.'}
    </p>
   </div>

   {/* Tabs */}
   <div className="flex rounded-lg bg-gray-100 dark:bg-gray-800 p-1 mb-6">
    <button
     onClick={() => setTab('signin')}
     className={cn(
      'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
      tab === 'signin'
       ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
       : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
     )}
    >
     Sign in
    </button>
    <button
     onClick={() => setTab('register')}
     className={cn(
      'flex-1 rounded-md py-2 text-sm font-medium transition-colors',
      tab === 'register'
       ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
       : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
     )}
    >
     Create account
    </button>
   </div>

   {/* Form */}
   {tab === 'signin' ? (
    <SignInForm onSuccess={handleClose} />
   ) : (
    <RegisterForm onSuccess={handleClose} />
   )}

   {/* Switch tab link */}
   <p className="mt-5 text-center text-sm text-gray-500 dark:text-gray-400">
    {tab === 'signin' ? (
     <>
      Don&apos;t have an account?{' '}
      <button
       onClick={() => setTab('register')}
       className="font-semibold text-red-600 dark:text-red-400 hover:underline"
      >
       Sign up for free
      </button>
     </>
    ) : (
     <>
      Already have an account?{' '}
      <button
       onClick={() => setTab('signin')}
       className="font-semibold text-red-600 dark:text-red-400 hover:underline"
      >
       Sign in
      </button>
     </>
    )}
   </p>
  </Modal>
 );
}
