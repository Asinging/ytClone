'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
    Search,
    Upload,
    Menu,
    Sun,
    Moon,
    LogOut,
    User,
    UserCircle2,
    Bell,
    Users,
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import { useAuthStore } from '@/store/useAuthStore';
import { useUIStore } from '@/store/useUIStore';
import { useDebounce } from '@/hooks/useDebounce';
import cn from '@/utils/cn';
import { clearCurrentUser } from '@/lib/localAuth';

export default function Navbar() {
 const [searchInput, setSearchInput] = useState('');
 const router = useRouter();
 const { user, isAuthenticated, logout } = useAuthStore();
 const { toggleSidebar, toggleTheme, theme, openModal } = useUIStore();
 const debouncedSearch = useDebounce(searchInput, 300);

 const handleLogout = () => {
  clearCurrentUser();
  logout();
  router.push('/login');
 };

 const handleSearch = (e: React.FormEvent) => {
  e.preventDefault();
  const q = debouncedSearch.trim() || searchInput.trim();
  if (q) router.push(`/search?q=${encodeURIComponent(q)}`);
 };

 return (
  <header className="fixed top-0 left-0 right-0 z-40 h-14 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800 flex items-center px-4 gap-4">
   {/* Left: hamburger + logo */}
   <div className="flex items-center gap-2 min-w-0">
    <Button variant="icon" size="sm" onClick={toggleSidebar} aria-label="Toggle sidebar">
     <Menu className="h-5 w-5 text-gray-700 dark:text-gray-200" />
    </Button>
    <Link href="/" className="flex items-center gap-1 select-none">
     <div className="h-7 w-7 rounded bg-red-600 flex items-center justify-center">
      <span className="text-white font-bold text-xs">▶</span>
     </div>
     <span className="font-bold text-gray-900 dark:text-white text-lg hidden sm:block">
      YTClone
     </span>
    </Link>
   </div>

   {/* Center: search */}
   <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-auto flex gap-2">
    <div className="relative flex-1">
     <input
      type="text"
      value={searchInput}
      onChange={(e) => setSearchInput(e.target.value)}
      placeholder="Search"
      className={cn(
       'w-full rounded-full border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900',
       'px-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400',
       'focus:outline-none focus:border-blue-500 dark:focus:border-blue-400'
      )}
     />
    </div>
    <button
     type="submit"
     className="px-4 py-2 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
     aria-label="Search"
    >
     <Search className="h-4 w-4 text-gray-700 dark:text-gray-200" />
    </button>
   </form>

   {/* Right: actions */}
   <div className="flex items-center gap-1">
    <Button variant="icon" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
     {theme === 'dark' ? (
      <Sun className="h-5 w-5 text-gray-200" />
     ) : (
      <Moon className="h-5 w-5 text-gray-700" />
     )}
    </Button>

    {isAuthenticated ? (
     <>
      <Button
       variant="ghost"
       size="sm"
       onClick={() => openModal('upload')}
       className="hidden sm:flex items-center gap-1"
      >
       <Upload className="h-4 w-4" />
       <span>Upload</span>
      </Button>

      <DropdownMenu.Root>
       <DropdownMenu.Trigger asChild>
        <button className="rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 ml-1">
         <Avatar
          src={user?.avatarUrl ?? null}
          name={user?.username ?? 'User'}
          size="sm"
         />
        </button>
       </DropdownMenu.Trigger>
       <DropdownMenu.Portal>
        <DropdownMenu.Content
         className="z-50 min-w-48 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg p-1"
         align="end"
         sideOffset={6}
        >
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none"
          onSelect={() => router.push('/profile')}
         >
          <User className="h-4 w-4" />
          Profile
         </DropdownMenu.Item>
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none"
          onSelect={() => router.push('/my-channel')}
         >
          <UserCircle2 className="h-4 w-4" />
          My Channel
         </DropdownMenu.Item>
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none"
          onSelect={() => router.push('/subscriptions')}
         >
          <Users className="h-4 w-4" />
          Subscriptions
         </DropdownMenu.Item>
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none"
          onSelect={() => router.push('/notifications')}
         >
          <Bell className="h-4 w-4" />
          Notifications
         </DropdownMenu.Item>
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-200 outline-none"
          onSelect={() => router.push('/studio')}
         >
          <Upload className="h-4 w-4" />
          Your Studio
         </DropdownMenu.Item>
         <DropdownMenu.Separator className="my-1 h-px bg-gray-200 dark:bg-gray-700" />
         <DropdownMenu.Item
          className="flex items-center gap-2 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 outline-none"
          onSelect={handleLogout}
         >
          <LogOut className="h-4 w-4" />
          Sign out
         </DropdownMenu.Item>
        </DropdownMenu.Content>
       </DropdownMenu.Portal>
      </DropdownMenu.Root>
     </>
    ) : (
     <Button
      variant="ghost"
      size="sm"
      onClick={() => openModal('login')}
      className="flex items-center gap-1 border border-blue-500 text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20"
     >
      <User className="h-4 w-4" />
      <span className="hidden sm:inline">Sign in</span>
     </Button>
    )}
   </div>
  </header>
 );
}
