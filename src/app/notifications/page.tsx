'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Bell } from 'lucide-react';
import { useChannels } from '@/context/ChannelContext';
import { getCurrentUser } from '@/lib/localAuth';
import { formatDate } from '@/utils/formatDate';

export default function NotificationsPage() {
  const router = useRouter();
  const { notifications } = useChannels();

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      router.replace('/login?returnUrl=%2Fnotifications');
    }
  }, [router]);

  return (
    <div className="p-4 sm:p-6 max-w-3xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Notifications</h1>

      {notifications.length === 0 ? (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 p-10 text-center">
          <Bell className="h-8 w-8 mx-auto text-gray-400 mb-3" />
          <p className="text-gray-700 dark:text-gray-200 font-medium">No notifications yet</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Turn on channel notifications to see updates here.
          </p>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-800">
          {notifications.map((item) => (
            <div key={item?.id} className="p-4">
              <p className="text-sm text-gray-900 dark:text-gray-100">{item?.message ?? ''}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {formatDate(item?.createdAt ?? '')}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
