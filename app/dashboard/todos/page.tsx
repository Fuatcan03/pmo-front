"use client"

import { useEffect, useState } from "react"
import { getTodos, updateTodoStatus, createTodo } from "@/lib/todos"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Plus, CheckCircle2, Circle, Clock, AlertCircle, Calendar, Search } from "lucide-react"

type Todo = {
  id: number
  title: string
  description?: string
  statustodo: "open" | "in_progress" | "done"
  priority?: "low" | "medium" | "high"
  dueDate?: string
  completedAt?: string
  progress?: number
  category?: string
  attachments?: { id: number; url: string; name: string }[]
}

export default function TodosPage() {
  const [todos, setTodos] = useState<Todo[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [newTodoTitle, setNewTodoTitle] = useState<string>("")
  const [newTodoDescription, setNewTodoDescription] = useState<string>("")
  const [filterStatus, setFilterStatus] = useState<string>("all")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [showNewTodoForm, setShowNewTodoForm] = useState<boolean>(false)

  const fetchTodos = async () => {
    try {
      setLoading(true)
      const data = await getTodos()
      setTodos(data)
    } catch (err) {
      console.error("Todos fetch error:", err)
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (todoId: number, newStatus: Todo["statustodo"]) => {
    try {
      const updated = await updateTodoStatus(todoId, newStatus)
      setTodos((prev: Todo[]) => prev.map((t: Todo) => (t.id === updated.id ? updated : t)))
    } catch (err) {
      console.error("Update todo status error:", err)
    }
  }

  const handleCreateTodo = async () => {
    if (!newTodoTitle.trim()) return
    try {
      const created = await createTodo({
        title: newTodoTitle,
        description: newTodoDescription,
        statustodo: "open",
        priority: "medium",
      })
      setTodos((prev: Todo[]) => [...prev, created])
      setNewTodoTitle("")
      setNewTodoDescription("")
      setShowNewTodoForm(false)
    } catch (err) {
      console.error("Create todo error:", err)
    }
  }

  useEffect(() => {
    fetchTodos()
  }, [])

  const filteredTodos = todos.filter((todo) => {
    const matchesStatus = filterStatus === "all" || todo.statustodo === filterStatus
    const matchesSearch =
      todo.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      todo.description?.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch
  })

  const todosByStatus = {
    open: filteredTodos.filter((t) => t.statustodo === "open"),
    in_progress: filteredTodos.filter((t) => t.statustodo === "in_progress"),
    done: filteredTodos.filter((t) => t.statustodo === "done"),
  }

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case "high":
        return "bg-[#BB0000] text-white"
      case "medium":
        return "bg-[#F0AB00] text-white"
      case "low":
        return "bg-[#30914C] text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return <Circle className="w-5 h-5 text-[#0070F2]" />
      case "in_progress":
        return <Clock className="w-5 h-5 text-[#F0AB00]" />
      case "done":
        return <CheckCircle2 className="w-5 h-5 text-[#30914C]" />
      default:
        return <Circle className="w-5 h-5" />
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-[#0070F2] border-t-transparent" />
      </div>
    )
  }

  return (
    <div className="h-full bg-gradient-to-br from-slate-50 to-blue-50 p-6 overflow-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-[#1D2D3E] mb-2">Task Management</h1>
            <p className="text-slate-600">Organize and track your tasks efficiently</p>
          </div>
          <Button
            onClick={() => setShowNewTodoForm(!showNewTodoForm)}
            className="bg-[#0070F2] hover:bg-[#0854A0] text-white shadow-lg"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Task
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 bg-white border-l-4 border-[#0070F2] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Total Tasks</p>
                <p className="text-2xl font-bold text-[#1D2D3E]">{todos.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <AlertCircle className="w-6 h-6 text-[#0070F2]" />
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white border-l-4 border-[#0070F2] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Open</p>
                <p className="text-2xl font-bold text-[#0070F2]">{todosByStatus.open.length}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <Circle className="w-6 h-6 text-[#0070F2]" />
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white border-l-4 border-[#F0AB00] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">In Progress</p>
                <p className="text-2xl font-bold text-[#F0AB00]">{todosByStatus.in_progress.length}</p>
              </div>
              <div className="w-12 h-12 bg-amber-50 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-[#F0AB00]" />
              </div>
            </div>
          </Card>

          <Card className="p-4 bg-white border-l-4 border-[#30914C] shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-600 mb-1">Completed</p>
                <p className="text-2xl font-bold text-[#30914C]">{todosByStatus.done.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#30914C]" />
              </div>
            </div>
          </Card>
        </div>

        {/* Search and Filter */}
        <div className="flex gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search tasks..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-white border-slate-200"
            />
          </div>
          <div className="flex gap-2">
            <Button
              variant={filterStatus === "all" ? "default" : "outline"}
              onClick={() => setFilterStatus("all")}
              className={filterStatus === "all" ? "bg-[#0070F2] hover:bg-[#0854A0]" : ""}
            >
              All
            </Button>
            <Button
              variant={filterStatus === "open" ? "default" : "outline"}
              onClick={() => setFilterStatus("open")}
              className={filterStatus === "open" ? "bg-[#0070F2] hover:bg-[#0854A0]" : ""}
            >
              Open
            </Button>
            <Button
              variant={filterStatus === "in_progress" ? "default" : "outline"}
              onClick={() => setFilterStatus("in_progress")}
              className={filterStatus === "in_progress" ? "bg-[#F0AB00] hover:bg-[#E76500]" : ""}
            >
              In Progress
            </Button>
            <Button
              variant={filterStatus === "done" ? "default" : "outline"}
              onClick={() => setFilterStatus("done")}
              className={filterStatus === "done" ? "bg-[#30914C] hover:bg-[#2A7A3F]" : ""}
            >
              Done
            </Button>
          </div>
        </div>

        {/* New Task Form */}
        {showNewTodoForm && (
          <Card className="p-6 mb-6 bg-white shadow-lg border-l-4 border-[#0070F2]">
            <h3 className="text-lg font-semibold text-[#1D2D3E] mb-4">Create New Task</h3>
            <div className="space-y-4">
              <Input
                type="text"
                placeholder="Task title"
                value={newTodoTitle}
                onChange={(e) => setNewTodoTitle(e.target.value)}
                className="border-slate-200"
              />
              <Textarea
                placeholder="Task description (optional)"
                value={newTodoDescription}
                onChange={(e) => setNewTodoDescription(e.target.value)}
                className="border-slate-200 min-h-[100px]"
              />
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setShowNewTodoForm(false)
                    setNewTodoTitle("")
                    setNewTodoDescription("")
                  }}
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateTodo}
                  className="bg-[#0070F2] hover:bg-[#0854A0]"
                  disabled={!newTodoTitle.trim()}
                >
                  Create Task
                </Button>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Open Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Circle className="w-5 h-5 text-[#0070F2]" />
            <h2 className="text-lg font-semibold text-[#1D2D3E]">Open</h2>
            <Badge className="bg-[#0070F2] text-white">{todosByStatus.open.length}</Badge>
          </div>
          <div className="space-y-3">
            {todosByStatus.open.map((todo) => (
              <Card
                key={todo.id}
                className="p-4 bg-white hover:shadow-lg transition-all border-l-4 border-[#0070F2] cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-[#1D2D3E] group-hover:text-[#0070F2] transition-colors">
                      {todo.title}
                    </h3>
                    {todo.priority && (
                      <Badge className={`${getPriorityColor(todo.priority)} text-xs`}>{todo.priority}</Badge>
                    )}
                  </div>
                  {todo.description && <p className="text-sm text-slate-600 line-clamp-2">{todo.description}</p>}
                  {todo.dueDate && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-4 h-4" />
                      {new Date(todo.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(todo.id, "in_progress")}
                      className="flex-1 bg-[#F0AB00] hover:bg-[#E76500] text-white text-xs"
                    >
                      Start
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(todo.id, "done")}
                      className="flex-1 bg-[#30914C] hover:bg-[#2A7A3F] text-white text-xs"
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {todosByStatus.open.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Circle className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No open tasks</p>
              </div>
            )}
          </div>
        </div>

        {/* In Progress Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-5 h-5 text-[#F0AB00]" />
            <h2 className="text-lg font-semibold text-[#1D2D3E]">In Progress</h2>
            <Badge className="bg-[#F0AB00] text-white">{todosByStatus.in_progress.length}</Badge>
          </div>
          <div className="space-y-3">
            {todosByStatus.in_progress.map((todo) => (
              <Card
                key={todo.id}
                className="p-4 bg-white hover:shadow-lg transition-all border-l-4 border-[#F0AB00] cursor-pointer group"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-[#1D2D3E] group-hover:text-[#F0AB00] transition-colors">
                      {todo.title}
                    </h3>
                    {todo.priority && (
                      <Badge className={`${getPriorityColor(todo.priority)} text-xs`}>{todo.priority}</Badge>
                    )}
                  </div>
                  {todo.description && <p className="text-sm text-slate-600 line-clamp-2">{todo.description}</p>}
                  {todo.dueDate && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-4 h-4" />
                      {new Date(todo.dueDate).toLocaleDateString()}
                    </div>
                  )}
                  {typeof todo.progress === "number" && (
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-600">
                        <span>Progress</span>
                        <span>{todo.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-[#F0AB00] h-2 rounded-full transition-all"
                          style={{ width: `${todo.progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(todo.id, "open")}
                      className="flex-1 bg-[#0070F2] hover:bg-[#0854A0] text-white text-xs"
                    >
                      Reopen
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(todo.id, "done")}
                      className="flex-1 bg-[#30914C] hover:bg-[#2A7A3F] text-white text-xs"
                    >
                      Complete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {todosByStatus.in_progress.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <Clock className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No tasks in progress</p>
              </div>
            )}
          </div>
        </div>

        {/* Done Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle2 className="w-5 h-5 text-[#30914C]" />
            <h2 className="text-lg font-semibold text-[#1D2D3E]">Completed</h2>
            <Badge className="bg-[#30914C] text-white">{todosByStatus.done.length}</Badge>
          </div>
          <div className="space-y-3">
            {todosByStatus.done.map((todo) => (
              <Card
                key={todo.id}
                className="p-4 bg-white hover:shadow-lg transition-all border-l-4 border-[#30914C] cursor-pointer group opacity-75"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-semibold text-[#1D2D3E] line-through group-hover:text-[#30914C] transition-colors">
                      {todo.title}
                    </h3>
                    {todo.priority && (
                      <Badge className={`${getPriorityColor(todo.priority)} text-xs`}>{todo.priority}</Badge>
                    )}
                  </div>
                  {todo.description && <p className="text-sm text-slate-600 line-clamp-2">{todo.description}</p>}
                  {todo.completedAt && (
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed: {new Date(todo.completedAt).toLocaleDateString()}
                    </div>
                  )}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleStatusChange(todo.id, "open")}
                      className="flex-1 bg-[#0070F2] hover:bg-[#0854A0] text-white text-xs"
                    >
                      Reopen
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
            {todosByStatus.done.length === 0 && (
              <div className="text-center py-8 text-slate-400">
                <CheckCircle2 className="w-12 h-12 mx-auto mb-2 opacity-50" />
                <p className="text-sm">No completed tasks</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
