'use client';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import React from 'react';
import cn from '@/utils/cn';

interface ModalProps {
 open: boolean;
 onClose: () => void;
 title?: string;
 children: React.ReactNode;
 className?: string;
}

export default function Modal({ open, onClose, title, children, className }: ModalProps) {
 return (
  <Dialog.Root open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
   <Dialog.Portal>
    <Dialog.Overlay className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
    <Dialog.Content
     className={cn(
      'fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2',
      'w-full max-w-lg rounded-xl bg-white dark:bg-gray-900 shadow-2xl',
      'data-[state=open]:animate-in data-[state=closed]:animate-out',
      'data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0',
      'data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95',
      'data-[state=closed]:slide-out-to-left-1/2 data-[state=open]:slide-in-from-left-1/2',
      'data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-top-[48%]',
      className
     )}
    >
     <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
      {title ? (
       <Dialog.Title className="text-lg font-semibold text-gray-900 dark:text-white">
        {title}
       </Dialog.Title>
      ) : (
       <span />
      )}
      <Dialog.Close asChild>
       <button
        className="rounded-full p-1.5 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="Close"
       >
        <X className="h-5 w-5 text-gray-500 dark:text-gray-400" />
       </button>
      </Dialog.Close>
     </div>
     <div className="p-4">{children}</div>
    </Dialog.Content>
   </Dialog.Portal>
  </Dialog.Root>
 );
}
