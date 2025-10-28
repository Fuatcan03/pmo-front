// pmo-front/types/ticket.ts

export type Ticket = {
  id: number;
  title: string;
  description: string;
  statusticket: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high';
  customerEmail: string;
  customerName: string;
  category: 'gmail' | 'other' | 'sap_functional' | 'data_issue' | 'system_access';
  ticketNumber: string;
  createdAt: string;
  updatedAt: string;

  // Backend'den gelen opsiyonel alanlar
  assignedUser?: {
    id: number;
    username: string;
    email: string;
  } | null;
  status?: 'open' | 'in_progress' | 'resolved' | 'closed';
};

export type TicketReply = {
  id: number;
  message: string;
  createdAt: string;
  ticketId: number;
  user: {
    id: number;
    username: string;
    email: string;
  };
};
