'use client';
import * as Progress from '@radix-ui/react-progress';
import { useUploadStore } from '@/store/useUploadStore';
import cn from '@/utils/cn';

export default function UploadProgress() {
 const { uploadProgress, uploadStatus, fileName } = useUploadStore();

 const statusLabels: Record<string, string> = {
  idle: '',
  uploading: 'Uploading...',
  processing: 'Processing video...',
  success: 'Upload complete!',
  error: 'Upload failed',
 };

 const statusColors: Record<string, string> = {
  uploading: 'bg-blue-500',
  processing: 'bg-yellow-500',
  success: 'bg-green-500',
  error: 'bg-red-500',
  idle: 'bg-blue-500',
 };

 return (
  <div className="flex flex-col gap-3">
   {fileName && (
    <p className="text-sm font-medium text-gray-700 dark:text-gray-300 truncate">
     {fileName}
    </p>
   )}
   <Progress.Root
    value={uploadProgress}
    max={100}
    className="relative h-2 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700"
   >
    <Progress.Indicator
     className={cn(
      'h-full rounded-full transition-all duration-300 ease-out',
      statusColors[uploadStatus] ?? 'bg-blue-500'
     )}
     style={{ width: `${uploadProgress}%` }}
    />
   </Progress.Root>
   <div className="flex items-center justify-between text-sm">
    <span
     className={cn(
      'font-medium',
      uploadStatus === 'success' && 'text-green-600 dark:text-green-400',
      uploadStatus === 'error' && 'text-red-600 dark:text-red-400',
      !['success', 'error'].includes(uploadStatus) && 'text-gray-600 dark:text-gray-400'
     )}
    >
     {statusLabels[uploadStatus]}
    </span>
    <span className="text-gray-500 dark:text-gray-400">{uploadProgress}%</span>
   </div>
  </div>
 );
}
