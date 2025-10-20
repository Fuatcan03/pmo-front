// components/tickets/conversation-thread.tsx
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { Ticket } from '@/types/ticket';
import type { TicketReply } from '@/types/ticket-reply';

interface ConversationThreadProps {
  ticket: Ticket;
  replies: TicketReply[];
}

export function ConversationThread({ ticket, replies }: ConversationThreadProps) {
  const getReplyContent = (reply: TicketReply) => {
    return reply.attributes?.content || reply.content || '';
  };

  const getReplyType = (reply: TicketReply) => {
    return reply.attributes?.responseType || reply.responseType || 'comment';
  };

  const getReplyDate = (reply: TicketReply) => {
    return reply.attributes?.createdAt || reply.createdAt || '';
  };

  const isInternal = (reply: TicketReply) => {
    return reply.attributes?.isInternal || reply.isInternal || false;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Konuşma Geçmişi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Original Ticket Message */}
        <div className="flex gap-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-blue-100 text-blue-800">
              {ticket.customerName.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{ticket.customerName}</span>
              <Badge variant="outline" className="text-xs">
                Müşteri
              </Badge>
              <span className="text-xs text-gray-500">
                {new Date(ticket.createdAt).toLocaleString('tr-TR')}
              </span>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>
            </div>
          </div>
        </div>

        {/* Replies */}
        {replies.map((reply) => (
          <div key={reply.id} className="flex gap-4">
            <Avatar className="h-8 w-8">
              <AvatarFallback className={
                isInternal(reply) ? 'bg-orange-100 text-orange-800' : 'bg-green-100 text-green-800'
              }>
                D
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className="font-medium text-sm">Destek Ekibi</span>
                <Badge variant={isInternal(reply) ? "secondary" : "default"} className="text-xs">
                  {isInternal(reply) ? 'İç Not' : 'Müşteri Yanıtı'}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  {getReplyType(reply)}
                </Badge>
                <span className="text-xs text-gray-500">
                  {new Date(getReplyDate(reply)).toLocaleString('tr-TR')}
                </span>
              </div>
              <div className={`rounded-lg p-4 ${
                isInternal(reply) ? 'bg-orange-50 border border-orange-200' : 'bg-blue-50 border border-blue-200'
              }`}>
                <p className="text-sm whitespace-pre-wrap">{getReplyContent(reply)}</p>
              </div>
            </div>
          </div>
        ))}

        {replies.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>Henüz yanıt bulunmuyor.</p>
            <p className="text-sm">İlk yanıtı siz gönderin!</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}