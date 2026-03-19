'use client';
import Link from 'next/link';
import { Home } from 'lucide-react';
import Button from '@/components/ui/Button';

export default function NotFoundPage() {
 return (
  <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-6">
   <div className="text-8xl font-black text-red-600 mb-2 select-none">404</div>
   <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Page Not Found</h1>
   <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
    The page you&apos;re looking for doesn&apos;t exist or has been moved.
   </p>
   <Link href="/">
    <Button variant="primary" className="flex items-center gap-2">
     <Home className="h-4 w-4" />
     Go Home
    </Button>
   </Link>
  </div>
 );
}
