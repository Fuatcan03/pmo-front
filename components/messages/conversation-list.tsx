"use client"

import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import type { Conversation, User } from "@/lib/messages"
import { MessageSquare } from "lucide-react"

interface ConversationListProps {
  conversations: Conversation[]
  users: User[]
  currentUserId: string
  selectedConversation: string | null
  onConversationSelect: (userId: string) => void
}

export function ConversationList({
  conversations,
  users,
  currentUserId,
  selectedConversation,
  onConversationSelect,
}: ConversationListProps) {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Az önce"
    if (diffInHours < 24) return `${diffInHours}s önce`
    if (diffInHours < 48) return "Dün"
    return date.toLocaleDateString("tr-TR")
  }

  const getOtherUserId = (conversation: Conversation) => {
    return conversation.participants.find((id) => id !== currentUserId) || ""
  }

  const getOtherUser = (conversation: Conversation) => {
    const otherUserId = getOtherUserId(conversation)
    return users.find((user) => user.id === otherUserId)
  }

  return (
    <>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="h-5 w-5" />
          Konuşmalar
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-80">
          <div className="space-y-1 p-4">
            {conversations.map((conversation) => {
              const otherUser = getOtherUser(conversation)
              const otherUserId = getOtherUserId(conversation)
              const isSelected = selectedConversation === otherUserId

              if (!otherUser) return null

              return (
                <Button
                  key={conversation.id}
                  variant={isSelected ? "secondary" : "ghost"}
                  className="w-full h-auto p-3 justify-start bg-transparent"
                  onClick={() => onConversationSelect(otherUserId)}
                >
                  <div className="flex items-center gap-3 w-full">
                    <div className="relative">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={otherUser.avatar || "/user-avatar.jpg"} alt={otherUser.name} />
                        <AvatarFallback>{otherUser.name.charAt(0)}</AvatarFallback>
                      </Avatar>
                      {otherUser.isOnline && (
                        <div className="absolute -bottom-1 -right-1 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
                      )}
                    </div>

                    <div className="flex-1 text-left space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="font-medium text-sm">{otherUser.name}</p>
                        <div className="flex items-center gap-1">
                          {conversation.lastMessage && (
                            <span className="text-xs text-muted-foreground">
                              {formatTime(conversation.lastMessage.createdAt)}
                            </span>
                          )}
                          {conversation.unreadCount > 0 && (
                            <Badge variant="destructive" className="h-5 w-5 p-0 text-xs">
                              {conversation.unreadCount}
                            </Badge>
                          )}
                        </div>
                      </div>
                      {conversation.lastMessage && (
                        <p className="text-xs text-muted-foreground line-clamp-1">
                          {conversation.lastMessage.senderId === currentUserId ? "Sen: " : ""}
                          {conversation.lastMessage.content}
                        </p>
                      )}
                    </div>
                  </div>
                </Button>
              )
            })}

            {conversations.length === 0 && (
              <div className="text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground mb-2" />
                <p className="text-sm text-muted-foreground">Henüz konuşma yok</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </>
  )
}
