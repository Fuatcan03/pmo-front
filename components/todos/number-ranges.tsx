"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Save, Send, User, Clock, CheckCircle2, AlertCircle } from "lucide-react"
import { sendTicketCompletionEmail } from "@/lib/email"
import { useToast } from "@/hooks/use-toast"

interface Ticket {
  id: number
  title: string
  description: string
  statusticket: string
  priority: string
  category: string
  customerName: string
  customerEmail: string
  ticketNumber: string
  createdAt: string
  assignedUsers?: Array<{
    id: number
    username: string
    avatar?: string
  }>
}

interface TicketDetailModalProps {
  ticket: Ticket
  isOpen: boolean
  onClose: () => void
}

export function TicketDetailModal({ ticket, isOpen, onClose }: TicketDetailModalProps) {
  const { toast } = useToast()
  const [status, setStatus] = useState(ticket.statusticket)
  const [priority, setPriority] = useState(ticket.priority)
  const [response, setResponse] = useState("")
  const [isAssigned, setIsAssigned] = useState(false)
  const [assignedUsers, setAssignedUsers] = useState<
    Array<{
      id: number
      username: string
      avatar?: string
    }>
  >(ticket.assignedUsers || [])
  const [currentUser, setCurrentUser] = useState<{ id: number; username: string } | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const [isSending, setIsSending] = useState(false)

  useEffect(() => {
    // Get current user from localStorage or auth context
    const user = localStorage.getItem("user")
    if (user) {
      const userData = JSON.parse(user)
      setCurrentUser({ id: userData.id, username: userData.username })

      // Check if current user is assigned
      const isUserAssigned = assignedUsers.some((u) => u.id === userData.id)
      setIsAssigned(isUserAssigned)
    }
  }, [assignedUsers])

  const handleTakeTicket = async () => {
    if (!currentUser) return

    try {
      const token = localStorage.getItem("jwt")

      // Add current user to assigned users
      const updatedUsers = [
        ...assignedUsers,
        {
          id: currentUser.id,
          username: currentUser.username,
        },
      ]

      // Update ticket with new assigned user
      const response = await fetch(`http://localhost:1337/api/support-tickets/${ticket.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: {
            assignedUsers: updatedUsers.map((u) => u.id),
          },
        }),
      })

      if (!response.ok) throw new Error("Failed to assign ticket")

      setAssignedUsers(updatedUsers)
      setIsAssigned(true)

      toast({
        title: "Başarılı",
        description: "Ticket üzerinize alındı",
      })
    } catch (error) {
      console.error("Error assigning ticket:", error)
      toast({
        title: "Hata",
        description: "Ticket alınırken bir hata oluştu",
        variant: "destructive",
      })
    }
  }

  const handleUpdate = async () => {
    setIsSaving(true)
    try {
      const token = localStorage.getItem("jwt")

      const updateData: any = {
        statusticket: status,
        priority: priority,
      }

      if (response.trim()) {
        updateData.response = response
      }

      const res = await fetch(`http://localhost:1337/api/support-tickets/${ticket.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ data: updateData }),
      })

      if (!res.ok) throw new Error("Failed to update ticket")

      toast({
        title: "Başarılı",
        description: "Ticket güncellendi",
      })

      onClose()
    } catch (error) {
      console.error("Error updating ticket:", error)
      toast({
        title: "Hata",
        description: "Ticket güncellenirken bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  const handleSendAndComplete = async () => {
    if (!response.trim()) {
      toast({
        title: "Uyarı",
        description: "Lütfen müşteriye gönderilecek yanıtı yazın",
        variant: "destructive",
      })
      return
    }

    setIsSending(true)
    try {
      const token = localStorage.getItem("jwt")

      // Update ticket status to resolved
      const updateRes = await fetch(`http://localhost:1337/api/support-tickets/${ticket.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          data: {
            statusticket: "resolved",
            priority: priority,
            response: response,
          },
        }),
      })

      if (!updateRes.ok) throw new Error("Failed to update ticket")

      // Send professional email to customer
      const emailSent = await sendTicketCompletionEmail(
        [ticket.customerEmail],
        ticket.ticketNumber,
        ticket.title,
        response,
        currentUser?.username || "Destek Ekibi",
      )

      if (emailSent) {
        toast({
          title: "Başarılı",
          description: "Ticket tamamlandı ve müşteriye email gönderildi",
        })
      } else {
        toast({
          title: "Uyarı",
          description: "Ticket güncellendi ancak email gönderilemedi",
          variant: "destructive",
        })
      }

      onClose()
    } catch (error) {
      console.error("Error completing ticket:", error)
      toast({
        title: "Hata",
        description: "İşlem sırasında bir hata oluştu",
        variant: "destructive",
      })
    } finally {
      setIsSending(false)
    }
  }

  const getStatusConfig = (status: string) => {
    const configs = {
      open: { label: "Açık", icon: AlertCircle, class: "bg-red-50 text-red-700 border-red-200" },
      in_progress: { label: "Devam Ediyor", icon: Clock, class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
      resolved: { label: "Çözüldü", icon: CheckCircle2, class: "bg-green-50 text-green-700 border-green-200" },
      closed: { label: "Kapandı", icon: CheckCircle2, class: "bg-gray-50 text-gray-700 border-gray-200" },
    }
    return configs[status as keyof typeof configs] || configs.open
  }

  const statusConfig = getStatusConfig(status)
  const StatusIcon = statusConfig.icon

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{ticket.title}</DialogTitle>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline" className="font-mono">
              #{ticket.ticketNumber}
            </Badge>
            <Badge className={statusConfig.class}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {statusConfig.label}
            </Badge>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-4">
          {/* Assigned Users Section */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-blue-900 flex items-center gap-2">
                <User className="h-4 w-4" />
                Üzerinde Çalışanlar
              </h3>
              {!isAssigned && (
                <Button size="sm" onClick={handleTakeTicket} className="bg-blue-600 hover:bg-blue-700">
                  Üzerime Al
                </Button>
              )}
            </div>

            {assignedUsers.length > 0 ? (
              <div className="space-y-2">
                {assignedUsers.map((user) => (
                  <div key={user.id} className="flex items-center gap-3 bg-white rounded-md p-2">
                    <Avatar className="h-8 w-8">
                      <AvatarFallback className="bg-blue-500 text-white text-sm">
                        {user.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{user.username}</p>
                      <p className="text-xs text-gray-500">Bu ticket üzerinde çalışıyor</p>
                    </div>
                    {user.id === currentUser?.id && (
                      <Badge variant="outline" className="text-xs">
                        Siz
                      </Badge>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-blue-700">Henüz kimse bu ticket üzerinde çalışmıyor</p>
            )}
          </div>

          {/* Ticket Details */}
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-gray-700">Müşteri</label>
              <p className="text-base mt-1">{ticket.customerName}</p>
              <p className="text-sm text-gray-500">{ticket.customerEmail}</p>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700">Açıklama</label>
              <p className="text-base mt-1 bg-gray-50 p-3 rounded-md">{ticket.description}</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Durum</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Açık</SelectItem>
                    <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                    <SelectItem value="resolved">Çözüldü</SelectItem>
                    <SelectItem value="closed">Kapandı</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700 block mb-2">Öncelik</label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Düşük</SelectItem>
                    <SelectItem value="medium">Orta</SelectItem>
                    <SelectItem value="high">Yüksek</SelectItem>
                    <SelectItem value="urgent">Acil</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-2">Müşteriye Yanıt</label>
              <Textarea
                value={response}
                onChange={(e) => setResponse(e.target.value)}
                placeholder="Müşteriye gönderilecek yanıtı buraya yazın..."
                rows={6}
                className="resize-none"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            <Button
              onClick={handleUpdate}
              disabled={isSaving || isSending}
              variant="outline"
              className="flex-1 bg-transparent"
            >
              <Save className="h-4 w-4 mr-2" />
              {isSaving ? "Kaydediliyor..." : "Güncelle"}
            </Button>
            <Button
              onClick={handleSendAndComplete}
              disabled={isSaving || isSending || !response.trim()}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              <Send className="h-4 w-4 mr-2" />
              {isSending ? "Gönderiliyor..." : "Tamamla ve Gönder"}
            </Button>
          </div>

          <p className="text-xs text-gray-500 text-center">
            <strong>Güncelle:</strong> Sadece ticket bilgilerini kaydeder (email gönderilmez)
            <br />
            <strong>Tamamla ve Gönder:</strong> Ticket'ı çözüldü olarak işaretler ve müşteriye profesyonel email
            gönderir
          </p>
        </div>
      </DialogContent>
    </Dialog>
  )
}
