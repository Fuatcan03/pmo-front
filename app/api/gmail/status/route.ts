import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Environment variables kontrolü
    if (!process.env.STRAPI_URL || !process.env.STRAPI_API_TOKEN) {
      return NextResponse.json({ 
        connected: false,
        note: 'Backend configuration missing'
      })
    }

    // Backend'den bağlantı durumunu kontrol et
    try {
      const response = await fetch(`${process.env.STRAPI_URL}/api/gmail/status`, {
        headers: {
          'Authorization': `Bearer ${process.env.STRAPI_API_TOKEN}`
        }
      })

      if (response.ok) {
        const data = await response.json()
        return NextResponse.json({ 
          connected: data.connected || false,
          note: data.note || 'Backend status check'
        })
      }
    } catch (error) {
      // Backend'e ulaşılamazsa
      console.warn('Backend not reachable, using mock status')
    }

    // Mock status - development için
    return NextResponse.json({ 
      connected: false,
      note: 'Backend not available, using mock data'
    })
  } catch (error) {
    return NextResponse.json({ 
      connected: false,
      note: 'Status check failed'
    })
  }
}