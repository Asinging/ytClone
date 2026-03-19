'use client';
import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Film, X } from 'lucide-react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import UploadProgress from './UploadProgress';
import { createVideo, uploadVideoFile, VIDEO_QUERY_KEYS } from '@/api/videoApi';
import type { CreateVideoDto, Video } from '@/types/video.types';
import { useUploadStore } from '@/store/useUploadStore';
import { useChannels } from '@/context/ChannelContext';
import cn from '@/utils/cn';

interface UploadModalProps {
  open: boolean;
  onClose: () => void;
}

type Step = 'drop' | 'details' | 'uploading' | 'done';

const detailsSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters').max(100),
  description: z.string().max(5000).optional().default(''),
  category: z.string().min(1, 'Category is required'),
  tags: z.string().optional().default(''),
  isPublished: z.boolean().default(true),
});

type DetailsFormValues = z.infer<typeof detailsSchema>;

export default function UploadModal({ open, onClose }: UploadModalProps) {
  const [step, setStep] = useState<Step>('drop');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const uploadStore = useUploadStore();
  const queryClient = useQueryClient();
  const { ensureUserChannel, publishVideoNotification } = useChannels();

  const { register, handleSubmit, reset: resetForm, formState: { errors } } = useForm<DetailsFormValues>({
    resolver: zodResolver(detailsSchema),
    defaultValues: { isPublished: true },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (file) {
      setSelectedFile(file);
      uploadStore.setFileName(file.name);
      setStep('details');
    }
  }, [uploadStore]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'video/*': [] },
    maxFiles: 1,
  });

  const uploadMutation = useMutation<Video, Error, DetailsFormValues>({
    mutationFn: async (values) => {
      if (!selectedFile) throw new Error('No file selected');
      ensureUserChannel();
      uploadStore.setStatus('uploading');

      const tags = values.tags
        ? values.tags.split(',').map((t) => t.trim()).filter(Boolean)
        : [];

      const dto: CreateVideoDto = {
        title: values.title,
        description: values.description ?? '',
        category: values.category,
        tags,
        isPublished: values.isPublished,
      };

      const video = await createVideo(dto);
      await uploadVideoFile(video.id, selectedFile, (progress) => {
        uploadStore.setProgress(progress);
      });
      uploadStore.setStatus('success');
      uploadStore.setProgress(100);
      return video;
    },
    onSuccess: (video) => {
      setStep('done');
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.studio() });
      void queryClient.invalidateQueries({ queryKey: VIDEO_QUERY_KEYS.all });
      publishVideoNotification(video?.channelId ?? '', video?.title ?? 'Untitled video');
    },
    onError: (err) => {
      uploadStore.setError(err.message);
    },
  });

  const onSubmitDetails = (values: DetailsFormValues) => {
    setStep('uploading');
    uploadMutation.mutate(values);
  };

  const handleClose = () => {
    if (step === 'uploading') return;
    setStep('drop');
    setSelectedFile(null);
    resetForm();
    uploadStore.reset();
    onClose();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Upload Video" className="max-w-2xl">
      {step === 'drop' && (
        <div
          {...getRootProps()}
          className={cn(
            'flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-12 cursor-pointer transition-colors',
            isDragActive
              ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
              : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'
          )}
        >
          <input {...getInputProps()} />
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 dark:bg-gray-800">
            <Upload className="h-8 w-8 text-gray-500 dark:text-gray-400" />
          </div>
          <div className="text-center">
            <p className="text-base font-medium text-gray-700 dark:text-gray-200">
              {isDragActive ? 'Drop your video here' : 'Drag & drop a video file'}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">or click to browse</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">MP4, MOV, AVI, MKV supported</p>
          </div>
        </div>
      )}

      {step === 'details' && selectedFile && (
        <form onSubmit={handleSubmit(onSubmitDetails)} className="flex flex-col gap-4">
          {/* Selected file indicator */}
          <div className="flex items-center gap-3 rounded-lg bg-gray-50 dark:bg-gray-800 p-3">
            <Film className="h-5 w-5 text-blue-500 flex-shrink-0" />
            <span className="text-sm text-gray-700 dark:text-gray-200 truncate flex-1">{selectedFile.name}</span>
            <button
              type="button"
              onClick={() => { setSelectedFile(null); setStep('drop'); }}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Title *</label>
            <input
              {...register('title')}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter video title"
            />
            {errors.title && <p className="text-xs text-red-500">{errors.title.message}</p>}
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Description</label>
            <textarea
              {...register('description')}
              rows={3}
              className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="Tell viewers about your video"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Category *</label>
              <input
                {...register('category')}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="e.g. Technology"
              />
              {errors.category && <p className="text-xs text-red-500">{errors.category.message}</p>}
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300">Tags</label>
              <input
                {...register('tags')}
                className="rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="tag1, tag2, tag3"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" {...register('isPublished')} className="rounded border-gray-300 text-blue-500" />
            <span className="text-sm text-gray-700 dark:text-gray-300">Publish immediately</span>
          </label>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={handleClose}>Cancel</Button>
            <Button type="submit" variant="primary">Upload Video</Button>
          </div>
        </form>
      )}

      {(step === 'uploading' || step === 'done') && (
        <div className="flex flex-col gap-6 py-4">
          <UploadProgress />
          {uploadStore.uploadStatus === 'success' && (
            <Button variant="primary" onClick={handleClose} className="self-end">
              Done
            </Button>
          )}
          {uploadStore.uploadStatus === 'error' && (
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={handleClose}>Close</Button>
              <Button variant="primary" onClick={() => { uploadStore.reset(); setStep('details'); }}>
                Retry
              </Button>
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
