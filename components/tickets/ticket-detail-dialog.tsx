"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { TicketService, type Ticket } from "@/lib/tickets"
import { AuthService, type User } from "@/lib/auth"
import { Clock, UserIcon, Mail, Send, Eye, EyeOff } from "lucide-react"

interface TicketDetailDialogProps {
  ticket: Ticket
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: (ticket: Ticket) => void
}

export function TicketDetailDialog({ ticket, open, onOpenChange, onUpdate }: TicketDetailDialogProps) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [newResponse, setNewResponse] = useState("")
  const [isInternal, setIsInternal] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [newStatus, setNewStatus] = useState(ticket.status)
  const { toast } = useToast()

  useEffect(() => {
    const getCurrentUser = async () => {
      const user = await AuthService.getCurrentUser()
      setCurrentUser(user)
    }
    getCurrentUser()
  }, [])

  const handleStatusChange = async (status: Ticket["status"]) => {
    setIsLoading(true)
    try {
      await TicketService.updateTicketStatus(ticket.id, status, currentUser?.name)
      const updatedTicket = { ...ticket, status, updatedAt: new Date().toISOString() }
      onUpdate(updatedTicket)
      setNewStatus(status)

      toast({
        title: "Durum Güncellendi",
        description: `Ticket durumu "${getStatusText(status)}" olarak güncellendi.`,
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: "Durum güncellenirken bir hata oluştu.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleAddResponse = async () => {
    if (!newResponse.trim() || !currentUser) return

    setIsLoading(true)
    try {
      await TicketService.addResponse(ticket.id, newResponse, isInternal, currentUser.name)

      const updatedTicket = {
        ...ticket,
        responses: [
          ...ticket.responses,
          {
            id: `R-${Date.now()}`,
            ticketId: ticket.id,
            message: newResponse,
            isInternal,
            createdBy: currentUser.name,
            createdAt: new Date().toISOString(),
            attachments: [],
          },
        ],
        updatedAt: new Date().toISOString(),
      }

      onUpdate(updatedTicket)
      setNewResponse("")

      toast({
        title: "Yanıt Eklendi",
        description: isInternal ? "İç not eklendi." : "Müşteriye yanıt gönderildi.",
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: "Yanıt eklenirken bir hata oluştu.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Bekliyor"
      case "in-progress":
        return "Devam Ediyor"
      case "completed":
        return "Tamamlandı"
      case "waiting-manager":
        return "Yöneticiye Sorulacak"
      default:
        return status
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "Acil"
      case "high":
        return "Yüksek"
      case "medium":
        return "Orta"
      case "low":
        return "Düşük"
      default:
        return priority
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("tr-TR")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>{ticket.id}</span>
            <Badge variant="outline">{getPriorityText(ticket.priority)}</Badge>
            <Badge variant={newStatus === "completed" ? "default" : "secondary"}>{getStatusText(newStatus)}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Ticket Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{ticket.title}</h3>
            <p className="text-muted-foreground">{ticket.description}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span>{ticket.customerName}</span>
                <span className="text-muted-foreground">({ticket.customerEmail})</span>
              </div>
              {ticket.assignedTo && (
                <div className="flex items-center gap-2">
                  <UserIcon className="h-4 w-4" />
                  <span>Atanan: {ticket.assignedTo}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Oluşturulma: {formatDate(ticket.createdAt)}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>Güncelleme: {formatDate(ticket.updatedAt)}</span>
              </div>
            </div>

            {ticket.tags.length > 0 && (
              <div className="flex gap-2">
                {ticket.tags.map((tag) => (
                  <Badge key={tag} variant="outline">
                    {tag}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Status Update */}
          {currentUser && (
            <div className="flex items-center gap-4 p-4 border rounded-lg">
              <span className="text-sm font-medium">Durum Güncelle:</span>
              <Select value={newStatus} onValueChange={handleStatusChange}>
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">Bekliyor</SelectItem>
                  <SelectItem value="in-progress">Devam Ediyor</SelectItem>
                  <SelectItem value="waiting-manager">Yöneticiye Sorulacak</SelectItem>
                  <SelectItem value="completed">Tamamlandı</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Responses */}
          <div className="space-y-4">
            <h4 className="font-medium">Yanıtlar ({ticket.responses.length})</h4>
            <div className="space-y-3 max-h-60 overflow-y-auto">
              {ticket.responses.map((response) => (
                <div
                  key={response.id}
                  className={`p-4 rounded-lg border ${
                    response.isInternal ? "bg-orange-50 border-orange-200" : "bg-blue-50 border-blue-200"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarImage src="/user-avatar.jpg" alt={response.createdBy} />
                        <AvatarFallback>{response.createdBy.charAt(0)}</AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium">{response.createdBy}</span>
                      <Badge variant={response.isInternal ? "secondary" : "default"} className="text-xs">
                        {response.isInternal ? (
                          <>
                            <EyeOff className="h-3 w-3 mr-1" />
                            İç Not
                          </>
                        ) : (
                          <>
                            <Eye className="h-3 w-3 mr-1" />
                            Müşteri Yanıtı
                          </>
                        )}
                      </Badge>
                    </div>
                    <span className="text-xs text-muted-foreground">{formatDate(response.createdAt)}</span>
                  </div>
                  <p className="text-sm">{response.message}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Add Response */}
          {currentUser && (
            <div className="space-y-4 p-4 border rounded-lg">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium">Yanıt Ekle:</span>
                <div className="flex items-center gap-2">
                  <Button variant={isInternal ? "outline" : "default"} size="sm" onClick={() => setIsInternal(false)}>
                    <Eye className="h-4 w-4 mr-1" />
                    Müşteri Yanıtı
                  </Button>
                  <Button variant={isInternal ? "default" : "outline"} size="sm" onClick={() => setIsInternal(true)}>
                    <EyeOff className="h-4 w-4 mr-1" />
                    İç Not
                  </Button>
                </div>
              </div>
              <Textarea
                value={newResponse}
                onChange={(e) => setNewResponse(e.target.value)}
                placeholder={isInternal ? "İç not yazın..." : "Müşteriye yanıt yazın..."}
                rows={3}
              />
              <Button onClick={handleAddResponse} disabled={!newResponse.trim() || isLoading} className="gap-2">
                <Send className="h-4 w-4" />
                {isLoading ? "Gönderiliyor..." : "Yanıt Gönder"}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
