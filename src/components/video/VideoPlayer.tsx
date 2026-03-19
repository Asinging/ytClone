'use client';
import { useRef, useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Settings,
} from 'lucide-react';
import * as Slider from '@radix-ui/react-slider';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { usePlayerStore } from '@/store/usePlayerStore';
import { useVideoPlayer } from '@/hooks/useVideoPlayer';
import { formatDuration } from '@/utils/formatDuration';
import cn from '@/utils/cn';

// react-player is browser-only — use dynamic import with ssr:false
const ReactPlayer = dynamic(() => import('react-player'), { ssr: false });

interface VideoPlayerProps {
  src: string;
  hlsSrc?: string;
  poster?: string;
}

export default function VideoPlayer({ src, hlsSrc, poster }: VideoPlayerProps) {
  const store = usePlayerStore();
  const isHls = (hlsSrc ?? src).includes('.m3u8');

  // Determine HLS capability client-side only to avoid server/client mismatch
  const [useNativeHls, setUseNativeHls] = useState(false);
  useEffect(() => {
    import('hls.js').then(({ default: Hls }) => {
      setUseNativeHls(isHls && Hls.isSupported());
    });
  }, [isHls]);

  const [qualityLevels, setQualityLevels] = useState<string[]>(['auto']);
  const videoWrapperRef = useRef<HTMLDivElement>(null);

  const { videoRef, togglePlay, seek, setVolume, getQualityLevels, setQuality } = useVideoPlayer({
    src,
    hlsSrc,
    onQualityLevelsReady: (levels) => setQualityLevels(levels),
  });

  const handleFullscreen = () => {
    if (!videoWrapperRef.current) return;
    if (!document.fullscreenElement) {
      void videoWrapperRef.current.requestFullscreen();
      store.setIsFullscreen(true);
    } else {
      void document.exitFullscreen();
      store.setIsFullscreen(false);
    }
  };

  const handleSeekChange = (values: number[]) => {
    if (values[0] !== undefined) seek(values[0]);
  };

  const handleVolumeChange = (values: number[]) => {
    if (values[0] !== undefined) setVolume(values[0]);
  };

  if (!useNativeHls && isHls) {
    return (
      <div className="aspect-video w-full rounded-xl overflow-hidden bg-black">
        <ReactPlayer
          url={hlsSrc ?? src}
          width="100%"
          height="100%"
          playing={store.isPlaying}
          volume={store.volume}
          muted={store.isMuted}
          controls
          config={{ file: { forceHLS: true } }}
          onPlay={() => store.setIsPlaying(true)}
          onPause={() => store.setIsPlaying(false)}
          onProgress={(s) => { store.setProgress(s.playedSeconds); }}
          onDuration={(d) => store.setDuration(d)}
        />
      </div>
    );
  }

  return (
    <div
      ref={videoWrapperRef}
      className="group relative aspect-video w-full rounded-xl overflow-hidden bg-black"
      onClick={togglePlay}
    >
      <video
        ref={videoRef}
        poster={poster}
        className="h-full w-full object-contain"
        playsInline
        controls
      />

      {/* Controls overlay */}
      <div
        className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Progress bar */}
        <div className="px-3 pb-1">
          <Slider.Root
            className="relative flex items-center select-none touch-none w-full h-5 cursor-pointer"
            value={[store.duration > 0 ? store.progress : 0]}
            max={store.duration}
            step={1}
            onValueChange={handleSeekChange}
          >
            <Slider.Track className="bg-white/30 relative grow rounded-full h-1">
              <Slider.Range className="absolute bg-red-500 rounded-full h-full" />
            </Slider.Track>
            <Slider.Thumb className="block h-3 w-3 rounded-full bg-red-500 shadow-md focus:outline-none" />
          </Slider.Root>
        </div>

        {/* Controls row */}
        <div className="flex items-center gap-2 px-3 pb-3">
          <button
            className="text-white hover:text-red-400 transition-colors"
            onClick={togglePlay}
            aria-label={store.isPlaying ? 'Pause' : 'Play'}
          >
            {store.isPlaying ? <Pause className="h-5 w-5" /> : <Play className="h-5 w-5" />}
          </button>

          {/* Volume */}
          <div className="flex items-center gap-1.5 group/vol">
            <button
              className="text-white hover:text-red-400 transition-colors"
              onClick={() => store.setIsMuted(!store.isMuted)}
              aria-label="Toggle mute"
            >
              {store.isMuted || store.volume === 0 ? (
                <VolumeX className="h-5 w-5" />
              ) : (
                <Volume2 className="h-5 w-5" />
              )}
            </button>
            <div className="w-0 overflow-hidden group-hover/vol:w-20 transition-all duration-200">
              <Slider.Root
                className="relative flex items-center select-none touch-none w-20 h-5 cursor-pointer"
                value={[store.isMuted ? 0 : store.volume]}
                max={1}
                step={0.05}
                onValueChange={handleVolumeChange}
              >
                <Slider.Track className="bg-white/30 relative grow rounded-full h-1">
                  <Slider.Range className="absolute bg-white rounded-full h-full" />
                </Slider.Track>
                <Slider.Thumb className="block h-3 w-3 rounded-full bg-white shadow-md focus:outline-none" />
              </Slider.Root>
            </div>
          </div>

          {/* Time */}
          <span className="text-white text-xs ml-1">
            {formatDuration(store.progress)} / {formatDuration(store.duration)}
          </span>

          <div className="flex-1" />

          {/* Quality selector */}
          {qualityLevels.length > 1 && (
            <DropdownMenu.Root>
              <DropdownMenu.Trigger asChild>
                <button className="text-white hover:text-red-400 transition-colors" aria-label="Quality">
                  <Settings className="h-5 w-5" />
                </button>
              </DropdownMenu.Trigger>
              <DropdownMenu.Portal>
                <DropdownMenu.Content
                  className="z-50 min-w-32 rounded-lg border border-gray-700 bg-gray-900 shadow-lg p-1"
                  align="end"
                  sideOffset={4}
                >
                  {qualityLevels.map((q) => (
                    <DropdownMenu.Item
                      key={q}
                      className={cn(
                        'px-3 py-1.5 text-sm rounded cursor-pointer outline-none',
                        store.quality === q
                          ? 'text-red-400 font-semibold'
                          : 'text-gray-200 hover:bg-gray-800'
                      )}
                      onSelect={() => setQuality(q)}
                    >
                      {q === 'auto' ? 'Auto' : q.split('_')[0]}
                    </DropdownMenu.Item>
                  ))}
                </DropdownMenu.Content>
              </DropdownMenu.Portal>
            </DropdownMenu.Root>
          )}

          {/* Fullscreen */}
          <button
            className="text-white hover:text-red-400 transition-colors"
            onClick={handleFullscreen}
            aria-label="Fullscreen"
          >
            <Maximize className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
