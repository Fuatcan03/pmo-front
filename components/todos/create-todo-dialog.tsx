"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { useToast } from "@/hooks/use-toast"
import { TodoService } from "@/lib/todos"
import { Plus } from "lucide-react"

export function CreateTodoDialog() {
  const [open, setOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    assignedTo: "Fuatcan", // Default value set to "Fuatcan"
    priority: "medium" as const,
    dueDate: "",
    numberType: "" as const,
    startNumber: "",
    endNumber: "",
  })
  const { toast } = useToast()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    try {
      const todoData = {
        ...formData,
        assignedBy: "Takım Lideri", // Mock - will be current user
        numberRange:
          formData.startNumber && formData.endNumber
            ? {
                start: Number.parseInt(formData.startNumber),
                end: Number.parseInt(formData.endNumber),
              }
            : undefined,
      }

      await TodoService.createTodo(todoData)

      toast({
        title: "Todo Oluşturuldu",
        description: "Yeni görev başarıyla sisteme eklendi.",
      })

      setOpen(false)
      setFormData({
        title: "",
        description: "",
        assignedTo: "Fuatcan", // Reset default value to "Fuatcan"
        priority: "medium",
        dueDate: "",
        numberType: "",
        startNumber: "",
        endNumber: "",
      })

      // Refresh page to show new todo
      window.location.reload()
    } catch (error) {
      toast({
        title: "Hata",
        description: "Todo oluşturulurken bir hata oluştu.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Yeni Todo
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Yeni Todo Oluştur</DialogTitle>
          <DialogDescription>Takım üyesine yeni görev atayın.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Görev Başlığı</Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Kısa ve açıklayıcı başlık"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Açıklama</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Görevin detaylı açıklaması..."
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="assignedTo">Atanan Kişi</Label>
              <Select
                value={formData.assignedTo}
                onValueChange={(value) => setFormData({ ...formData, assignedTo: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Fuatcan">Fuatcan</SelectItem>
                  <SelectItem value="Ahmet">Ahmet</SelectItem>
                  <SelectItem value="Hasan">Hasan</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="priority">Öncelik</Label>
              <Select
                value={formData.priority}
                onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Düşük</SelectItem>
                  <SelectItem value="medium">Orta</SelectItem>
                  <SelectItem value="high">Yüksek</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="dueDate">Bitiş Tarihi</Label>
            <Input
              id="dueDate"
              type="datetime-local"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="numberType">Numara Türü (Opsiyonel)</Label>
            <Select
              value={formData.numberType}
              onValueChange={(value: any) => setFormData({ ...formData, numberType: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Genel Görev</SelectItem>
                <SelectItem value="vakif">Vakıf Numarası</SelectItem>
                <SelectItem value="fatura">Fatura Numarası</SelectItem>
                <SelectItem value="depozit1">Depozit Numarası 1</SelectItem>
                <SelectItem value="depozit2">Depozit Numarası 2</SelectItem>
                <SelectItem value="depozit3">Depozit Numarası 3</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {formData.numberType && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startNumber">Başlangıç Numarası</Label>
                <Input
                  id="startNumber"
                  type="number"
                  value={formData.startNumber}
                  onChange={(e) => setFormData({ ...formData, startNumber: e.target.value })}
                  placeholder="1000"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endNumber">Bitiş Numarası</Label>
                <Input
                  id="endNumber"
                  type="number"
                  value={formData.endNumber}
                  onChange={(e) => setFormData({ ...formData, endNumber: e.target.value })}
                  placeholder="1200"
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              İptal
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading ? "Oluşturuluyor..." : "Todo Oluştur"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
