"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { TodoService, type Todo } from "@/lib/todos"
import { Calendar, User, FileText, Download, Upload } from "lucide-react"

interface TodoDetailDialogProps {
  todo: Todo
  open: boolean
  onOpenChange: (open: boolean) => void
  onUpdate: (todo: Todo) => void
}

export function TodoDetailDialog({ todo, open, onOpenChange, onUpdate }: TodoDetailDialogProps) {
  const [newStatus, setNewStatus] = useState(todo.status)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()

  const handleStatusChange = async (status: Todo["status"]) => {
    setIsLoading(true)
    try {
      await TodoService.updateTodoStatus(todo.id, status)
      const updatedTodo = { ...todo, status, updatedAt: new Date().toISOString() }
      onUpdate(updatedTodo)
      setNewStatus(status)

      toast({
        title: "Durum Güncellendi",
        description: `Todo durumu "${getStatusText(status)}" olarak güncellendi.`,
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: "Durum güncellenirken bir hata oluştu.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Bekliyor"
      case "in-progress":
        return "Devam Ediyor"
      case "completed":
        return "Tamamlandı"
      default:
        return status
    }
  }

  const getPriorityText = (priority: string) => {
    switch (priority) {
      case "high":
        return "Yüksek"
      case "medium":
        return "Orta"
      case "low":
        return "Düşük"
      default:
        return priority
    }
  }

  const getNumberTypeText = (type: string) => {
    switch (type) {
      case "vakif":
        return "Vakıf Numarası"
      case "fatura":
        return "Fatura Numarası"
      case "depozit1":
        return "Depozit Numarası 1"
      case "depozit2":
        return "Depozit Numarası 2"
      case "depozit3":
        return "Depozit Numarası 3"
      default:
        return "Genel"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("tr-TR")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <span>{todo.id}</span>
            <Badge variant="outline">{getPriorityText(todo.priority)}</Badge>
            <Badge variant={newStatus === "completed" ? "default" : "secondary"}>{getStatusText(newStatus)}</Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Todo Info */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">{todo.title}</h3>
            <p className="text-muted-foreground">{todo.description}</p>

            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>Atanan: {todo.assignedTo}</span>
              </div>
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" />
                <span>Atayan: {todo.assignedBy}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <span>Oluşturulma: {formatDate(todo.createdAt)}</span>
              </div>
              {todo.dueDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  <span>Bitiş: {formatDate(todo.dueDate)}</span>
                </div>
              )}
            </div>

            {todo.numberType && todo.numberRange && (
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">{getNumberTypeText(todo.numberType)}</h4>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-lg">
                    {todo.numberRange.start} - {todo.numberRange.end}
                  </span>
                  <Badge variant="outline">{todo.numberRange.end - todo.numberRange.start} adet</Badge>
                </div>
              </div>
            )}
          </div>

          {/* Status Update */}
          <div className="flex items-center gap-4 p-4 border rounded-lg">
            <span className="text-sm font-medium">Durum Güncelle:</span>
            <Select value={newStatus} onValueChange={handleStatusChange}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">Bekliyor</SelectItem>
                <SelectItem value="in-progress">Devam Ediyor</SelectItem>
                <SelectItem value="completed">Tamamlandı</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Files */}
          <div className="space-y-4">
            <h4 className="font-medium">Dosyalar</h4>

            {todo.excelFile && (
              <div className="flex items-center justify-between p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-600" />
                  <div>
                    <p className="font-medium">{todo.excelFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {Math.round(todo.excelFile.size / 1024)} KB • {formatDate(todo.excelFile.uploadedAt)}
                    </p>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  İndir
                </Button>
              </div>
            )}

            {todo.completedFile && (
              <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-green-600" />
                  <div>
                    <p className="font-medium">{todo.completedFile.name}</p>
                    <p className="text-sm text-muted-foreground">
                      {Math.round(todo.completedFile.size / 1024)} KB • {formatDate(todo.completedFile.uploadedAt)}
                    </p>
                    <Badge variant="default" className="bg-green-100 text-green-800 mt-1">
                      Tamamlanmış Dosya
                    </Badge>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-1" />
                  İndir
                </Button>
              </div>
            )}

            {!todo.completedFile && newStatus !== "completed" && (
              <div className="p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground">Tamamlanan dosyayı yükleyin</p>
                <Button variant="outline" size="sm" className="mt-2 bg-transparent">
                  Dosya Yükle
                </Button>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
