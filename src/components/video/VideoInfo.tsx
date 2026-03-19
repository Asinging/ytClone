'use client';

import { useState, useEffect } from 'react';
import { ThumbsUp, ThumbsDown, Share2, Flag, Check } from 'lucide-react';
import * as Tooltip from '@radix-ui/react-tooltip';
import type { Video } from '@/types/video.types';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import SubscribeButton from '@/components/channel/SubscribeButton';
import { useChannels } from '@/context/ChannelContext';
import { formatViews } from '@/utils/formatViews';
import { formatDate } from '@/utils/formatDate';
import Link from 'next/link';
import cn from '@/utils/cn';

interface VideoInfoProps {
 video: Video;
}

const REPORT_REASONS = [
 'Sexual content',
 'Violent or repulsive content',
 'Hateful or abusive content',
 'Harassment or bullying',
 'Harmful or dangerous acts',
 'Misinformation',
 'Spam or misleading',
 'Other',
];

export default function VideoInfo({ video }: VideoInfoProps) {
 const { getChannelWithStats } = useChannels();
 const [expanded, setExpanded] = useState(false);
 const videoMeta = [formatViews(video.views), formatDate(video.createdAt)].filter(Boolean).join(' · ');
 const channel = getChannelWithStats(video?.channelId ?? '');

 // ── Like / Dislike (localStorage, no auth required) ────────────────────────
 const lsKey = `like-action-${video.id}`;
 const [userAction, setUserAction] = useState<'like' | 'dislike' | null>(null);
 useEffect(() => {
  const saved = localStorage.getItem(lsKey) as 'like' | 'dislike' | null;
  setUserAction(saved ?? null);
 }, [lsKey]);

 const displayLikes = (video.likes ?? 0) + (userAction === 'like' ? 1 : 0);
 const displayDislikes = (video.dislikes ?? 0) + (userAction === 'dislike' ? 1 : 0);

 const handleLike = () => {
  const next = userAction === 'like' ? null : 'like';
  setUserAction(next);
  if (next) localStorage.setItem(lsKey, next);
  else localStorage.removeItem(lsKey);
 };

 const handleDislike = () => {
  const next = userAction === 'dislike' ? null : 'dislike';
  setUserAction(next);
  if (next) localStorage.setItem(lsKey, next);
  else localStorage.removeItem(lsKey);
 };

 // ── Share ──────────────────────────────────────────────────────────────────
 const [shareCopied, setShareCopied] = useState(false);
 const handleShare = () => {
  void navigator.clipboard.writeText(window.location.href).then(() => {
   setShareCopied(true);
   setTimeout(() => setShareCopied(false), 2500);
  });
 };

 // ── Report ─────────────────────────────────────────────────────────────────
 const [reportOpen, setReportOpen] = useState(false);
 const [reportReason, setReportReason] = useState(REPORT_REASONS[0]!);
 const [reportSubmitted, setReportSubmitted] = useState(false);
 const handleReportSubmit = () => setReportSubmitted(true);
 const handleReportClose = () => {
  setReportOpen(false);
  setTimeout(() => setReportSubmitted(false), 300);
 };

 return (
  <div className="flex flex-col gap-3">
   <h1 className="text-xl font-bold text-gray-900 dark:text-white leading-snug">{video.title}</h1>

   <div className="flex flex-wrap items-center justify-between gap-3">
    {/* Channel info */}
    <div className="flex items-center gap-3">
     <Link href={`/channel/${video.channelId ?? ''}`}>
      <Avatar src={video.channelAvatarUrl ?? undefined} name={video.channelName ?? ''} size="sm" />
     </Link>
        <div className="flex items-center gap-3 flex-wrap">
         <Link href={`/channel/${video.channelId ?? ''}`} className="font-semibold text-sm text-gray-900 dark:text-white hover:underline">
          {video.channelName ?? ''}
         </Link>
         <SubscribeButton
          channelId={video?.channelId ?? ''}
          isSubscribed={channel?.stats?.isSubscribed ?? false}
          subscriberCount={channel?.stats?.subscriberCount ?? 0}
         />
        </div>
    </div>

    {/* Actions */}
    <div className="flex items-center gap-2">
     <Tooltip.Provider delayDuration={300}>
      <div className="flex items-center rounded-full bg-gray-100 dark:bg-gray-800 divide-x divide-gray-200 dark:divide-gray-700 overflow-hidden">
       <Tooltip.Root>
        <Tooltip.Trigger asChild>
         <button
          onClick={handleLike}
          className={cn(
           'flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors',
           'hover:bg-gray-200 dark:hover:bg-gray-700',
           userAction === 'like' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'
          )}
         >
          <ThumbsUp className="h-4 w-4" />
          <span>{displayLikes.toLocaleString()}</span>
         </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
         <Tooltip.Content className="rounded bg-gray-900 text-white text-xs px-2 py-1 shadow-lg" sideOffset={4}>
          I like this
         </Tooltip.Content>
        </Tooltip.Portal>
       </Tooltip.Root>

       <Tooltip.Root>
        <Tooltip.Trigger asChild>
         <button
          onClick={handleDislike}
          className={cn(
           'flex items-center gap-1.5 px-3 py-2 text-sm font-medium transition-colors',
           'hover:bg-gray-200 dark:hover:bg-gray-700',
           userAction === 'dislike' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-200'
          )}
         >
          <ThumbsDown className="h-4 w-4" />
         </button>
        </Tooltip.Trigger>
        <Tooltip.Portal>
         <Tooltip.Content className="rounded bg-gray-900 text-white text-xs px-2 py-1 shadow-lg" sideOffset={4}>
          I dislike this
         </Tooltip.Content>
        </Tooltip.Portal>
       </Tooltip.Root>
      </div>

      <Button variant="ghost" size="sm" onClick={handleShare} className="flex items-center gap-1.5">
       {shareCopied ? <Check className="h-4 w-4 text-green-500" /> : <Share2 className="h-4 w-4" />}
       {shareCopied ? 'Link copied!' : 'Share'}
      </Button>

      <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)} className="flex items-center gap-1.5">
       <Flag className="h-4 w-4" />
       Report
      </Button>
     </Tooltip.Provider>
    </div>
   </div>

   {/* Description */}
   <div className="rounded-xl bg-gray-100 dark:bg-gray-800 p-3">
    <p className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">
     {videoMeta}
    </p>
    <p
     className={cn(
      'text-sm text-gray-800 dark:text-gray-200 whitespace-pre-wrap',
      !expanded && 'line-clamp-3'
     )}
    >
     {video.description ?? ''}
    </p>
    {(video.description?.length ?? 0) > 200 && (
     <button
      onClick={() => setExpanded((prev) => !prev)}
      className="mt-1 text-sm font-semibold text-gray-900 dark:text-white hover:underline"
     >
      {expanded ? 'Show less' : 'Show more'}
     </button>
    )}
   </div>

   {/* Report Modal */}
   <Modal open={reportOpen} onClose={handleReportClose} title="Report video">
    {reportSubmitted ? (
     <div className="flex flex-col items-center gap-4 py-4">
      <Check className="h-10 w-10 text-green-500" />
      <p className="text-center text-gray-700 dark:text-gray-300 font-medium">
       Thank you for your report. We&apos;ll review this video shortly.
      </p>
      <Button variant="primary" onClick={handleReportClose}>Close</Button>
     </div>
    ) : (
     <div className="flex flex-col gap-4">
      <p className="text-sm text-gray-600 dark:text-gray-400">
       Select a reason for reporting this video:
      </p>
      <select
       value={reportReason}
       onChange={(e) => setReportReason(e.target.value)}
       className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
       {REPORT_REASONS.map((r) => (
        <option key={r} value={r}>{r}</option>
       ))}
      </select>
      <div className="flex justify-end gap-2">
       <Button variant="ghost" onClick={handleReportClose}>Cancel</Button>
       <Button variant="primary" onClick={handleReportSubmit}>Submit report</Button>
      </div>
     </div>
    )}
   </Modal>
  </div>
 );
}

