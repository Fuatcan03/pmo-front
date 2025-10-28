"use client"

// components/tickets/conversation-thread.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Download, FileArchive, Paperclip } from "lucide-react"
import type { Ticket } from "@/types/ticket"
import type { TicketReply } from "@/types/ticket-reply"

interface ConversationThreadProps {
  ticket: Ticket
  replies: TicketReply[]
}

export function ConversationThread({ ticket, replies }: ConversationThreadProps) {
  const getReplyContent = (reply: TicketReply) => {
    return reply.attributes?.content || reply.content || ""
  }

  const getReplyType = (reply: TicketReply) => {
    return reply.attributes?.responseType || reply.responseType || "comment"
  }

  const getReplyDate = (reply: TicketReply) => {
    return reply.attributes?.createdAt || reply.createdAt || ""
  }

  const isInternal = (reply: TicketReply) => {
    return reply.attributes?.isInternal || reply.isInternal || false
  }

  const getSenderName = (reply: TicketReply) => {
    const createdBy = reply.createdBy || reply.attributes?.createdBy?.data?.attributes
    if (createdBy) {
      const firstName = createdBy.firstName || ""
      const lastName = createdBy.lastName || ""
      const fullName = `${firstName} ${lastName}`.trim()
      return fullName || createdBy.username || "Destek Ekibi"
    }
    return "Destek Ekibi"
  }

  const getRecipients = (reply: TicketReply) => {
    const to = reply.attributes?.to || reply.to || ""
    const cc = reply.attributes?.cc || reply.cc || ""
    return { to, cc }
  }

  const getAttachments = (reply: TicketReply) => {
    if (reply.attachments) return reply.attachments
    if (reply.attributes?.attachments?.data) {
      return reply.attributes.attachments.data.map((att) => ({
        id: att.id,
        name: att.attributes.name,
        url: att.attributes.url,
        mime: att.attributes.mime,
        size: att.attributes.size,
      }))
    }
    return []
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Konuşma Geçmişi</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Original Ticket Message */}
        <div className="flex gap-4">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="bg-blue-100 text-blue-800">{ticket.customerName.charAt(0)}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm">{ticket.customerName}</span>
              <Badge variant="outline" className="text-xs">
                Müşteri
              </Badge>
              <span className="text-xs text-gray-500">{new Date(ticket.createdAt).toLocaleString("tr-TR")}</span>
            </div>
            <div className="bg-gray-50 rounded-lg p-4">
              <p className="text-sm whitespace-pre-wrap">{ticket.description}</p>

              {ticket.attachments && ticket.attachments.length > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200">
                  <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                    <Paperclip className="h-3 w-3" />
                    <span>{ticket.attachments.length} dosya eklendi</span>
                  </div>
                  <div className="space-y-1">
                    {ticket.attachments.map((attachment, index) => (
                      <div key={index} className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200">
                        <FileArchive className="h-4 w-4 text-gray-500" />
                        <span className="text-xs flex-1 truncate">{attachment.name}</span>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0"
                          onClick={() => window.open(`http://localhost:1337${attachment.url}`, "_blank")}
                        >
                          <Download className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Replies */}
        {replies.map((reply) => {
          const recipients = getRecipients(reply)
          const attachments = getAttachments(reply)
          return (
            <div key={reply.id} className="flex gap-4">
              <Avatar className="h-8 w-8">
                <AvatarFallback
                  className={isInternal(reply) ? "bg-orange-100 text-orange-800" : "bg-green-100 text-green-800"}
                >
                  {getSenderName(reply).charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-sm">{getSenderName(reply)}</span>
                  <Badge variant={isInternal(reply) ? "secondary" : "default"} className="text-xs">
                    {isInternal(reply) ? "İç Not" : "Müşteri Yanıtı"}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {getReplyType(reply)}
                  </Badge>
                  <span className="text-xs text-gray-500">{new Date(getReplyDate(reply)).toLocaleString("tr-TR")}</span>
                </div>

                {!isInternal(reply) && (recipients.to || recipients.cc) && (
                  <div className="text-xs text-gray-600 space-y-1">
                    {recipients.to && (
                      <div className="flex gap-2">
                        <span className="font-medium">Kime:</span>
                        <span>{recipients.to}</span>
                      </div>
                    )}
                    {recipients.cc && (
                      <div className="flex gap-2">
                        <span className="font-medium">CC:</span>
                        <span>{recipients.cc}</span>
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`rounded-lg p-4 ${
                    isInternal(reply) ? "bg-orange-50 border border-orange-200" : "bg-blue-50 border border-blue-200"
                  }`}
                >
                  <p className="text-sm whitespace-pre-wrap">{getReplyContent(reply)}</p>

                  {attachments.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-300">
                      <div className="flex items-center gap-2 text-xs text-gray-600 mb-2">
                        <Paperclip className="h-3 w-3" />
                        <span>{attachments.length} dosya eklendi</span>
                      </div>
                      <div className="space-y-1">
                        {attachments.map((attachment, index) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 p-2 bg-white rounded border border-gray-200"
                          >
                            <FileArchive className="h-4 w-4 text-gray-500" />
                            <span className="text-xs flex-1 truncate">{attachment.name}</span>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 w-6 p-0"
                              onClick={() => window.open(`http://localhost:1337${attachment.url}`, "_blank")}
                            >
                              <Download className="h-3 w-3" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}

        {replies.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <p>Henüz yanıt bulunmuyor.</p>
            <p className="text-sm">İlk yanıtı siz gönderin!</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
