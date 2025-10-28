// app/dashboard/tickets/[id]/page.tsx
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { getTicketById, updateTicket } from "@/lib/tickets"
import { createReply, getTicketReplies } from "@/lib/ticket-replies"
import { TicketHeader } from "@/components/tickets/ticket-header"
import { ConversationThread } from "@/components/tickets/conversation-thread"
import { ReplyForm } from "@/components/tickets/reply-form"
import { AssignTicketDialog } from "@/components/tickets/assign-ticket-dialog"
import { Card, CardContent } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { AlertCircle, Loader2, UserPlus, Download, FileArchive } from "lucide-react"
import type { Ticket } from "@/types/ticket"
import type { TicketReply } from "@/types/ticket-reply"

export default function TicketDetailPage() {
  const params = useParams()
  const router = useRouter()
  const ticketId = params.id as string

  const [ticket, setTicket] = useState<Ticket | null>(null)
  const [replies, setReplies] = useState<TicketReply[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)

  useEffect(() => {
    const userStr = localStorage.getItem("user")
    if (userStr) {
      setCurrentUser(JSON.parse(userStr))
    }
    fetchTicketData()
  }, [ticketId])

  const fetchTicketData = async () => {
    try {
      setLoading(true)
      setError(null)
      const ticketData = await getTicketById(Number.parseInt(ticketId))
      setTicket(ticketData)

      if (ticketData) {
        const ticketReplies = await getTicketReplies(ticketData.id)
        setReplies(ticketReplies)
      }
    } catch (err) {
      console.error("Error fetching ticket:", err)
      setError("Ticket bilgileri yüklenirken bir hata oluştu")
    } finally {
      setLoading(false)
    }
  }

  const handleSendReply = async (replyData: any) => {
    if (!ticket) return

    setSending(true)
    try {
      const newReply = await createReply({
        ...replyData,
        ticket: ticket.id,
        userId: currentUser?.id,
      })

      setReplies((prev) => [newReply, ...prev])

      if (newReply.ticket) {
        setTicket(newReply.ticket)
      } else {
        const updatedTicket = await getTicketById(ticket.id)
        setTicket(updatedTicket)
      }

      alert("Yanıt başarıyla gönderildi!")
    } catch (err) {
      console.error("Error sending reply:", err)
      alert("Yanıt gönderilirken bir hata oluştu")
    } finally {
      setSending(false)
    }
  }

  const handleUpdateStatus = async (newStatus: Ticket["statusticket"]) => {
    if (!ticket) return

    try {
      await updateTicket(ticket.id, {
        statusticket: newStatus,
      })
      const updatedTicket = await getTicketById(ticket.id)
      setTicket(updatedTicket)
      alert("Ticket durumu güncellendi!")
    } catch (err) {
      console.error("Error updating status:", err)
      alert("Durum güncellenirken hata oluştu")
    }
  }

  const handleClaimTicket = async () => {
    if (!ticket || !currentUser) return

    try {
      const token = localStorage.getItem("jwt")
      const response = await fetch(`http://localhost:1337/api/support-tickets/${ticket.id}/claim`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId: currentUser.id }),
      })

      if (!response.ok) throw new Error("Failed to claim ticket")

      alert("Ticket başarıyla üzerinize alındı!")
      fetchTicketData()
    } catch (err) {
      console.error("Error claiming ticket:", err)
      alert("Ticket üzerine alınamadı")
    }
  }

  const handleDownloadAttachments = async () => {
    if (!ticket || !ticket.attachments || ticket.attachments.length === 0) return

    try {
      // Create a simple download for each file
      // In production, you'd want to create a ZIP on the backend
      ticket.attachments.forEach((attachment: any) => {
        const url = `http://localhost:1337${attachment.url}`
        window.open(url, "_blank")
      })
    } catch (err) {
      console.error("Error downloading attachments:", err)
      alert("Dosyalar indirilemedi")
    }
  }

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
    )
  }

  if (error || !ticket) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl font-semibold text-gray-900 mb-2">{error || "Ticket Bulunamadı"}</h1>
            <p className="text-gray-600 text-sm mb-6">
              {error ? "Lütfen tekrar deneyin." : "Belirtilen ticket mevcut değil."}
            </p>
            <Button onClick={() => router.push("/dashboard/tickets")} className="w-full sm:w-auto">
              Ticket Listesine Dön
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  const canClaim = !ticket.claimedBy && !ticket.assignedUser
  const isAssignedToMe = ticket.claimedBy?.id === currentUser?.id || ticket.assignedUser?.id === currentUser?.id

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <TicketHeader ticket={ticket} onStatusChange={handleUpdateStatus} />

        <div className="mt-4 flex gap-2">
          {canClaim && (
            <Button onClick={handleClaimTicket} className="bg-green-600 hover:bg-green-700">
              Üzerime Al
            </Button>
          )}
          <Button onClick={() => setAssignDialogOpen(true)} variant="outline">
            <UserPlus className="h-4 w-4 mr-2" />
            Kullanıcıya Ata
          </Button>
          {ticket.attachments && ticket.attachments.length > 0 && (
            <Button onClick={handleDownloadAttachments} variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Ekleri İndir ({ticket.attachments.length})
            </Button>
          )}
        </div>

        {(ticket.claimedBy || ticket.assignedUser) && (
          <Card className="mt-4">
            <CardContent className="p-4">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-blue-100 text-blue-800">
                    {(ticket.claimedBy?.username || ticket.assignedUser?.username || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{ticket.claimedBy ? "Üzerinde Çalışan" : "Atanan Kullanıcı"}</p>
                  <p className="text-sm text-gray-600">
                    {ticket.claimedBy?.username || ticket.assignedUser?.username}
                    {ticket.claimedBy?.email && ` (${ticket.claimedBy.email})`}
                  </p>
                  {ticket.claimedAt && (
                    <p className="text-xs text-gray-500">{new Date(ticket.claimedAt).toLocaleString("tr-TR")}</p>
                  )}
                </div>
                {isAssignedToMe && <Badge className="ml-auto bg-green-100 text-green-800">Sizin Ticketiniz</Badge>}
              </div>
            </CardContent>
          </Card>
        )}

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
                          <p>
                            <strong>Adı:</strong> {ticket.customerName}
                          </p>
                          <p>
                            <strong>Email:</strong> {ticket.customerEmail}
                          </p>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <h4 className="text-sm font-semibold text-gray-900">Ticket Bilgileri</h4>
                        <div className="space-y-2 text-sm text-gray-600">
                          <p>
                            <strong>Oluşturulma:</strong> {new Date(ticket.createdAt).toLocaleString("tr-TR")}
                          </p>
                          <p>
                            <strong>Güncelleme:</strong> {new Date(ticket.updatedAt).toLocaleString("tr-TR")}
                          </p>
                          <p>
                            <strong>Ticket No:</strong> {ticket.ticketNumber}
                          </p>
                          <p>
                            <strong>Durum:</strong>
                            <span
                              className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                ticket.statusticket === "open"
                                  ? "bg-red-100 text-red-800"
                                  : ticket.statusticket === "in_progress"
                                    ? "bg-yellow-100 text-yellow-800"
                                    : ticket.statusticket === "resolved"
                                      ? "bg-green-100 text-green-800"
                                      : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {ticket.statusticket}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {ticket.attachments && ticket.attachments.length > 0 && (
                      <div className="mt-6 pt-6 border-t">
                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Ekler</h4>
                        <div className="space-y-2">
                          {ticket.attachments.map((attachment: any, index: number) => (
                            <div key={index} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                              <FileArchive className="h-4 w-4 text-gray-600" />
                              <span className="text-sm flex-1">{attachment.name}</span>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => window.open(`http://localhost:1337${attachment.url}`, "_blank")}
                              >
                                <Download className="h-4 w-4" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          <div className="space-y-6">
            <ReplyForm
              onSubmit={handleSendReply}
              isSubmitting={sending}
              defaultTo={ticket.customerEmail}
              defaultCustomerName={ticket.customerName}
            />

            <Card className="border-none shadow-lg">
              <CardContent className="p-6">
                <h4 className="text-sm font-semibold text-gray-900 mb-4">Durum Bilgisi</h4>
                <div className="space-y-3 text-sm text-gray-600">
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      <strong>Email Yanıtı:</strong> Ticket "Devam Ediyor" olur
                    </span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      <strong>Çözüm:</strong> Ticket "Tamamlandı" olur
                    </span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      <strong>İç Not:</strong> Durum değişmez
                    </span>
                  </p>
                  <p className="flex items-start">
                    <span className="mr-2">•</span>
                    <span>
                      <strong>Durum Değişikliği:</strong> Manuel olarak güncellenir
                    </span>
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <AssignTicketDialog
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        ticketId={ticket.id}
        currentAssignee={ticket.assignedUser || ticket.claimedBy}
        onAssignSuccess={fetchTicketData}
      />
    </div>
  )
}
