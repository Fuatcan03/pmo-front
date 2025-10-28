// types/ticket-reply.ts
export interface TicketReply {
  id: number
  attributes?: {
    content: string
    isInternal: boolean
    responseType: "comment" | "status_change" | "assignment" | "resolution"
    createdAt: string
    updatedAt: string
    publishedAt?: string
    ticket?: {
      data?: {
        id: number
        attributes?: any
      }
    }
    attachments?: {
      data?: Array<{
        id: number
        attributes: {
          name: string
          url: string
          mime: string
          size: number
        }
      }>
    }
    to?: string[]
    cc?: string[]
    bcc?: string[]
    from?: string
    createdBy?: {
      data?: {
        id: number
        attributes?: {
          username: string
          email: string
          firstName?: string
          lastName?: string
        }
      }
    }
  }
  content?: string
  isInternal?: boolean
  responseType?: "comment" | "status_change" | "assignment" | "resolution"
  createdAt?: string
  updatedAt?: string
  publishedAt?: string
  ticket?: any
  to?: string[]
  cc?: string[]
  bcc?: string[]
  from?: string
  createdBy?: {
    id: number
    username: string
    email: string
    firstName?: string
    lastName?: string
  }
  attachments?: Array<{
    id: number
    name: string
    url: string
    mime: string
    size: number
  }>
}

export interface TicketReplyCreateData {
  ticket: number
  content: string
  isInternal: boolean
  responseType: "comment" | "status_change" | "assignment" | "resolution"
  emailSent?: boolean
  to?: string[]
  cc?: string[]
  bcc?: string[]
  from?: string
}
