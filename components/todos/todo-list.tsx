"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { TodoService, type Todo } from "@/lib/todos"
import { TodoDetailDialog } from "./todo-detail-dialog"
import { User, FileText, Download, Calendar, CheckCircle, Play, Pause } from "lucide-react"

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null)

  useEffect(() => {
    const loadTodos = async () => {
      try {
        const data = await TodoService.getTodos()
        setTodos(data)
      } catch (error) {
        console.error("Failed to load todos:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadTodos()
  }, [])

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="default" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Tamamlandı
          </Badge>
        )
      case "in-progress":
        return (
          <Badge variant="secondary" className="bg-blue-100 text-blue-800">
            <Play className="h-3 w-3 mr-1" />
            Devam Ediyor
          </Badge>
        )
      case "pending":
        return (
          <Badge variant="outline" className="bg-orange-100 text-orange-800">
            <Pause className="h-3 w-3 mr-1" />
            Bekliyor
          </Badge>
        )
      default:
        return <Badge variant="outline">Bilinmiyor</Badge>
    }
  }

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case "high":
        return <Badge variant="destructive">Yüksek</Badge>
      case "medium":
        return <Badge variant="secondary">Orta</Badge>
      case "low":
        return <Badge variant="outline">Düşük</Badge>
      default:
        return <Badge variant="outline">Normal</Badge>
    }
  }

  const getNumberTypeText = (type: string) => {
    switch (type) {
      case "vakif":
        return "Vakıf No"
      case "fatura":
        return "Fatura No"
      case "depozit1":
        return "Depozit No 1"
      case "depozit2":
        return "Depozit No 2"
      case "depozit3":
        return "Depozit No 3"
      default:
        return "Genel"
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("tr-TR")
  }

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    )
  }

  return (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {todos.map((todo) => (
          <Card key={todo.id} className="hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{todo.title}</CardTitle>
                <div className="flex items-center gap-2">
                  {getPriorityBadge(todo.priority)}
                  {getStatusBadge(todo.status)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-sm text-muted-foreground line-clamp-2">{todo.description}</p>

              {todo.numberType && todo.numberRange && (
                <div className="flex items-center gap-4 text-sm">
                  <Badge variant="outline">{getNumberTypeText(todo.numberType)}</Badge>
                  <span className="font-mono">
                    {todo.numberRange.start} - {todo.numberRange.end}
                  </span>
                  <span className="text-muted-foreground">({todo.numberRange.end - todo.numberRange.start} adet)</span>
                </div>
              )}

              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <User className="h-4 w-4" />
                  <span>{todo.assignedTo}</span>
                </div>
                {todo.dueDate && (
                  <div className={`flex items-center gap-1 ${isOverdue(todo.dueDate) ? "text-red-600" : ""}`}>
                    <Calendar className="h-4 w-4" />
                    <span>{formatDate(todo.dueDate)}</span>
                    {isOverdue(todo.dueDate) && <Badge variant="destructive">Gecikmiş</Badge>}
                  </div>
                )}
              </div>

              {todo.excelFile && (
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center gap-2">
                    <FileText className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">{todo.excelFile.name}</span>
                    <span className="text-xs text-muted-foreground">({Math.round(todo.excelFile.size / 1024)} KB)</span>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}

              {todo.completedFile && (
                <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium">{todo.completedFile.name}</span>
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      Tamamlandı
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm">
                    <Download className="h-4 w-4" />
                  </Button>
                </div>
              )}

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src="/user-avatar.jpg" alt={todo.assignedTo} />
                    <AvatarFallback>{todo.assignedTo.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground">{todo.assignedBy} tarafından atandı</span>
                </div>
                <Button variant="outline" size="sm" onClick={() => setSelectedTodo(todo)}>
                  Detay
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedTodo && (
        <TodoDetailDialog
          todo={selectedTodo}
          open={!!selectedTodo}
          onOpenChange={(open) => !open && setSelectedTodo(null)}
          onUpdate={(updatedTodo) => {
            setTodos((prev) => prev.map((t) => (t.id === updatedTodo.id ? updatedTodo : t)))
          }}
        />
      )}
    </>
  )
}
