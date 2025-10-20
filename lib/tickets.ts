import { Ticket, TicketCreateData } from '@/types/ticket';

const API_URL = 'http://localhost:1337/api';

export async function getTickets(): Promise<Ticket[]> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;
    
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/support-tickets?populate=*`, {
      headers: headers
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch tickets');
    }

    const data = await response.json();
    return data.data || [];
  } catch (error) {
    console.error('Error fetching tickets:', error);
    return [];
  }
}

export async function getTicketById(id: number): Promise<Ticket | null> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;
    
    const headers: HeadersInit = {};
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_URL}/support-tickets/${id}?populate=*`, {
      headers: headers
    });
    
    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Failed to fetch ticket');
    }

    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error('Error fetching ticket:', error);
    return null;
  }
}

export async function updateTicket(id: number, updates: Partial<Ticket>): Promise<Ticket | null> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    console.log('Updating ticket:', id, 'with:', updates);

    const response = await fetch(`${API_URL}/support-tickets/${id}`, {
      method: 'PUT', // PUT kullan
      headers: headers,
      body: JSON.stringify({ data: updates }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Update ticket error:', errorText);
      throw new Error(`Failed to update ticket: ${response.status}`);
    }

    const data = await response.json();
    return data.data || null;
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
}