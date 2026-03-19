'use client';
import { useState, useCallback } from 'react';
import { Download } from 'lucide-react';
import { fetchVideoById } from '@/api/videoApi';
import { useDownload } from '@/hooks/useDownload';
import cn from '@/utils/cn';

interface DownloadButtonProps {
  /** Pass either a full videoUrl (Watch page) or just the id (VideoCard — will fetch on demand) */
  videoId: string;
  videoUrl?: string | null;
  title?: string | null;
  thumbnailUrl?: string | null;
  className?: string;
  /** 'icon' = icon-only; 'label' = icon + "Download" text */
  variant?: 'icon' | 'label';
}

export default function DownloadButton({
  videoId,
  videoUrl,
  title,
  thumbnailUrl,
  className,
  variant = 'icon',
}: DownloadButtonProps) {
  const { triggerDownload, toastVisible } = useDownload();
  const [loading, setLoading] = useState(false);

  const handleClick = useCallback(
    async (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (loading) return;

      let src = videoUrl ?? '';

      // If no URL provided (VideoCard), fetch the full video to get it
      if (!src) {
        setLoading(true);
        try {
          const full = await fetchVideoById(videoId);
          src = full?.videoUrl ?? '';
          triggerDownload({
            id: full?.id ?? videoId,
            title: full?.title ?? title ?? '',
            thumbnailUrl: full?.thumbnailUrl ?? thumbnailUrl ?? '',
            videoUrl: src,
          });
        } catch {
          // silently ignore fetch errors
        } finally {
          setLoading(false);
        }
        return;
      }

      triggerDownload({
        id: videoId,
        title: title ?? '',
        thumbnailUrl: thumbnailUrl ?? '',
        videoUrl: src,
      });
    },
    [loading, videoUrl, videoId, title, thumbnailUrl, triggerDownload],
  );

  return (
    <div className="relative">
      <button
        onClick={handleClick}
        disabled={loading}
        aria-label="Download video"
        className={cn(
          'flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-sm font-medium transition-colors',
          'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
          'disabled:opacity-50 disabled:cursor-not-allowed',
          className,
        )}
      >
        <Download className={cn('h-4 w-4', loading && 'animate-bounce')} />
        {variant === 'label' && <span>{loading ? 'Downloading…' : 'Download'}</span>}
      </button>

      {/* Toast */}
      {toastVisible && (
        <div className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-900 dark:bg-gray-700 px-3 py-1.5 text-xs font-medium text-white shadow-lg z-50">
          Downloading…
        </div>
      )}
    </div>
  );
}
