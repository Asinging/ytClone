import { Suspense } from 'react';
import SearchPage from '@/views/Search';
import Spinner from '@/components/ui/Spinner';

// useSearchParams requires a Suspense boundary in Next.js App Router
export default function Page() {
  return (
    <Suspense fallback={<Spinner fullscreen />}>
      <SearchPage />
    </Suspense>
  );
}
