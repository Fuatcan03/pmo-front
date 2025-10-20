import { NextResponse } from "next/server"

export async function GET() {
  try {
    const response = await fetch(`${process.env.STRAPI_URL}/api/support-tickets?populate=*`, {
      headers: {
        Authorization: `Bearer ${process.env.STRAPI_API_TOKEN}`,
      },
    })

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    return NextResponse.json({ error: "Server error" }, { status: 500 })
  }
}
