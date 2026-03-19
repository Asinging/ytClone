'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Home,
    TrendingUp,
    History,
    Film,
    Compass,
    Users,
    UserCircle2,
    Bell,
    Download,
} from 'lucide-react';
import { useUIStore } from '@/store/useUIStore';
import cn from '@/utils/cn';

interface NavItem {
 to: string;
 label: string;
 icon: React.ReactNode;
}

const navItems: NavItem[] = [
 { to: '/', label: 'Home', icon: <Home className="h-5 w-5" /> },
 { to: '/trending', label: 'Trending', icon: <TrendingUp className="h-5 w-5" /> },
 { to: '/explore', label: 'Explore', icon: <Compass className="h-5 w-5" /> },
 { to: '/subscriptions', label: 'Subscriptions', icon: <Users className="h-5 w-5" /> },
 { to: '/my-channel', label: 'My Channel', icon: <UserCircle2 className="h-5 w-5" /> },
 { to: '/notifications', label: 'Notifications', icon: <Bell className="h-5 w-5" /> },
 { to: '/studio', label: 'Studio', icon: <Film className="h-5 w-5" /> },
 { to: '/history', label: 'History', icon: <History className="h-5 w-5" /> },
 { to: '/downloads', label: 'Downloads', icon: <Download className="h-5 w-5" /> },
];

export default function Sidebar() {
 const { isSidebarOpen } = useUIStore();
 const pathname = usePathname();

 return (
  <aside
   className={cn(
    'fixed left-0 top-14 z-30 h-[calc(100vh-3.5rem)] bg-white dark:bg-gray-950 border-r border-gray-200 dark:border-gray-800 overflow-y-auto transition-all duration-200 ease-in-out',
    isSidebarOpen ? 'w-56' : 'w-16'
   )}
  >
   <nav className="flex flex-col gap-1 p-2 pt-4">
    {navItems.map((item) => {
     const isActive = item.to === '/' ? pathname === '/' : (pathname ?? '').startsWith(item.to);
     return (
      <Link
       key={item.to}
       href={item.to}
       className={cn(
        'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
        isActive
         ? 'bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white'
         : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white',
        !isSidebarOpen && 'justify-center'
       )}
      >
       {item.icon}
       {isSidebarOpen && <span className="truncate">{item.label}</span>}
      </Link>
     );
    })}
   </nav>
  </aside>
 );
}
