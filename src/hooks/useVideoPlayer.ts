import { useEffect, useRef, useCallback } from 'react';
import Hls from 'hls.js';
import { usePlayerStore } from '@/store/usePlayerStore';

interface UseVideoPlayerOptions {
  src: string;
  hlsSrc?: string;
  onQualityLevelsReady?: (levels: string[]) => void;
}

export function useVideoPlayer({ src, hlsSrc, onQualityLevelsReady }: UseVideoPlayerOptions) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const store = usePlayerStore();

  const syncToStore = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    store.setProgress(video.currentTime);
    store.setDuration(video.duration || 0);
  }, [store]);

  // Safe play helper — swallows AbortError thrown when play() is
  // interrupted by a subsequent load (e.g., React strict-mode double-mount).
  const safePlay = useCallback((video: HTMLVideoElement) => {
    video.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === 'AbortError') return;
      console.warn('[VideoPlayer] play() error:', err);
    });
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Use || so an empty-string hlsSrc falls back to src (mock returns hlsUrl: '')
    const streamUrl = hlsSrc || src;
    // Nothing to load (e.g. empty mock URL)
    if (!streamUrl) return;

    if (Hls.isSupported() && streamUrl.includes('.m3u8')) {
      const hls = new Hls({ enableWorker: false });
      hlsRef.current = hls;
      hls.loadSource(streamUrl);
      hls.attachMedia(video);

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        safePlay(video);
        store.setIsPlaying(true);
        if (onQualityLevelsReady) {
          onQualityLevelsReady(['auto', ...hls.levels.map((l, i) => `${l.height}p_${i}`)]);
        }
      });
    } else if (video.canPlayType('application/vnd.apple.mpegurl') && streamUrl.includes('.m3u8')) {
      // Safari native HLS
      video.src = streamUrl;
      video.addEventListener('canplay', () => { safePlay(video); store.setIsPlaying(true); }, { once: true });
    } else {
      // Plain MP4 / WebM — wait for canplay before calling play()
      video.src = src;
      video.load();
      video.addEventListener('canplay', () => { safePlay(video); store.setIsPlaying(true); }, { once: true });
    }

    intervalRef.current = setInterval(syncToStore, 500);

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy();
        hlsRef.current = null;
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      // Properly abort any pending load/play to prevent the AbortError
      if (video) {
        video.pause();
        video.src = '';
        video.load();
      }
      store.reset();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, hlsSrc]);

  const getQualityLevels = useCallback((): string[] => {
    const hls = hlsRef.current;
    if (!hls) return ['auto'];
    return ['auto', ...hls.levels.map((l, i) => `${l.height}p_${i}`)];
  }, []);

  const setQuality = useCallback((qualityLabel: string) => {
    const hls = hlsRef.current;
    if (!hls) return;
    if (qualityLabel === 'auto') {
      hls.currentLevel = -1;
    } else {
      const index = parseInt(qualityLabel.split('_')[1] ?? '-1', 10);
      if (!isNaN(index)) hls.currentLevel = index;
    }
    store.setQuality(qualityLabel);
  }, [store]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      safePlay(video);
      store.setIsPlaying(true);
    } else {
      video.pause();
      store.setIsPlaying(false);
    }
  }, [safePlay, store]);

  const seek = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = seconds;
    store.setProgress(seconds);
  }, [store]);

  const setVolume = useCallback((volume: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.volume = volume;
    store.setVolume(volume);
    store.setIsMuted(volume === 0);
  }, [store]);

  return { videoRef, getQualityLevels, setQuality, togglePlay, seek, setVolume };
}

