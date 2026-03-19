'use client';
import { Bell, BellRing } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import * as Tooltip from '@radix-ui/react-tooltip';
import { useChannels } from '@/context/ChannelContext';
import { useAuthStore } from '@/store/useAuthStore';
import Button from '@/components/ui/Button';
import cn from '@/utils/cn';

interface SubscribeButtonProps {
 channelId: string;
 isSubscribed: boolean;
 subscriberCount: number;
}

export default function SubscribeButton({ channelId, isSubscribed, subscriberCount }: SubscribeButtonProps) {
 const router = useRouter();
 const pathname = usePathname();
 const { isAuthenticated } = useAuthStore();
 const {
  subscribe,
  unsubscribe,
  isSubscribed: checkSubscribed,
  channelNotifications,
  toggleChannelNotifications,
 } = useChannels();

 const subscribed = isSubscribed || checkSubscribed(channelId);
 const notificationOn = channelNotifications[channelId] ?? false;

 const handleClick = () => {
  if (!isAuthenticated) {
   const returnUrl = encodeURIComponent(pathname ?? '/');
   router.push(`/login?returnUrl=${returnUrl}`);
   return;
  }

  if (subscribed) {
   unsubscribe(channelId);
  } else {
   subscribe(channelId);
  }
 };

 const handleToggleNotifications = () => {
  toggleChannelNotifications(channelId);
 };

 return (
  <div className="flex items-center gap-2">
   <Button
    variant={subscribed ? 'ghost' : 'primary'}
    size="md"
    onClick={handleClick}
    className={cn(
     'flex items-center gap-2',
     subscribed && 'border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200'
    )}
   >
    {subscribed ? 'Unsubscribed' : 'Subscribe'}
    <span className="text-xs opacity-80">{(subscriberCount ?? 0).toLocaleString()}</span>
   </Button>

   {subscribed && (
    <Tooltip.Provider delayDuration={200}>
     <Tooltip.Root>
      <Tooltip.Trigger asChild>
       <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleToggleNotifications}
        className={cn(
         'border border-gray-300 dark:border-gray-600',
         notificationOn && 'text-yellow-500 dark:text-yellow-400'
        )}
       >
        {notificationOn ? <BellRing className="h-4 w-4" /> : <Bell className="h-4 w-4" />}
       </Button>
      </Tooltip.Trigger>
      <Tooltip.Portal>
       <Tooltip.Content
        className="rounded bg-gray-900 text-white text-xs px-2 py-1 shadow-lg"
        sideOffset={6}
       >
        {notificationOn ? 'Notifications on' : 'Notifications off'}
       </Tooltip.Content>
      </Tooltip.Portal>
     </Tooltip.Root>
    </Tooltip.Provider>
   )}
  </div>
 );
}
