// API client for Strapi backend
const STRAPI_URL = process.env.STRAPI_URL || 'http://localhost:1337'
const API_TOKEN = process.env.STRAPI_API_TOKEN

export const apiClient = {
  async createTicket(ticketData: any) {
    const response = await fetch(`${STRAPI_URL}/api/support-tickets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${API_TOKEN}`
      },
      body: JSON.stringify({ data: ticketData }),
    })
    
    if (!response.ok) {
      throw new Error(`Ticket creation failed: ${response.statusText}`)
    }
    
    return await response.json()
  },

  async uploadFile(file: File) {
    const formData = new FormData()
    formData.append('files', file)
    
    const response = await fetch(`${STRAPI_URL}/api/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`
      },
      body: formData,
    })
    
    if (!response.ok) {
      throw new Error(`File upload failed: ${response.statusText}`)
    }
    
    return await response.json()
  },

  // Diğer API metodları
  async getTickets() {
    const response = await fetch(`${STRAPI_URL}/api/support-tickets?populate=*`, {
      headers: {
        'Authorization': `Bearer ${API_TOKEN}`
      }
    })
    return await response.json()
  }
}