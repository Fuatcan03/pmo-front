'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Ticket, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Mail,
  Calendar,
  Users,
  Activity,
  ArrowRight
} from 'lucide-react';
import Link from 'next/link';

interface DashboardStats {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  avgResponseTime: string;
  todayTickets: number;
}

interface RecentTicket {
  id: number;
  title: string;
  description: string;
  statusticket: string;
  priority: string;
  customerName: string;
  customerEmail: string;
  ticketNumber: string;
  createdAt: string;
  category: string;
}

export default function ModernDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    total: 0,
    open: 0,
    inProgress: 0,
    resolved: 0,
    closed: 0,
    avgResponseTime: '0h',
    todayTickets: 0,
  });
  const [recentTickets, setRecentTickets] = useState<RecentTicket[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch('http://localhost:1337/api/support-tickets?populate=*&sort=createdAt:desc', {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error('Failed to fetch tickets');

      const data = await response.json();
      const tickets = data.data || [];

      // Bugünün başlangıcı
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // İstatistikleri hesapla
      const todayTickets = tickets.filter((t: any) => 
        new Date(t.createdAt) >= today
      ).length;

      setStats({
        total: tickets.length,
        open: tickets.filter((t: any) => t.statusticket === 'open').length,
        inProgress: tickets.filter((t: any) => t.statusticket === 'in_progress').length,
        resolved: tickets.filter((t: any) => t.statusticket === 'resolved').length,
        closed: tickets.filter((t: any) => t.statusticket === 'closed').length,
        avgResponseTime: '2.5h',
        todayTickets,
      });

      setRecentTickets(tickets.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusConfig = (status: string) => {
    const configs = {
      open: { label: 'Açık', class: 'bg-red-50 text-red-700 border-red-200' },
      in_progress: { label: 'Devam Ediyor', class: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
      resolved: { label: 'Çözüldü', class: 'bg-green-50 text-green-700 border-green-200' },
      closed: { label: 'Kapandı', class: 'bg-gray-50 text-gray-700 border-gray-200' },
    };
    return configs[status as keyof typeof configs] || configs.open;
  };

  const getPriorityConfig = (priority: string) => {
    const configs = {
      urgent: { class: 'bg-purple-50 text-purple-700' },
      high: { class: 'bg-red-50 text-red-700' },
      medium: { class: 'bg-yellow-50 text-yellow-700' },
      low: { class: 'bg-green-50 text-green-700' },
    };
    return configs[priority as keyof typeof configs] || configs.medium;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Toplam Ticket',
      value: stats.total,
      icon: Ticket,
      color: 'from-blue-500 to-blue-600',
      change: `+${stats.todayTickets} bugün`,
      trend: 'up',
    },
    {
      title: 'Açık Ticketlar',
      value: stats.open,
      icon: AlertCircle,
      color: 'from-red-500 to-red-600',
      change: 'Yanıt bekliyor',
      trend: 'neutral',
    },
    {
      title: 'Devam Ediyor',
      value: stats.inProgress,
      icon: Clock,
      color: 'from-yellow-500 to-yellow-600',
      change: 'İşlem devam ediyor',
      trend: 'neutral',
    },
    {
      title: 'Çözüldü',
      value: stats.resolved,
      icon: CheckCircle,
      color: 'from-green-500 to-green-600',
      change: `${Math.round((stats.resolved / stats.total) * 100) || 0}% başarı`,
      trend: 'up',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="p-6 space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Merhaba! 👋
            </h1>
            <p className="text-gray-600 text-lg">
              PMO Dashboard - {new Date().toLocaleDateString('tr-TR', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </p>
          </div>
          <Link href="/dashboard/tickets">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800">
              <Ticket className="mr-2 h-5 w-5" />
              Yeni Ticket
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {statCards.map((stat, index) => (
            <Card 
              key={index} 
              className="relative overflow-hidden hover:shadow-xl transition-all duration-300 border-0 shadow-lg"
            >
              <div className={`absolute inset-0 bg-gradient-to-br ${stat.color} opacity-5`} />
              <CardHeader className="flex flex-row items-center justify-between pb-2 relative">
                <CardTitle className="text-sm font-medium text-gray-600">
                  {stat.title}
                </CardTitle>
                <div className={`p-3 rounded-lg bg-gradient-to-br ${stat.color}`}>
                  <stat.icon className="h-5 w-5 text-white" />
                </div>
              </CardHeader>
              <CardContent className="relative">
                <div className="text-3xl font-bold text-gray-900 mb-1">
                  {stat.value}
                </div>
                <p className="text-xs text-gray-600 flex items-center gap-1">
                  {stat.trend === 'up' && <TrendingUp className="h-3 w-3 text-green-600" />}
                  {stat.change}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Tickets */}
          <Card className="lg:col-span-2 shadow-lg border-0">
            <CardHeader className="flex flex-row items-center justify-between pb-4 border-b">
              <div>
                <CardTitle className="text-xl font-bold">Son Ticketlar</CardTitle>
                <p className="text-sm text-gray-500 mt-1">En yeni destek talepleri</p>
              </div>
              <Link href="/dashboard/tickets">
                <Button variant="ghost" size="sm" className="gap-2">
                  Tümünü Gör
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="pt-6">
              {recentTickets.length === 0 ? (
                <div className="text-center py-12">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                    <Ticket className="h-8 w-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">
                    Henüz ticket yok
                  </h3>
                  <p className="text-gray-500 mb-4">
                    İlk destek talebini oluşturun
                  </p>
                  <Link href="/dashboard/tickets">
                    <Button>
                      <Ticket className="mr-2 h-4 w-4" />
                      Yeni Ticket Oluştur
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentTickets.map((ticket) => {
                    const statusConfig = getStatusConfig(ticket.statusticket);
                    const priorityConfig = getPriorityConfig(ticket.priority);

                    return (
                      <Link 
                        key={ticket.id} 
                        href={`/dashboard/tickets/${ticket.id}`}
                        className="block"
                      >
                        <div className="p-4 rounded-lg border hover:border-blue-300 hover:shadow-md transition-all duration-200 bg-white">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-semibold text-gray-900 truncate">
                                  {ticket.title}
                                </h3>
                                <Badge className={`${priorityConfig.class} border-0 text-xs`}>
                                  {ticket.priority}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600 line-clamp-1 mb-2">
                                {ticket.description}
                              </p>
                              <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Mail className="h-3 w-3" />
                                  {ticket.customerName}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="h-3 w-3" />
                                  {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}
                                </span>
                                <span>•</span>
                                <span>#{ticket.ticketNumber}</span>
                              </div>
                            </div>
                            <Badge className={`${statusConfig.class} border shrink-0`}>
                              {statusConfig.label}
                            </Badge>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card className="shadow-lg border-0">
            <CardHeader className="border-b">
              <CardTitle className="text-xl font-bold">Hızlı Erişim</CardTitle>
              <p className="text-sm text-gray-500 mt-1">Sık kullanılan işlemler</p>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-3">
                <Link href="/dashboard/tickets?status=open">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-14 hover:bg-red-50 hover:border-red-300 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-red-100">
                          <AlertCircle className="h-5 w-5 text-red-600" />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold">Açık Ticketlar</div>
                          <div className="text-xs text-gray-500">{stats.open} tane</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Button>
                </Link>

                <Link href="/dashboard/tickets?status=in_progress">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-14 hover:bg-yellow-50 hover:border-yellow-300 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-yellow-100">
                          <Clock className="h-5 w-5 text-yellow-600" />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold">Devam Edenler</div>
                          <div className="text-xs text-gray-500">{stats.inProgress} tane</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Button>
                </Link>

                <Link href="/dashboard/tickets?status=resolved">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start h-14 hover:bg-green-50 hover:border-green-300 transition-colors"
                  >
                    <div className="flex items-center justify-between w-full">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-green-100">
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        </div>
                        <div className="text-left">
                          <div className="font-semibold">Çözülmüşler</div>
                          <div className="text-xs text-gray-500">{stats.resolved} tane</div>
                        </div>
                      </div>
                      <ArrowRight className="h-4 w-4 text-gray-400" />
                    </div>
                  </Button>
                </Link>

                <div className="pt-4 border-t">
                  <Link href="/dashboard/users">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start h-12 hover:bg-blue-50 hover:border-blue-300"
                    >
                      <Users className="mr-3 h-5 w-5 text-blue-600" />
                      <span className="font-semibold">Takım Üyeleri</span>
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Performance Metrics */}
        <Card className="shadow-lg border-0">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div>
                <CardTitle className="text-xl font-bold">Performans Metrikleri</CardTitle>
                <p className="text-sm text-gray-500 mt-1">Bu ayki genel durum</p>
              </div>
              <Activity className="h-6 w-6 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-blue-50 to-blue-100">
                <div className="text-3xl font-bold text-blue-700 mb-1">
                  {Math.round((stats.resolved / stats.total) * 100) || 0}%
                </div>
                <div className="text-sm text-gray-600">Çözüm Oranı</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-green-50 to-green-100">
                <div className="text-3xl font-bold text-green-700 mb-1">
                  {stats.avgResponseTime}
                </div>
                <div className="text-sm text-gray-600">Ort. Yanıt Süresi</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-purple-50 to-purple-100">
                <div className="text-3xl font-bold text-purple-700 mb-1">
                  {stats.todayTickets}
                </div>
                <div className="text-sm text-gray-600">Bugünkü Ticketlar</div>
              </div>
              <div className="text-center p-4 rounded-lg bg-gradient-to-br from-orange-50 to-orange-100">
                <div className="text-3xl font-bold text-orange-700 mb-1">
                  {stats.open + stats.inProgress}
                </div>
                <div className="text-sm text-gray-600">Aktif Ticketlar</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}