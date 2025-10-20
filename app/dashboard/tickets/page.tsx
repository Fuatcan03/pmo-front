// app/dashboard/tickets/page.tsx - DÜZELTİLMİŞ VERSİYON
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { 
  Search, 
  Filter, 
  SlidersHorizontal,
  Mail,
  Calendar,
  Tag,
  ArrowUpDown,
  User,
  Lock,
  CheckCircle
} from 'lucide-react';

interface Ticket {
  id: number;
  title: string;
  description: string;
  statusticket: string;
  priority: string;
  category: string;
  customerName: string;
  customerEmail: string;
  ticketNumber: string;
  createdAt: string;
  updatedAt: string;
  assignedUser?: any;
  claimedBy?: any;
  isLocked: boolean;
  lockedBy?: any;
}

interface User {
  id: number;
  username: string;
  email: string;
}

export default function ModernTicketsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [filteredTickets, setFilteredTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || 'all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [assignedFilter, setAssignedFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'priority'>('newest');

  useEffect(() => {
    fetchCurrentUser();
    fetchTickets();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [tickets, searchQuery, statusFilter, priorityFilter, categoryFilter, assignedFilter, sortBy]);

  const fetchCurrentUser = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const userStr = localStorage.getItem('user');
      if (userStr) {
        setCurrentUser(JSON.parse(userStr));
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  };

  const fetchTickets = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        'http://localhost:1337/api/support-tickets',
        {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        }
      );

      if (!response.ok) throw new Error('Failed to fetch tickets');

      const data = await response.json();
      setTickets(data.data || []);
    } catch (error) {
      console.error('Error:', error);
      setTickets([]);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...tickets];

    // Search
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.ticketNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Status Filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.statusticket === statusFilter);
    }

    // Priority Filter
    if (priorityFilter !== 'all') {
      filtered = filtered.filter(t => t.priority === priorityFilter);
    }

    // Category Filter
    if (categoryFilter !== 'all') {
      filtered = filtered.filter(t => t.category === categoryFilter);
    }

    // Assigned Filter
    if (assignedFilter !== 'all') {
      if (assignedFilter === 'me') {
        filtered = filtered.filter(t => 
          t.claimedBy?.id === currentUser?.id || 
          t.assignedUser?.id === currentUser?.id
        );
      } else if (assignedFilter === 'unassigned') {
        filtered = filtered.filter(t => !t.claimedBy && !t.assignedUser);
      } else if (assignedFilter === 'assigned') {
        filtered = filtered.filter(t => t.claimedBy || t.assignedUser);
      }
    }

    // Sort
    filtered.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      } else if (sortBy === 'oldest') {
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      } else {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return (priorityOrder[a.priority as keyof typeof priorityOrder] || 2) - 
               (priorityOrder[b.priority as keyof typeof priorityOrder] || 2);
      }
    });

    setFilteredTickets(filtered);
  };

  const claimTicket = async (ticketId: number) => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/support-tickets/${ticketId}/claim`,
        {
          method: 'POST',
          headers: token ? { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          } : {},
        }
      );

      if (!response.ok) throw new Error('Failed to claim ticket');

      const result = await response.json();
      alert(result.message || 'Ticket başarıyla üzerinize alındı');
      fetchTickets(); // Refresh list
    } catch (error) {
      console.error('Error claiming ticket:', error);
      alert('Ticket üzerine alınamadı');
    }
  };

  const clearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    setCategoryFilter('all');
    setAssignedFilter('all');
    setSortBy('newest');
  };

  const getStatusConfig = (status: string) => {
    const configs = {
      open: { 
        label: 'Açık', 
        class: 'bg-red-50 text-red-700 border-red-200',
        dotClass: 'bg-red-500'
      },
      in_progress: { 
        label: 'Devam Ediyor', 
        class: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        dotClass: 'bg-yellow-500'
      },
      resolved: { 
        label: 'Tamamlandı', 
        class: 'bg-green-50 text-green-700 border-green-200',
        dotClass: 'bg-green-500'
      },
      closed: { 
        label: 'Kapandı', 
        class: 'bg-gray-50 text-gray-700 border-gray-200',
        dotClass: 'bg-gray-500'
      },
    };
    return configs[status as keyof typeof configs] || configs.open;
  };

  const getPriorityConfig = (priority: string) => {
    const configs = {
      urgent: { label: 'Acil', class: 'bg-purple-50 text-purple-700 border-purple-200' },
      high: { label: 'Yüksek', class: 'bg-red-50 text-red-700 border-red-200' },
      medium: { label: 'Orta', class: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      low: { label: 'Düşük', class: 'bg-green-50 text-green-700 border-green-200' },
    };
    return configs[priority as keyof typeof configs] || configs.medium;
  };

  const getCategoryConfig = (category: string) => {
    const configs = {
      gmail: { label: 'Gmail', class: 'bg-blue-50 text-blue-700' },
      sap_functional: { label: 'SAP Functional', class: 'bg-indigo-50 text-indigo-700' },
      data_issue: { label: 'Data Issue', class: 'bg-orange-50 text-orange-700' },
      system_access: { label: 'System Access', class: 'bg-teal-50 text-teal-700' },
      other: { label: 'Diğer', class: 'bg-gray-50 text-gray-700' },
    };
    return configs[category as keyof typeof configs] || configs.other;
  };

  const canClaimTicket = (ticket: Ticket) => {
    if (!currentUser) return false;
    if (ticket.isLocked && ticket.lockedBy?.id !== currentUser.id) return false;
    if (ticket.claimedBy && ticket.claimedBy.id !== currentUser.id) return false;
    return true;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  const activeFiltersCount = [
    statusFilter !== 'all',
    priorityFilter !== 'all',
    categoryFilter !== 'all',
    assignedFilter !== 'all',
    searchQuery !== ''
  ].filter(Boolean).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-gray-900">Support Tickets</h1>
            <p className="text-gray-600 mt-1">
              {filteredTickets.length} ticket gösteriliyor
              {filteredTickets.length !== tickets.length && 
                ` (${tickets.length} toplam)`}
            </p>
          </div>
        </div>

        {/* Filters Bar */}
        <Card className="shadow-lg border-0">
          <CardContent className="p-6">
            <div className="space-y-4">
              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <Input
                  placeholder="Ticket ara... (başlık, açıklama, müşteri, ticket no)"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 h-12 text-base"
                />
              </div>

              {/* Filter Options */}
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block text-gray-700">
                    <Filter className="inline h-4 w-4 mr-1" />
                    Durum
                  </label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-11">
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
                  <label className="text-sm font-medium mb-2 block text-gray-700">
                    <SlidersHorizontal className="inline h-4 w-4 mr-1" />
                    Öncelik
                  </label>
                  <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                    <SelectTrigger className="h-11">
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
                  <label className="text-sm font-medium mb-2 block text-gray-700">
                    <Tag className="inline h-4 w-4 mr-1" />
                    Kategori
                  </label>
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="h-11">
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
                  <label className="text-sm font-medium mb-2 block text-gray-700">
                    <User className="inline h-4 w-4 mr-1" />
                    Atanma
                  </label>
                  <Select value={assignedFilter} onValueChange={setAssignedFilter}>
                    <SelectTrigger className="h-11">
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
                  <label className="text-sm font-medium mb-2 block text-gray-700">
                    <ArrowUpDown className="inline h-4 w-4 mr-1" />
                    Sıralama
                  </label>
                  <Select value={sortBy} onValueChange={(value: any) => setSortBy(value)}>
                    <SelectTrigger className="h-11">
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
                <div className="flex items-center justify-between pt-2 border-t">
                  <span className="text-sm text-gray-600">
                    {activeFiltersCount} aktif filtre
                  </span>
                  <Button 
                    variant="ghost" 
                    size="sm"
                    onClick={clearFilters}
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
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
          <Card className="p-12 text-center shadow-lg border-0">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gray-100 mb-4">
              <Search className="h-10 w-10 text-gray-400" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Ticket bulunamadı
            </h3>
            <p className="text-gray-500 mb-6">
              {searchQuery || activeFiltersCount > 0
                ? 'Arama kriterlerinize uygun ticket yok. Filtreleri değiştirin.'
                : 'Henüz hiç ticket oluşturulmamış.'}
            </p>
            {(searchQuery || activeFiltersCount > 0) && (
              <Button onClick={clearFilters} variant="outline">
                Filtreleri Temizle
              </Button>
            )}
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredTickets.map((ticket) => {
              const statusConfig = getStatusConfig(ticket.statusticket);
              const priorityConfig = getPriorityConfig(ticket.priority);
              const categoryConfig = getCategoryConfig(ticket.category);
              const showClaimButton = canClaimTicket(ticket);

              return (
                <Card key={ticket.id} className="h-full hover:shadow-xl transition-all duration-300 border-0 shadow-lg overflow-hidden group">
                  {/* Status Indicator Line */}
                  <div className={`h-1 ${statusConfig.dotClass}`} />
                  
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      {/* Header */}
                      <div className="flex items-start justify-between gap-2">
                        <Link 
                          href={`/dashboard/tickets/${ticket.id}`}
                          className="flex-1"
                        >
                          <h3 className="font-bold text-lg text-gray-900 line-clamp-2 group-hover:text-blue-600 transition-colors cursor-pointer">
                            {ticket.title}
                          </h3>
                        </Link>
                        <div className="flex items-center gap-1">
                          {ticket.isLocked && (
                            <Lock className="h-4 w-4 text-yellow-600" />
                          )}
                          <div className={`w-3 h-3 rounded-full ${statusConfig.dotClass} shrink-0`} />
                        </div>
                      </div>

                      {/* Badges */}
                      <div className="flex flex-wrap gap-2">
                        <Badge className={`${statusConfig.class} border text-xs font-medium`}>
                          {statusConfig.label}
                        </Badge>
                        <Badge className={`${priorityConfig.class} border text-xs font-medium`}>
                          {priorityConfig.label}
                        </Badge>
                        <Badge className={`${categoryConfig.class} text-xs font-medium`}>
                          {categoryConfig.label}
                        </Badge>
                      </div>

                      {/* Description */}
                      <p className="text-sm text-gray-600 line-clamp-2 min-h-[40px]">
                        {ticket.description}
                      </p>

                      {/* Assigned User */}
                      {(ticket.claimedBy || ticket.assignedUser) && (
                        <div className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback className="bg-blue-100 text-blue-800 text-xs">
                              {(ticket.claimedBy?.username || ticket.assignedUser?.username || 'U').charAt(0).toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <span className="text-xs text-gray-600 font-medium">
                            {ticket.claimedBy?.username || ticket.assignedUser?.username}
                          </span>
                          {ticket.claimedBy && (
                            <CheckCircle className="h-3 w-3 text-green-500" />
                          )}
                        </div>
                      )}

                      {/* Customer Info */}
                      <div className="space-y-2 pt-3 border-t">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Mail className="h-4 w-4 shrink-0" />
                          <span className="font-medium truncate">{ticket.customerName}</span>
                        </div>
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          <div className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            <span>
                              {new Date(ticket.createdAt).toLocaleDateString('tr-TR', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric'
                              })}
                            </span>
                          </div>
                          <span className="font-mono">#{ticket.ticketNumber.slice(-8)}</span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-2 pt-2">
                        <Link 
                          href={`/dashboard/tickets/${ticket.id}`}
                          className="flex-1"
                        >
                          <Button variant="outline" className="w-full text-sm">
                            Detayları Gör
                          </Button>
                        </Link>
                        {showClaimButton && (
                          <Button 
                            onClick={() => claimTicket(ticket.id)}
                            className="text-sm bg-green-600 hover:bg-green-700"
                            size="sm"
                          >
                            Üzerine Al
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Summary Footer */}
        {filteredTickets.length > 0 && (
          <Card className="shadow-lg border-0">
            <CardContent className="p-4">
              <div className="flex items-center justify-between text-sm text-gray-600">
                <span>
                  Toplam <strong className="text-gray-900">{filteredTickets.length}</strong> ticket
                </span>
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <strong>{filteredTickets.filter(t => t.statusticket === 'open').length}</strong> Açık
                  </span>
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-yellow-500" />
                    <strong>{filteredTickets.filter(t => t.statusticket === 'in_progress').length}</strong> Devam Ediyor
                  </span>
                  <span className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <strong>{filteredTickets.filter(t => t.statusticket === 'resolved').length}</strong> Tamamlandı
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}