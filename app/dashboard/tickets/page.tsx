"use client"

import { useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Search,
  Filter,
  SlidersHorizontal,
  Mail,
  Calendar,
  Tag,
  ArrowUpDown,
  UserIcon,
  Lock,
  CheckCircle,
  AlertCircle,
  Clock,
  Inbox,
} from "lucide-react"

interface Ticket {
  id: number
  title: string
  description: string
  statusticket: string
  priority: string
  category: string
  customerName: string
  customerEmail: string
  ticketNumber: string
  createdAt: string
  updatedAt: string
  assignedUser?: any
  claimedBy?: any
  isLocked: boolean
  lockedBy?: any
}

interface CurrentUser {
  id: number
  username: string
  email: string
}

export default function ModernTicketsPage() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const [tickets, setTickets] = useState<Ticket[]>([])
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)

  // Filters
  const [searchQuery, setSearchQuery] = useState("")
  const [statusFilter, setStatusFilter] = useState(searchParams.get("status") || "open")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [assignedFilter, setAssignedFilter] = useState("all")
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "priority">("newest")

  useEffect(() => {
    fetchCurrentUser()
    fetchTickets()
  }, [])

  useEffect(() => {
    applyFilters()
  }, [tickets, searchQuery, statusFilter, priorityFilter, categoryFilter, assignedFilter, sortBy])

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem("jwt")
      const userStr = localStorage.getItem("user")
      if (userStr) {
        setCurrentUser(JSON.parse(userStr))
      }
    } catch (error) {
      console.error("Error fetching current user:", error)
    }
  }

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem("jwt")
      const response = await fetch("http://localhost:1337/api/support-tickets", {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      })

      if (!response.ok) throw new Error("Failed to fetch tickets")

      const data = await response.json()
      setTickets(data.data || [])
    } catch (error) {
      console.error("Error:", error)
      setTickets([])
    } finally {
      setLoading(false)
    }
  }

  const applyFilters = () => {
    let filtered = [...tickets]

    // Search
    if (searchQuery) {
      filtered = filtered.filter(
        (t) =>
          t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    }

    // Status Filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((t) => t.statusticket === statusFilter)
    }

    // Priority Filter
    if (priorityFilter !== "all") {
      filtered = filtered.filter((t) => t.priority === priorityFilter)
    }

    // Category Filter
    if (categoryFilter !== "all") {
      filtered = filtered.filter((t) => t.category === categoryFilter)
    }

    // Assigned Filter
    if (assignedFilter !== "all") {
      if (assignedFilter === "me") {
        filtered = filtered.filter((t) => t.claimedBy?.id === currentUser?.id || t.assignedUser?.id === currentUser?.id)
      } else if (assignedFilter === "unassigned") {
        filtered = filtered.filter((t) => !t.claimedBy && !t.assignedUser)
      } else if (assignedFilter === "assigned") {
        filtered = filtered.filter((t) => t.claimedBy || t.assignedUser)
      }
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === "newest") {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      } else if (sortBy === "oldest") {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      } else {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 }
        return (
          (priorityOrder[a.priority as keyof typeof priorityOrder] || 2) -
          (priorityOrder[b.priority as keyof typeof priorityOrder] || 2)
        )
      }
    })

    setFilteredTickets(filtered)
  }

  const claimTicket = async (ticketId: number) => {
    try {
      const token = localStorage.getItem("jwt")
      const response = await fetch(`http://localhost:1337/api/support-tickets/${ticketId}/claim`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ userId: currentUser?.id }),
      })

      if (!response.ok) throw new Error("Failed to claim ticket")

      const result = await response.json()
      alert(result.message || "Ticket başarıyla üzerinize alındı")
      fetchTickets() // Refresh list
    } catch (error) {
      console.error("Error claiming ticket:", error)
      alert("Ticket üzerine alınamadı")
    }
  }

  const clearFilters = () => {
    setSearchQuery("")
    setStatusFilter("all")
    setPriorityFilter("all")
    setCategoryFilter("all")
    setAssignedFilter("all")
    setSortBy("newest")
  }

  const getStatusConfig = (status: string) => {
    const configs = {
      open: {
        label: "Açık",
        class: "bg-red-50 text-red-700 border-red-200",
        dotClass: "bg-red-500",
      },
      in_progress: {
        label: "Devam Ediyor",
        class: "bg-yellow-50 text-yellow-700 border-yellow-200",
        dotClass: "bg-yellow-500",
      },
      resolved: {
        label: "Tamamlandı",
        class: "bg-green-50 text-green-700 border-green-200",
        dotClass: "bg-green-500",
      },
      closed: {
        label: "Kapandı",
        class: "bg-gray-50 text-gray-700 border-gray-200",
        dotClass: "bg-gray-500",
      },
    }
    return configs[status as keyof typeof configs] || configs.open
  }

  const getPriorityConfig = (priority: string) => {
    const configs = {
      urgent: { label: "Acil", class: "bg-purple-50 text-purple-700 border-purple-200" },
      high: { label: "Yüksek", class: "bg-red-50 text-red-700 border-red-200" },
      medium: { label: "Orta", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
      low: { label: "Düşük", class: "bg-green-50 text-green-700 border-green-200" },
    }
    return configs[priority as keyof typeof configs] || configs.medium
  }

  const getCategoryConfig = (category: string) => {
    const configs = {
      gmail: { label: "Gmail", class: "bg-blue-50 text-blue-700" },
      sap_functional: { label: "SAP Functional", class: "bg-indigo-50 text-indigo-700" },
      data_issue: { label: "Data Issue", class: "bg-orange-50 text-orange-700" },
      system_access: { label: "System Access", class: "bg-teal-50 text-teal-700" },
      other: { label: "Diğer", class: "bg-gray-50 text-gray-700" },
    }
    return configs[category as keyof typeof configs] || configs.other
  }

  const canClaimTicket = (ticket: Ticket) => {
    if (!currentUser) return false
    if (ticket.isLocked && ticket.lockedBy?.id !== currentUser.id) return false
    if (ticket.claimedBy && ticket.claimedBy.id !== currentUser.id) return false
    return true
  }

  const stats = {
    total: tickets.length,
    open: tickets.filter((t) => t.statusticket === "open").length,
    inProgress: tickets.filter((t) => t.statusticket === "in_progress").length,
    resolved: tickets.filter((t) => t.statusticket === "resolved").length,
    urgent: tickets.filter((t) => t.priority === "urgent").length,
    myTickets: tickets.filter((t) => t.claimedBy?.id === currentUser?.id || t.assignedUser?.id === currentUser?.id)
      .length,
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-12 bg-white/60 rounded-xl w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-32 bg-white/60 rounded-xl"></div>
              ))}
            </div>
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-white/60 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  const activeFiltersCount = [
    statusFilter !== "open",
    priorityFilter !== "all",
    categoryFilter !== "all",
    assignedFilter !== "all",
    searchQuery !== "",
  ].filter(Boolean).length

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/30 to-slate-100">
      <div className="max-w-[1600px] mx-auto p-6 lg:p-8 space-y-6">
        <div className="flex flex-col gap-1">
          <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-[#0854A0] via-[#0070F2] to-[#0854A0] bg-clip-text text-transparent">
            Support Ticket Management
          </h1>
          <p className="text-slate-600 text-base lg:text-lg font-medium">
            SAP PMO Team • Müşteri destek taleplerini yönetin ve takip edin
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
          <Card className="border border-slate-200/60 shadow-sm bg-white hover:shadow-md transition-all duration-200">
            <CardContent className="p-5 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">Toplam</p>
                  <p className="text-3xl lg:text-4xl font-bold text-slate-900">{stats.total}</p>
                </div>
                <div className="h-12 w-12 lg:h-14 lg:w-14 rounded-xl bg-gradient-to-br from-[#0070F2] to-[#0854A0] flex items-center justify-center shadow-lg shadow-blue-500/20">
                  <Inbox className="h-6 w-6 lg:h-7 lg:w-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-red-200/60 shadow-sm bg-white hover:shadow-md transition-all duration-200">
            <CardContent className="p-5 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">Açık</p>
                  <p className="text-3xl lg:text-4xl font-bold text-[#BB0000]">{stats.open}</p>
                </div>
                <div className="h-12 w-12 lg:h-14 lg:w-14 rounded-xl bg-gradient-to-br from-[#BB0000] to-[#8B0000] flex items-center justify-center shadow-lg shadow-red-500/20">
                  <AlertCircle className="h-6 w-6 lg:h-7 lg:w-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-amber-200/60 shadow-sm bg-white hover:shadow-md transition-all duration-200">
            <CardContent className="p-5 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Devam Eden
                  </p>
                  <p className="text-3xl lg:text-4xl font-bold text-[#E76500]">{stats.inProgress}</p>
                </div>
                <div className="h-12 w-12 lg:h-14 lg:w-14 rounded-xl bg-gradient-to-br from-[#F0AB00] to-[#E76500] flex items-center justify-center shadow-lg shadow-amber-500/20">
                  <Clock className="h-6 w-6 lg:h-7 lg:w-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border border-green-200/60 shadow-sm bg-white hover:shadow-md transition-all duration-200">
            <CardContent className="p-5 lg:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs lg:text-sm font-semibold text-slate-500 uppercase tracking-wide mb-1">
                    Tamamlanan
                  </p>
                  <p className="text-3xl lg:text-4xl font-bold text-[#30914C]">{stats.resolved}</p>
                </div>
                <div className="h-12 w-12 lg:h-14 lg:w-14 rounded-xl bg-gradient-to-br from-[#30914C] to-[#1D5F2F] flex items-center justify-center shadow-lg shadow-green-500/20">
                  <CheckCircle className="h-6 w-6 lg:h-7 lg:w-7 text-white" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-sm border border-slate-200/60 bg-white">
          <CardContent className="p-5 lg:p-6">
            <div className="space-y-4 lg:space-y-5">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                <Input
                  placeholder="Ticket ara... (başlık, açıklama, müşteri, ticket no)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 h-12 lg:h-14 text-sm lg:text-base border-slate-200 focus:border-[#0070F2] focus:ring-[#0070F2] rounded-lg"
                />
              </div>

              {/* Filter Options */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 lg:gap-4">
                <div>
                  <label className="text-xs lg:text-sm font-bold mb-2 block text-slate-700 flex items-center gap-2">
                    <Filter className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                    Durum
                  </label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-10 lg:h-12 border-slate-200 rounded-lg text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="open">Açık</SelectItem>
                      <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                      <SelectItem value="resolved">Tamamlandı</SelectItem>
                      <SelectItem value="closed">Kapandı</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs lg:text-sm font-bold mb-2 block text-slate-700 flex items-center gap-2">
                    <SlidersHorizontal className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                    Öncelik
                  </label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="h-10 lg:h-12 border-slate-200 rounded-lg text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="urgent">Acil</SelectItem>
                      <SelectItem value="high">Yüksek</SelectItem>
                      <SelectItem value="medium">Orta</SelectItem>
                      <SelectItem value="low">Düşük</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs lg:text-sm font-bold mb-2 block text-slate-700 flex items-center gap-2">
                    <Tag className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                    Kategori
                  </label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-10 lg:h-12 border-slate-200 rounded-lg text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="gmail">Gmail</SelectItem>
                      <SelectItem value="sap_functional">SAP Functional</SelectItem>
                      <SelectItem value="data_issue">Data Issue</SelectItem>
                      <SelectItem value="system_access">System Access</SelectItem>
                      <SelectItem value="other">Diğer</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs lg:text-sm font-bold mb-2 block text-slate-700 flex items-center gap-2">
                    <UserIcon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                    Atanma
                  </label>
                  <Select value={assignedFilter} onValueChange={setAssignedFilter}>
                    <SelectTrigger className="h-10 lg:h-12 border-slate-200 rounded-lg text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tümü</SelectItem>
                      <SelectItem value="unassigned">Atanmamış</SelectItem>
                      <SelectItem value="assigned">Atanmış</SelectItem>
                      <SelectItem value="me">Bana Atanmış</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-xs lg:text-sm font-bold mb-2 block text-slate-700 flex items-center gap-2">
                    <ArrowUpDown className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
                    Sıralama
                  </label>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="h-10 lg:h-12 border-slate-200 rounded-lg text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="newest">En Yeni</SelectItem>
                      <SelectItem value="oldest">En Eski</SelectItem>
                      <SelectItem value="priority">Önceliğe Göre</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Clear Filters */}
              {activeFiltersCount > 0 && (
                <div className="flex items-center justify-between pt-3 border-t border-slate-200">
                  <span className="text-xs lg:text-sm text-slate-600 font-semibold">
                    {activeFiltersCount} aktif filtre
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearFilters}
                    className="text-[#0070F2] hover:text-[#0854A0] hover:bg-blue-50 font-semibold rounded-lg text-xs lg:text-sm"
                  >
                    Filtreleri Temizle
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tickets Grid */}
        {filteredTickets.length === 0 ? (
          <Card className="p-12 lg:p-16 text-center shadow-sm border border-slate-200/60 bg-white">
            <div className="inline-flex items-center justify-center w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-slate-100 mb-6">
              <Search className="h-10 w-10 lg:h-12 lg:w-12 text-slate-400" />
            </div>
            <h3 className="text-xl lg:text-2xl font-bold text-slate-900 mb-3">Ticket bulunamadı</h3>
            <p className="text-slate-600 mb-8 text-base lg:text-lg max-w-md mx-auto">
              {searchQuery || activeFiltersCount > 0
                ? "Arama kriterlerinize uygun ticket yok. Filtreleri değiştirerek tekrar deneyin."
                : "Henüz hiç ticket oluşturulmamış."}
            </p>
            {(searchQuery || activeFiltersCount > 0) && (
              <Button
                onClick={clearFilters}
                size="lg"
                className="rounded-lg bg-[#0070F2] hover:bg-[#0854A0] text-white font-semibold"
              >
                Filtreleri Temizle
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4 lg:gap-6">
            {filteredTickets.map((ticket) => {
              const statusConfig = getStatusConfig(ticket.statusticket)
              const priorityConfig = getPriorityConfig(ticket.priority)
              const categoryConfig = getCategoryConfig(ticket.category)
              const showClaimButton = canClaimTicket(ticket)

              return (
                <Card
                  key={ticket.id}
                  className="h-full hover:shadow-lg hover:border-[#0070F2]/30 transition-all duration-200 border border-slate-200/60 shadow-sm overflow-hidden group bg-white"
                >
                  <div
                    className={`h-1 bg-gradient-to-r ${statusConfig.dotClass === "bg-red-500" ? "from-[#BB0000] to-[#8B0000]" : statusConfig.dotClass === "bg-yellow-500" ? "from-[#F0AB00] to-[#E76500]" : statusConfig.dotClass === "bg-green-500" ? "from-[#30914C] to-[#1D5F2F]" : "from-slate-400 to-slate-600"}`}
                  />

                  <CardContent className="p-5 lg:p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-3">
                        <Link href={`/dashboard/tickets/${ticket.id}`} className="flex-1 min-w-0">
                          <h3 className="font-bold text-base lg:text-lg text-slate-900 line-clamp-2 group-hover:text-[#0070F2] transition-colors cursor-pointer leading-snug">
                            {ticket.title}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-2 shrink-0">
                          {ticket.isLocked && (
                            <div className="p-1 rounded-md bg-amber-100">
                              <Lock className="h-3.5 w-3.5 lg:h-4 lg:w-4 text-amber-600" />
                            </div>
                          )}
                          <div className={`w-2.5 h-2.5 rounded-full ${statusConfig.dotClass} shrink-0`} />
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2">
                        <Badge
                          className={`${statusConfig.class} border text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide`}
                        >
                          {statusConfig.label}
                        </Badge>
                        <Badge
                          className={`${priorityConfig.class} border text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide`}
                        >
                          {priorityConfig.label}
                        </Badge>
                        <Badge
                          className={`${categoryConfig.class} text-xs font-bold px-2.5 py-0.5 rounded-md uppercase tracking-wide`}
                        >
                          {categoryConfig.label}
                        </Badge>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-slate-600 line-clamp-2 min-h-[40px] leading-relaxed">
                        {ticket.description}
                      </p>

                      {/* Assigned User */}
                      {(ticket.claimedBy || ticket.assignedUser) && (
                        <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
                          <Avatar className="h-8 w-8 ring-2 ring-white">
                            <AvatarFallback className="bg-gradient-to-br from-[#0070F2] to-[#0854A0] text-white text-sm font-bold">
                              {(ticket.claimedBy?.username || ticket.assignedUser?.username || "U")
                                .charAt(0)
                                .toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-slate-600 uppercase tracking-wide">
                              {ticket.claimedBy ? "Üzerinde Çalışan" : "Atanan"}
                            </p>
                            <p className="text-sm text-slate-900 font-semibold truncate">
                              {ticket.claimedBy?.username || ticket.assignedUser?.username}
                            </p>
                          </div>
                          {ticket.claimedBy && <CheckCircle className="h-5 w-5 text-[#30914C] shrink-0" />}
                        </div>
                      )}

                      {/* Customer Info */}
                      <div className="space-y-2 pt-3 border-t border-slate-200">
                        <div className="flex items-center gap-2.5 text-sm text-slate-700">
                          <div className="p-1.5 rounded-md bg-slate-100">
                            <Mail className="h-4 w-4 text-slate-600" />
                          </div>
                          <span className="font-semibold truncate">{ticket.customerName}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-slate-500">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3.5 w-3.5" />
                            <span className="font-semibold">
                              {new Date(ticket.createdAt).toLocaleDateString("tr-TR", {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              })}
                            </span>
                          </div>
                          <span className="font-mono font-bold text-slate-600">#{ticket.ticketNumber.slice(-8)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        <Link href={`/dashboard/tickets/${ticket.id}`} className="flex-1">
                          <Button
                            variant="outline"
                            className="w-full text-sm font-bold border-2 border-slate-200 hover:bg-slate-50 hover:border-[#0070F2] rounded-lg h-10 lg:h-11 bg-transparent"
                          >
                            Detayları Gör
                          </Button>
                        </Link>
                        {showClaimButton && (
                          <Button
                            onClick={() => claimTicket(ticket.id)}
                            className="text-sm font-bold bg-gradient-to-r from-[#30914C] to-[#1D5F2F] hover:from-[#1D5F2F] hover:to-[#30914C] shadow-md rounded-lg h-10 lg:h-11 px-4 lg:px-6"
                            size="sm"
                          >
                            Üzerine Al
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}

        {filteredTickets.length > 0 && (
          <Card className="shadow-sm border border-slate-200/60 bg-white">
            <CardContent className="p-5 lg:p-6">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4 text-sm">
                <span className="text-slate-600 font-semibold">
                  Toplam <strong className="text-slate-900 text-lg font-bold">{filteredTickets.length}</strong> ticket
                  gösteriliyor
                </span>
                <div className="flex flex-wrap items-center gap-4 lg:gap-6">
                  <span className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#BB0000]" />
                    <strong className="text-slate-900 font-bold">
                      {filteredTickets.filter((t) => t.statusticket === "open").length}
                    </strong>
                    <span className="text-slate-600 font-semibold">Açık</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#F0AB00]" />
                    <strong className="text-slate-900 font-bold">
                      {filteredTickets.filter((t) => t.statusticket === "in_progress").length}
                    </strong>
                    <span className="text-slate-600 font-semibold">Devam Ediyor</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-[#30914C]" />
                    <strong className="text-slate-900 font-bold">
                      {filteredTickets.filter((t) => t.statusticket === "resolved").length}
                    </strong>
                    <span className="text-slate-600 font-semibold">Tamamlandı</span>
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
