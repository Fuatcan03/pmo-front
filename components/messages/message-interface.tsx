"use client"

import { useState, useEffect } from "react"
import { Card } from "@/components/ui/card"
import { MessageService, type User, type Conversation, type Message } from "@/lib/messages"
import { AuthService, type User as AuthUser } from "@/lib/auth"
import { ConversationList } from "./conversation-list"
import { ChatWindow } from "./chat-window"
import { UserList } from "./user-list"

export function MessageInterface() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const initializeData = async () => {
      try {
        const user = await AuthService.getCurrentUser()
        setCurrentUser(user)

        if (user) {
          const [usersData, conversationsData] = await Promise.all([
            MessageService.getUsers(),
            MessageService.getConversations(user.id.toString()),
          ])

          setUsers(usersData)
          setConversations(conversationsData)
        }
      } catch (error) {
        console.error("Failed to initialize message data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeData()
  }, [])

  const handleConversationSelect = async (userId: string) => {
    if (!currentUser) return

    try {
      const messagesData = await MessageService.getMessages(currentUser.id.toString(), userId)
      setMessages(messagesData)
      setSelectedConversation(userId)

      // Mark messages as read
      const unreadMessages = messagesData.filter((msg) => !msg.isRead && msg.receiverId === currentUser.id.toString())
      for (const message of unreadMessages) {
        await MessageService.markAsRead(message.id)
      }

      // Update conversation unread count
      setConversations((prev) =>
        prev.map((conv) => (conv.participants.includes(userId) ? { ...conv, unreadCount: 0 } : conv)),
      )
    } catch (error) {
      console.error("Failed to load messages:", error)
    }
  }

  const handleSendMessage = async (receiverId: string, content: string) => {
    if (!currentUser) return

    try {
      const receiverUser = users.find((u) => u.id === receiverId)
      if (!receiverUser) return

      const newMessage = await MessageService.sendMessage(
        currentUser.id.toString(),
        currentUser.name,
        receiverId,
        receiverUser.name,
        content,
      )

      setMessages((prev) => [...prev, newMessage])

      // Update conversations
      const updatedConversations = await MessageService.getConversations(currentUser.id.toString())
      setConversations(updatedConversations)
    } catch (error) {
      console.error("Failed to send message:", error)
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  if (!currentUser) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Kullanıcı bilgileri yüklenemedi.</p>
      </div>
    )
  }

  return (
    <div className="flex h-full gap-4">
      {/* Sidebar */}
      <div className="w-80 space-y-4">
        <Card className="h-1/2">
          <ConversationList
            conversations={conversations}
            users={users}
            currentUserId={currentUser.id.toString()}
            selectedConversation={selectedConversation}
            onConversationSelect={handleConversationSelect}
          />
        </Card>
        <Card className="h-1/2">
          <UserList users={users} currentUserId={currentUser.id.toString()} onUserSelect={handleConversationSelect} />
        </Card>
      </div>

      {/* Chat Area */}
      <Card className="flex-1">
        {selectedConversation ? (
          <ChatWindow
            messages={messages}
            currentUserId={currentUser.id.toString()}
            receiverId={selectedConversation}
            receiverName={users.find((u) => u.id === selectedConversation)?.name || ""}
            onSendMessage={handleSendMessage}
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <p className="text-lg font-medium text-muted-foreground">Mesajlaşmaya başlayın</p>
              <p className="text-sm text-muted-foreground">
                Sol taraftan bir konuşma seçin veya yeni bir sohbet başlatın
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}
