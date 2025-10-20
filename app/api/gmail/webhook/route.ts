import { type NextRequest, NextResponse } from "next/server"
import { gmailService } from "@/lib/gmail-api"
import { apiClient } from "@/lib/api"

// Gmail webhook endpoint for receiving push notifications
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Verify the webhook is from Google
    const authHeader = request.headers.get("authorization")
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    // Extract message data from webhook
    const { message } = body
    if (!message?.data) {
      return NextResponse.json({ error: "No message data" }, { status: 400 })
    }

    // Decode the message
    const decodedData = JSON.parse(Buffer.from(message.data, "base64").toString("utf-8"))

    const { emailAddress, historyId } = decodedData

    // Only process emails for our target address
    if (emailAddress !== "fuatcanagcabay08@gmail.com") {
      return NextResponse.json({ message: "Email not for target address" })
    }

    // Get recent messages
    const recentMessages = await gmailService.getNewMessages(
      new Date(Date.now() - 5 * 60 * 1000), // Last 5 minutes
    )

    // Create tickets for new messages
    for (const email of recentMessages) {
      await createTicketFromEmail(email)
    }

    return NextResponse.json({ message: "Webhook processed successfully" })
  } catch (error) {
    console.error("Gmail webhook error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

async function createTicketFromEmail(email: any) {
  try {
    // Generate ticket number
    const ticketNumber = `TK-${Date.now()}`

    // Determine priority based on subject keywords
    let priority = "medium"
    const subject = email.subject.toLowerCase()
    if (subject.includes("urgent") || subject.includes("acil") || subject.includes("kritik")) {
      priority = "high"
    } else if (subject.includes("low") || subject.includes("düşük")) {
      priority = "low"
    }

    // Create ticket data
    const ticketData = {
      title: email.subject,
      description: `Email'den otomatik oluşturuldu:\n\n${email.body}`,
      customerEmail: email.from,
      customerName: email.fromName || email.from,
      statusticket: "pending",
      priority,
      category: "email_support",
      ticketNumber,
      source: "email",
      emailDate: email.date.toISOString(),
      tags: ["email", "auto-created"],
    }

    // Create the ticket
    const response = await apiClient.createTicket(ticketData)

    console.log(`[v0] Created ticket ${ticketNumber} from email: ${email.subject}`)

    // Handle attachments if any
    if (email.attachments && email.attachments.length > 0) {
      for (const attachment of email.attachments) {
        try {
          // Convert base64 to file and upload
          const buffer = Buffer.from(attachment.data, "base64")
          const file = new File([buffer], attachment.filename, {
            type: attachment.mimeType,
          })

          await apiClient.uploadFile(file)
        } catch (attachmentError) {
          console.error("Error uploading attachment:", attachmentError)
        }
      }
    }

    return response
  } catch (error) {
    console.error("Error creating ticket from email:", error)
    throw error
  }
}
