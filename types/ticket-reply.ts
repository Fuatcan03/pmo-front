// types/ticket-reply.ts
export interface TicketReply {
  id: number;
  attributes?: {
    content: string;
    isInternal: boolean;
    responseType: 'comment' | 'status_change' | 'assignment' | 'resolution';
    createdAt: string;
    updatedAt: string;
    publishedAt?: string;
    ticket?: {
      data?: {
        id: number;
        attributes?: any;
      }
    };
    attachments?: {
      data?: any[];
    };
  };
  content?: string;
  isInternal?: boolean;
  responseType?: 'comment' | 'status_change' | 'assignment' | 'resolution';
  createdAt?: string;
  updatedAt?: string;
  publishedAt?: string;
  ticket?: any;
}

export interface TicketReplyCreateData {
  ticket: number;
  content: string;
  isInternal: boolean;
  responseType: 'comment' | 'status_change' | 'assignment' | 'resolution';
  emailSent?: boolean;
}