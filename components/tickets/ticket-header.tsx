"use client"

import type { Ticket } from "@/types/ticket"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

interface TicketHeaderProps {
  ticket: Ticket
  onStatusChange: (status: Ticket["statusticket"]) => void
}

const getStatusConfig = (status: string) => {
  switch (status) {
    case "open":
      return { label: "Açık - Yanıt Bekliyor", variant: "secondary" as const }
    case "in_progress":
      return { label: "Devam Ediyor - Yanıtlandı", variant: "default" as const }
    case "resolved":
      return { label: "Tamamlandı - Çözüldü", variant: "default" as const }
    case "closed":
      return { label: "Kapandı", variant: "outline" as const }
    default:
      return { label: status, variant: "secondary" as const }
  }
}

export function TicketHeader({ ticket, onStatusChange }: TicketHeaderProps) {
  const statusConfig = getStatusConfig(ticket.statusticket)

  const workingUser = ticket.claimedBy || ticket.assignedUser

  return (
    <div className="bg-white border-b">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex justify-between items-start">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
              <span className="text-sm text-gray-500">#{ticket.ticketNumber}</span>
              {workingUser && (
                <div className="flex items-center gap-2 text-sm text-gray-600 bg-blue-50 px-3 py-1 rounded-full">
                  <Avatar className="h-5 w-5">
                    <AvatarFallback className="bg-blue-200 text-blue-800 text-xs">
                      {workingUser.username?.charAt(0).toUpperCase() || "U"}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium">{workingUser.username}</span>
                  <span className="text-gray-400">üzerinde çalışıyor</span>
                </div>
              )}
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-2">{ticket.title}</h1>
            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                {ticket.customerName}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                {ticket.customerEmail}
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                {new Date(ticket.createdAt).toLocaleDateString("tr-TR")}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Select value={ticket.statusticket} onValueChange={onStatusChange}>
              <SelectTrigger className="w-64">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="open">Açık - Yanıt Bekliyor</SelectItem>
                <SelectItem value="in_progress">Devam Ediyor - Yanıtlandı</SelectItem>
                <SelectItem value="resolved">Tamamlandı - Çözüldü</SelectItem>
                <SelectItem value="closed">Kapandı</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
    </div>
  )
}
