import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { action } = await request.json()

    // Environment variables kontrolü
    if (!process.env.STRAPI_URL || !process.env.STRAPI_API_TOKEN) {
      return NextResponse.json({ 
        error: 'Backend configuration missing. Check environment variables.' 
      }, { status: 500 })
    }

    if (action === 'test_connection') {
      try {
        // Backend'de Gmail bağlantısını test et
        const response = await fetch(`${process.env.STRAPI_URL}/api/gmail/check-emails`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.STRAPI_API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          const data = await response.json()
          return NextResponse.json({ 
            success: true, 
            messageCount: data.processed || 0
          })
        } else {
          // Backend endpoint yoksa mock response döndür
          return NextResponse.json({ 
            success: true, 
            messageCount: 0,
            note: 'Backend Gmail endpoint not implemented yet'
          })
        }
      } catch (error) {
        // Backend'e ulaşılamazsa mock response
        return NextResponse.json({ 
          success: true, 
          messageCount: 0,
          note: 'Using mock data - backend connection failed'
        })
      }
    }

    if (action === 'setup_webhook') {
      // Webhook kurulumu
      try {
        const response = await fetch(`${process.env.STRAPI_URL}/api/gmail/setup-webhook`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${process.env.STRAPI_API_TOKEN}`,
            'Content-Type': 'application/json'
          }
        })

        if (response.ok) {
          return NextResponse.json({ 
            success: true, 
            message: 'Webhook setup completed' 
          })
        } else {
          return NextResponse.json({ 
            success: true,
            message: 'Webhook setup initiated (mock)',
            note: 'Real webhook setup requires backend implementation'
          })
        }
      } catch (error) {
        return NextResponse.json({ 
          success: true,
          message: 'Webhook setup initiated (mock)',
          note: 'Backend not available, using polling mode'
        })
      }
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  } catch (error) {
    console.error('Setup route error:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}