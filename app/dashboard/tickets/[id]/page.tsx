// app/dashboard/tickets/[id]/page.tsx
'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getTicketById, updateTicket } from '@/lib/tickets';
import { createReply, getTicketReplies } from '@/lib/ticket-replies';
import { TicketHeader } from '@/components/tickets/ticket-header';
import { ConversationThread } from '@/components/tickets/conversation-thread';
import { ReplyForm } from '@/components/tickets/reply-form';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { AlertCircle, Loader2 } from 'lucide-react';
import type { Ticket } from '@/types/ticket';
import type { TicketReply } from '@/types/ticket-reply';

export default function TicketDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [replies, setReplies] = useState<TicketReply[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchTicketData();
  }, [ticketId]);

  const fetchTicketData = async () => {
    try {
      setLoading(true);
      setError(null);
      const ticketData = await getTicketById(parseInt(ticketId));
      setTicket(ticketData);
      
      if (ticketData) {
        const ticketReplies = await getTicketReplies(ticketData.id);
        setReplies(ticketReplies);
      }
    } catch (err) {
      console.error('Error fetching ticket:', err);
      setError('Ticket bilgileri yüklenirken bir hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleSendReply = async (replyData: any) => {
    if (!ticket) return;

    setSending(true);
    try {
      const newReply = await createReply({
        ...replyData,
        ticket: ticket.id,
      });

      setReplies(prev => [newReply, ...prev]);
      
      if (newReply.ticket) {
        setTicket(newReply.ticket);
      } else {
        const updatedTicket = await getTicketById(ticket.id);
        setTicket(updatedTicket);
      }
      
      // Using toast notification would be better in production
      alert('Yanıt başarıyla gönderildi!');
    } catch (err) {
      console.error('Error sending reply:', err);
      alert('Yanıt gönderilirken bir hata oluştu');
    } finally {
      setSending(false);
    }
  };

  const handleUpdateStatus = async (newStatus: Ticket['statusticket']) => {
    if (!ticket) return;

    try {
      await updateTicket(ticket.id, {
        statusticket: newStatus
      });
      const updatedTicket = await getTicketById(ticket.id);
      setTicket(updatedTicket);
      alert('Ticket durumu güncellendi!');
    } catch (err) {
      console.error('Error updating status:', err);
      alert('Durum güncellenirken hata oluştu');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="flex flex-col items-center justify-center p-6">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <p className="mt-4 text-gray-600 text-sm">Ticket yükleniyor...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900 mb-2">
              {error || 'Ticket Bulunamadı'}
            </h1>
            <p className="text-gray-600 text-sm mb-6">
              {error ? 'Lütfen tekrar deneyin.' : 'Belirtilen ticket mevcut değil.'}
            </p>
            <Button 
              onClick={() => router.push('/dashboard/tickets')}
              className="w-full sm:w-auto"
            >
              Ticket Listesine Dön
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <TicketHeader ticket={ticket} onStatusChange={handleUpdateStatus} />
        
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Tabs defaultValue="conversation" className="w-full">
              <TabsList className="grid w-full grid-cols-2 bg-white rounded-lg p-1">
                <TabsTrigger 
                  value="conversation" 
                  className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-md"
                >
                  Konuşma
                </TabsTrigger>
                <TabsTrigger 
                  value="details" 
                  className="data-[state=active]:bg-primary data-[state=active]:text-white rounded-md"
                >
                  Detaylar
                </TabsTrigger>
              </TabsList>
              
              <TabsContent value="conversation" className="mt-6">
                <ConversationThread ticket={ticket} replies={replies} />
              </TabsContent>
              
              <TabsContent value="details" className="mt-6">
                <Card className="border-none shadow-lg">
                  <CardContent className="p-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900">Müşteri Bilgileri</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><strong>Adı:</strong> {ticket.customerName}</p>
                          <p><strong>Email:</strong> {ticket.customerEmail}</p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900">Ticket Bilgileri</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p><strong>Oluşturulma:</strong> {new Date(ticket.createdAt).toLocaleString('tr-TR')}</p>
                          <p><strong>Güncelleme:</strong> {new Date(ticket.updatedAt).toLocaleString('tr-TR')}</p>
                          <p><strong>Ticket No:</strong> {ticket.ticketNumber}</p>
                          <p><strong>Durum:</strong> 
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              ticket.statusticket === 'open' ? 'bg-red-100 text-red-800' :
                              ticket.statusticket === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                              ticket.statusticket === 'resolved' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {ticket.statusticket}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <ReplyForm onSubmit={handleSendReply} isSubmitting={sending} />
            
            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-4">Durum Bilgisi</h4>
                <div className="space-y-3 text-sm text-gray-600">
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span><strong>Email Yanıtı:</strong> Ticket "Devam Ediyor" olur</span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span><strong>Çözüm:</strong> Ticket "Tamamlandı" olur</span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span><strong>İç Not:</strong> Durum değişmez</span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span><strong>Durum Değişikliği:</strong> Manuel olarak güncellenir</span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}