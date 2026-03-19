'use client';

import Navbar from './Navbar';
import Sidebar from './Sidebar';
import { useUIStore } from '@/store/useUIStore';
import UploadModal from '@/components/upload/UploadModal';
import LoginModal from '@/components/auth/LoginModal';
import cn from '@/utils/cn';

export default function AppLayout({ children }: { children: React.ReactNode }) {
 const { isSidebarOpen, activeModal, closeModal } = useUIStore();

 return (
  <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-white">
   <Navbar />
   <Sidebar />
   <main
    className={cn(
     'pt-14 min-h-screen transition-all duration-200 ease-in-out',
     isSidebarOpen ? 'ml-56' : 'ml-16'
    )}
   >
    {children}
   </main>
   <UploadModal open={activeModal === 'upload'} onClose={closeModal} />
   <LoginModal open={activeModal === 'login'} onClose={closeModal} />
  </div>
 );
}
