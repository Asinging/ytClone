'use client';
import cn from '@/utils/cn';

interface SpinnerProps {
 fullscreen?: boolean;
 size?: 'sm' | 'md' | 'lg';
 className?: string;
}

const sizeClasses = {
 sm: 'h-5 w-5 border-2',
 md: 'h-8 w-8 border-2',
 lg: 'h-12 w-12 border-4',
};

export default function Spinner({ fullscreen = false, size = 'md', className }: SpinnerProps) {
 const spinner = (
  <div
   className={cn(
    'rounded-full border-gray-300 border-t-red-600 animate-spin',
    sizeClasses[size],
    className
   )}
   role="status"
   aria-label="Loading"
  />
 );

 if (fullscreen) {
  return (
   <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/80 dark:bg-gray-950/80 backdrop-blur-sm">
    {spinner}
   </div>
  );
 }

 return spinner;
}
