// lib/ticket-replies.ts
import type { TicketReply, TicketReplyCreateData } from "@/types/ticket-reply"
import { getToken } from "./token-utils"

export async function createReply(
  replyData: TicketReplyCreateData & { attachments?: File[]; userId?: number },
): Promise<TicketReply> {
  try {
    const token = getToken()
    if (!token) {
      throw new Error("No authentication token found. Please login again.")
    }

    const requestData = {
      data: {
        ticket: replyData.ticket,
        content: replyData.content,
        isInternal: replyData.isInternal,
        responseType: replyData.responseType,
        to: replyData.to || "",
        cc: replyData.cc || "",
        bcc: replyData.bcc || "",
        userId: replyData.userId,
        emailSent: replyData.responseType === "comment" && !replyData.isInternal,
      },
    }

    console.log("🔄 Creating reply with data:", requestData)

    let response

    if (replyData.attachments && replyData.attachments.length > 0) {
      const formData = new FormData()
      formData.append("data", JSON.stringify(requestData.data))

      replyData.attachments.forEach((file, index) => {
        formData.append(`files.attachments`, file, file.name)
      })

      response = await fetch("http://localhost:1337/api/ticket-replies", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      })
    } else {
      response = await fetch("http://localhost:1337/api/ticket-replies", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(requestData),
      })
    }

    if (!response.ok) {
      const errorText = await response.text()
      console.error("❌ API Error Response:", errorText)
      throw new Error(`Failed to create reply: ${response.status} - ${response.statusText}`)
    }

    const result = await response.json()
    console.log("✅ Reply created successfully:", result)
    return result.data
  } catch (error) {
    console.error("❌ Error creating reply:", error)
    throw error
  }
}

export async function getTicketReplies(ticketId: number): Promise<TicketReply[]> {
  try {
    const token = getToken()
    if (!token) {
      throw new Error("No authentication token")
    }

    const response = await fetch(
      `http://localhost:1337/api/ticket-replies?filters[ticket][id][$eq]=${ticketId}&populate[sentBy][fields][0]=username&populate[sentBy][fields][1]=email&populate[sentBy][fields][2]=firstName&populate[sentBy][fields][3]=lastName&populate[attachments]=*&populate[ticket]=*&sort=createdAt:desc`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    )

    if (!response.ok) {
      throw new Error(`Failed to fetch replies: ${response.status}`)
    }

    const result = await response.json()
    return result.data || []
  } catch (error) {
    console.error("Error fetching replies:", error)
    return []
  }
}
