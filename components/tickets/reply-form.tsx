// components/tickets/reply-form.tsx
'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import { TicketReplyCreateData } from '@/types/ticket-reply';

const formSchema = z.object({
  content: z.string().min(1, 'Mesaj alanı zorunludur'),
  responseType: z.enum(['comment', 'status_change', 'assignment', 'resolution']),
  isInternal: z.boolean(),
  attachments: z.array(z.instanceof(File)).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface ReplyFormProps {
  onSubmit: (data: TicketReplyCreateData & { attachments?: File[] }) => Promise<void>;
  isSubmitting: boolean;
}

export function ReplyForm({ onSubmit, isSubmitting }: ReplyFormProps) {
  const { register, handleSubmit, formState: { errors }, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      content: '',
      responseType: 'comment',
      isInternal: false,
      attachments: undefined,
    },
  });

  const onSubmitForm = async (data: FormData) => {
    await onSubmit({
      ...data,
      ticket: 0, // This will be set by parent
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setValue('attachments', files);
  };

  const responseType = watch('responseType');
  const isInternal = watch('isInternal');

  return (
    <Card className="border-none shadow-lg">
      <CardHeader>
        <CardTitle className="text-lg font-semibold">Yanıt Gönder</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="responseType">Yanıt Türü</Label>
            <Select
              value={responseType}
              onValueChange={(value: 'comment' | 'status_change' | 'assignment' | 'resolution') => setValue('responseType', value)}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="comment">Email Yanıtı (Devam Ediyor)</SelectItem>
                <SelectItem value="status_change">Durum Değişikliği</SelectItem>
                <SelectItem value="assignment">Atama</SelectItem>
                <SelectItem value="resolution">Çözüm (Tamamlandı)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="isInternal"
              checked={isInternal}
              onCheckedChange={(checked) => setValue('isInternal', !!checked)}
            />
            <Label htmlFor="isInternal" className="text-sm font-normal">
              İç not (müşteriye gönderme)
            </Label>
          </div>

          <div className="space-y-2">
            <Label htmlFor="content">Mesaj</Label>
            <Textarea
              id="content"
              {...register('content')}
              placeholder="Yanıtınızı buraya yazın..."
              rows={6}
              disabled={isSubmitting}
              className={errors.content ? 'border-red-500' : ''}
            />
            {errors.content && (
              <p className="text-sm text-red-500">{errors.content.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="attachments">Dosya Ekle</Label>
            <input
              type="file"
              multiple
              onChange={handleFileChange}
              className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20 disabled:opacity-50"
              disabled={isSubmitting}
            />
          </div>

          <Button 
            type="submit" 
            disabled={isSubmitting}
            className="w-full flex items-center justify-center"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Gönderiliyor...
              </>
            ) : (
              'Yanıtı Gönder'
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}