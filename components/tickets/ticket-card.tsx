"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Clock, User, Mail, Calendar, UserCheck } from "lucide-react"
import { useRouter } from "next/navigation"
import type { Ticket } from "@/types/ticket"

interface TicketCardProps {
  ticket: Ticket
  onClaim?: (ticketId: number) => void
  currentUserId?: number
}

export function TicketCard({ ticket, onClaim, currentUserId }: TicketCardProps) {
  const router = useRouter()

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-red-100 text-red-800"
      case "in_progress":
        return "bg-yellow-100 text-yellow-800"
      case "resolved":
        return "bg-green-100 text-green-800"
      case "closed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
      case "critical":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "medium":
        return "bg-blue-100 text-blue-800"
      case "low":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const canClaim = !ticket.claimedBy && !ticket.assignedUser

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1" onClick={() => router.push(`/dashboard/tickets/${ticket.id}`)}>
            <div className="flex items-center gap-3 mb-2">
              <h3 className="text-lg font-semibold text-gray-900">{ticket.title}</h3>
              <Badge className={getStatusColor(ticket.statusticket)}>{ticket.statusticket}</Badge>
              <Badge className={getPriorityColor(ticket.priority)}>{ticket.priority}</Badge>
            </div>

            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{ticket.description}</p>

            <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>{ticket.customerName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <span className="truncate">{ticket.customerEmail}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>{new Date(ticket.createdAt).toLocaleDateString("tr-TR")}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>#{ticket.ticketNumber}</span>
              </div>
            </div>

            {(ticket.claimedBy || ticket.assignedUser) && (
              <div className="mt-4 flex items-center gap-2 p-2 bg-blue-50 rounded-lg">
                <Avatar className="h-6 w-6">
                  <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                    {(ticket.claimedBy?.username || ticket.assignedUser?.username || "U").charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-xs font-medium text-blue-900">
                    {ticket.claimedBy ? "Üzerinde Çalışan" : "Atanan"}
                  </p>
                  <p className="text-xs text-blue-700">{ticket.claimedBy?.username || ticket.assignedUser?.username}</p>
                </div>
                {(ticket.claimedBy?.id === currentUserId || ticket.assignedUser?.id === currentUserId) && (
                  <Badge className="bg-green-100 text-green-800 text-xs">Sizin</Badge>
                )}
              </div>
            )}
          </div>

          {canClaim && onClaim && (
            <Button
              size="sm"
              variant="outline"
              className="ml-4 bg-green-50 hover:bg-green-100 text-green-700 border-green-200"
              onClick={(e) => {
                e.stopPropagation()
                onClaim(ticket.id)
              }}
            >
              <UserCheck className="h-4 w-4 mr-1" />
              Üzerime Al
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
