"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Loader2 } from "lucide-react"
import { AuthService } from "@/lib/auth"
import type { User } from "@/types/user"
import { getToken } from "@/lib/token-utils"

type SimpleUser = {
  id: number
  username: string
  email: string
  firstName?: string
  lastName?: string
}

interface AssignTicketDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  ticketId: number
  currentAssignee?: SimpleUser | User | null
  onAssignSuccess: () => void
}

export function AssignTicketDialog({
  open,
  onOpenChange,
  ticketId,
  currentAssignee,
  onAssignSuccess,
}: AssignTicketDialogProps) {
  const [users, setUsers] = useState<User[]>([])
  const [selectedUserId, setSelectedUserId] = useState<string>("")
  const [loading, setLoading] = useState(false)
  const [fetchingUsers, setFetchingUsers] = useState(true)

  useEffect(() => {
    if (open) {
      fetchUsers()
    }
  }, [open])

  const fetchUsers = async () => {
    try {
      setFetchingUsers(true)
      const allUsers = await AuthService.getAllUsers()
      setUsers(allUsers)
      if (currentAssignee) {
        setSelectedUserId(currentAssignee.id.toString())
      }
    } catch (error) {
      console.error("Error fetching users:", error)
    } finally {
      setFetchingUsers(false)
    }
  }

  const handleAssign = async () => {
    if (!selectedUserId) return

    try {
      setLoading(true)
      const token = getToken()
      const currentUser = JSON.parse(localStorage.getItem("user") || "{}")

      const response = await fetch(`http://localhost:1337/api/support-tickets/${ticketId}/assign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          userId: Number.parseInt(selectedUserId),
          assignerId: currentUser.id,
        }),
      })

      if (!response.ok) {
        throw new Error("Failed to assign ticket")
      }

      alert("Ticket başarıyla atandı!")
      onAssignSuccess()
      onOpenChange(false)
    } catch (error) {
      console.error("Error assigning ticket:", error)
      alert("Ticket atanamadı")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ticket Ata</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          {fetchingUsers ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <>
              <div className="space-y-2">
                <Label>Kullanıcı Seç</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger>
                    <SelectValue placeholder="Kullanıcı seçin" />
                  </SelectTrigger>
                  <SelectContent>
                    {users.map((user) => (
                      <SelectItem key={user.id} value={user.id.toString()}>
                        {user.firstName} {user.lastName} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => onOpenChange(false)}>
                  İptal
                </Button>
                <Button onClick={handleAssign} disabled={!selectedUserId || loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Atanıyor...
                    </>
                  ) : (
                    "Ata"
                  )}
                </Button>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
