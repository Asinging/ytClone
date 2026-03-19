'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Download, Play, Trash2 } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';
import { useDownloadStore } from '@/store/useDownloadStore';
import Button from '@/components/ui/Button';

function formatDownloadedAt(isoString: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function DownloadsPage() {
  const router = useRouter();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { entries, removeDownload } = useDownloadStore();

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) return null;

  return (
    <div className="p-4 sm:p-6 max-w-screen-xl mx-auto">
      <div className="flex items-center gap-3 mb-6">
        <Download className="h-6 w-6 text-gray-700 dark:text-gray-300" />
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Downloads</h1>
        {entries.length > 0 && (
          <span className="ml-auto text-sm text-gray-500 dark:text-gray-400">
            {entries.length} video{entries.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {entries.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="p-5 bg-gray-100 dark:bg-gray-800 rounded-full mb-5">
            <Download className="h-12 w-12 text-gray-400 dark:text-gray-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">No downloaded videos yet</h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 max-w-sm">
            Hit the download icon on any video to save it here for later.
          </p>
          <Link href="/" className="mt-6">
            <Button variant="primary">Browse videos</Button>
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-gray-200 dark:divide-gray-800">
          {entries.map((entry) => (
            <div key={entry.id} className="flex gap-4 py-4 group">
              {/* Thumbnail */}
              <Link
                href={`/watch/${entry.id}`}
                className="relative w-44 flex-shrink-0 aspect-video rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-700 block"
              >
                {entry.thumbnailUrl ? (
                  <img
                    src={entry.thumbnailUrl}
                    alt={entry?.title ?? ''}
                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-200"
                    loading="lazy"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Download className="h-8 w-8 text-gray-400" />
                  </div>
                )}
              </Link>

              {/* Info */}
              <div className="flex-1 min-w-0 flex flex-col gap-1 justify-center">
                <p className="text-sm font-semibold text-gray-900 dark:text-white line-clamp-2 leading-snug">
                  {entry?.title ?? ''}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-400">
                  Downloaded {formatDownloadedAt(entry.downloadedAt)}
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-2 justify-center flex-shrink-0">
                <Link href={`/watch/${entry.id}`}>
                  <Button variant="ghost" size="sm" className="flex items-center gap-1.5 w-full border border-gray-200 dark:border-gray-700">
                    <Play className="h-3.5 w-3.5" />
                    Play
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeDownload(entry.id)}
                  className="flex items-center gap-1.5 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 w-full"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
