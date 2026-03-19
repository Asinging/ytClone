'use client';
import React from 'react';
import cn from '@/utils/cn';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
 variant?: 'primary' | 'ghost' | 'danger' | 'icon';
 size?: 'sm' | 'md' | 'lg';
 isLoading?: boolean;
 children: React.ReactNode;
}

const variantClasses: Record<NonNullable<ButtonProps['variant']>, string> = {
 primary:
  'bg-red-600 text-white hover:bg-red-700 active:bg-red-800 dark:bg-red-600 dark:hover:bg-red-700',
 ghost:
  'bg-transparent text-gray-800 hover:bg-gray-100 dark:text-gray-200 dark:hover:bg-gray-700',
 danger:
  'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50',
 icon:
  'bg-transparent hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full p-2',
};

const sizeClasses: Record<NonNullable<ButtonProps['size']>, string> = {
 sm: 'px-3 py-1.5 text-sm',
 md: 'px-4 py-2 text-sm',
 lg: 'px-6 py-3 text-base',
};

export default function Button({
 variant = 'primary',
 size = 'md',
 isLoading = false,
 className,
 disabled,
 children,
 ...props
}: ButtonProps) {
 return (
  <button
   {...props}
   disabled={disabled || isLoading}
   className={cn(
    'inline-flex items-center justify-center gap-2 font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed',
    variant !== 'icon' && sizeClasses[size],
    variantClasses[variant],
    className
   )}
  >
   {isLoading ? (
    <span className="h-4 w-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
   ) : null}
   {children}
  </button>
 );
}
