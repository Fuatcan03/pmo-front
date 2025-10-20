"use client"

import { CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Button } from "@/components/ui/button"
import type { User } from "@/lib/messages"
import { Users, Circle } from "lucide-react"

interface UserListProps {
  users: User[]
  currentUserId: string
  onUserSelect: (userId: string) => void
}

export function UserList({ users, currentUserId, onUserSelect }: UserListProps) {
  const otherUsers = users.filter((user) => user.id !== currentUserId)

  const formatLastSeen = (lastSeen?: string) => {
    if (!lastSeen) return "Hiç görülmedi"

    const date = new Date(lastSeen)
    const now = new Date()
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))

    if (diffInHours < 1) return "Az önce görüldü"
    if (diffInHours < 24) return `${diffInHours} saat önce görüldü`
    if (diffInHours < 48) return "Dün görüldü"
    return `${date.toLocaleDateString("tr-TR")} tarihinde görüldü`
  }

  return (
    <>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Takım Üyeleri
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <ScrollArea className="h-80">
          <div className="space-y-1 p-4">
            {otherUsers.map((user) => (
              <Button
                key={user.id}
                variant="ghost"
                className="w-full h-auto p-3 justify-start bg-transparent"
                onClick={() => onUserSelect(user.id)}
              >
                <div className="flex items-center gap-3 w-full">
                  <div className="relative">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user.avatar || "/user-avatar.jpg"} alt={user.name} />
                      <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div
                      className={`absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background ${
                        user.isOnline ? "bg-green-500" : "bg-gray-400"
                      }`}
                    />
                  </div>

                  <div className="flex-1 text-left space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{user.name}</p>
                      <div className="flex items-center gap-1">
                        <Circle
                          className={`h-2 w-2 ${user.isOnline ? "fill-green-500 text-green-500" : "fill-gray-400 text-gray-400"}`}
                        />
                        <span className="text-xs text-muted-foreground">
                          {user.isOnline ? "Çevrimiçi" : "Çevrimdışı"}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    {!user.isOnline && user.lastSeen && (
                      <p className="text-xs text-muted-foreground">{formatLastSeen(user.lastSeen)}</p>
                    )}
                  </div>
                </div>
              </Button>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </>
  )
}
