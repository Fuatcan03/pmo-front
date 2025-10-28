export type SimpleUser = {
  id: number
  username: string
  email: string
  firstName?: string
  lastName?: string
}

export interface Ticket {
  id: number
  title: string
  description: string
  customerName: string
  customerEmail: string
  ticketNumber: string
  statusticket: "open" | "in_progress" | "resolved" | "closed"
  priority: "low" | "medium" | "high" | "critical"
  createdAt: string
  updatedAt: string
  assignedTo?: any
  createdBy?: any
  assignedUser?: SimpleUser | null
  claimedBy?: SimpleUser | null
  claimedAt?: string | null
  workingBy?: SimpleUser | null
  completedBy?: SimpleUser | null
  completedAt?: string | null
  attachments?: Array<{
    id: number
    name: string
    url: string
    mime: string
    size: number
  }>
  gmailMessageId?: string
  gmailThreadId?: string
  originalEmailData?: {
    to?: string[]
    cc?: string[]
    bcc?: string[]
    from?: string
    replyTo?: string
  } | null
}

export interface TicketCreateData {
  title: string
  description: string
  customerName: string
  customerEmail: string
  priority: "low" | "medium" | "high" | "critical"
}
