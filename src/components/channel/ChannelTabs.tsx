'use client';
import cn from '@/utils/cn';

type Tab = 'Videos' | 'About';

interface ChannelTabsProps {
 activeTab: Tab;
 onChange: (tab: Tab) => void;
}

const TABS: Tab[] = ['Videos', 'About'];

export default function ChannelTabs({ activeTab, onChange }: ChannelTabsProps) {
 return (
  <div className="border-b border-gray-200 dark:border-gray-800 px-4 sm:px-6">
   <div className="flex gap-0">
    {TABS.map((tab) => (
     <button
      key={tab}
      onClick={() => onChange(tab)}
      className={cn(
       'px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px',
       activeTab === tab
        ? 'border-white dark:border-white text-gray-900 dark:text-white'
        : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
      )}
     >
      {tab}
     </button>
    ))}
   </div>
  </div>
 );
}
