import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const error = searchParams.get('error')

    if (error) {
      return NextResponse.redirect(new URL('/admin/settings?gmail_error=1', request.url))
    }

    if (code) {
      // Code'u backend'e gönder
      try {
        const response = await fetch(`${process.env.STRAPI_URL}/api/gmail/callback?code=${code}`, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${process.env.STRAPI_API_TOKEN}`
          }
        })

        if (response.ok) {
          return NextResponse.redirect(new URL('/admin/settings?gmail_success=1', request.url))
        }
      } catch (error) {
        console.error('Auth callback error:', error)
      }
    }

    return NextResponse.redirect(new URL('/admin/settings?gmail_error=1', request.url))
  } catch (error) {
    return NextResponse.redirect(new URL('/admin/settings?gmail_error=1', request.url))
  }
}