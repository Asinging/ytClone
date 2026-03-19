'use client';
import { useState, useCallback } from 'react';
import { useDownloadStore } from '@/store/useDownloadStore';

interface DownloadTarget {
  id: string;
  title: string;
  thumbnailUrl?: string | null;
  videoUrl?: string | null;
}

export function useDownload() {
  const [toastVisible, setToastVisible] = useState(false);
  const addDownload = useDownloadStore((s) => s.addDownload);

  const triggerDownload = useCallback(
    (video: DownloadTarget) => {
      const src = video?.videoUrl ?? '';
      if (!src) return;

      // Trigger browser file download
      const a = document.createElement('a');
      a.href = src;
      a.download = video?.title ?? 'video';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      // Persist to store (localStorage)
      addDownload({
        id: video.id,
        title: video?.title ?? '',
        thumbnailUrl: video?.thumbnailUrl ?? '',
        videoUrl: src,
      });

      // Show toast for 2 s
      setToastVisible(true);
      setTimeout(() => setToastVisible(false), 2000);
    },
    [addDownload],
  );

  return { triggerDownload, toastVisible };
}
