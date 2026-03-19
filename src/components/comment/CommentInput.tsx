'use client';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Send } from 'lucide-react';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import cn from '@/utils/cn';

const schema = z.object({
 name: z.string().min(1, 'Name is required').max(50),
 text: z.string().min(1, 'Comment cannot be empty').max(2000),
});

type FormValues = z.infer<typeof schema>;

interface CommentInputProps {
 videoId: string;
 onAddComment: (name: string, text: string) => void;
}

export default function CommentInput({ onAddComment }: CommentInputProps) {
 const [focused, setFocused] = useState(false);

 const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
  resolver: zodResolver(schema),
 });

 const onSubmit = (values: FormValues) => {
  onAddComment(values.name, values.text);
  reset();
  setFocused(false);
 };

 return (
  <form onSubmit={handleSubmit(onSubmit)} className="flex gap-3">
   <Avatar src={null} name="Guest" size="sm" />
   <div className="flex-1 flex flex-col gap-2">
    {focused && (
     <input
      {...register('name')}
      placeholder="Your name"
      className={cn(
       'w-full rounded-lg border-b border-gray-300 dark:border-gray-600 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors py-1'
      )}
     />
    )}
    {errors.name && focused && (
     <p className="text-xs text-red-500">{errors.name.message}</p>
    )}
    <textarea
     {...register('text')}
     rows={focused ? 3 : 1}
     placeholder="Add a comment..."
     onFocus={() => setFocused(true)}
     className={cn(
      'w-full resize-none rounded-lg border-b border-gray-300 dark:border-gray-600 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors py-1'
     )}
    />
    {errors.text && (
     <p className="text-xs text-red-500">{errors.text.message}</p>
    )}
    {focused && (
     <div className="flex justify-end gap-2">
      <Button
       type="button"
       variant="ghost"
       size="sm"
       onClick={() => { reset(); setFocused(false); }}
      >
       Cancel
      </Button>
      <Button
       type="submit"
       variant="primary"
       size="sm"
       className="flex items-center gap-1.5"
      >
       <Send className="h-4 w-4" />
       Comment
      </Button>
     </div>
    )}
   </div>
  </form>
 );
}
