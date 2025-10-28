'use client';

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import {
  ArrowLeft,
  User,
  Users,
  Download,
  Send,
  X,
  CheckCircle,
  Paperclip,
  Mail,
  Calendar,
  Tag,
  Lock,
  MessageSquare,
  Clock,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface TicketDetailPopupProps {
  ticketId: number;
  isOpen: boolean;
  onClose: () => void;
  onUpdate?: () => void;
}

export function TicketDetailPopup({ ticketId, isOpen, onClose, onUpdate }: TicketDetailPopupProps) {
  const { toast } = useToast();
  const [ticket, setTicket] = useState<any>(null);
  const [replies, setReplies] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Form states
  const [replyContent, setReplyContent] = useState('');
  const [replyFiles, setReplyFiles] = useState<File[]>([]);
  const [newStatus, setNewStatus] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen && ticketId) {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setCurrentUser(user);
      fetchData();
    }
  }, [isOpen, ticketId]);

  const fetchData = async () => {
    setLoading(true);
    await Promise.all([
      fetchTicket(),
      fetchReplies(),
      fetchUsers()
    ]);
    setLoading(false);
  };

  const fetchTicket = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/support-tickets/${ticketId}?populate=*`,
        {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        }
      );

      if (response.ok) {
        const data = await response.json();
        setTicket(data.data);
        setNewStatus(data.data.statusticket);
      }
    } catch (error) {
      console.error('Error fetching ticket:', error);
    }
  };

  const fetchReplies = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/ticket-replies?filters[ticket][id][$eq]=${ticketId}&populate=*&sort=createdAt:asc`,
        {
          headers: token ? { 'Authorization': `Bearer ${token}` } : {},
        }
      );

      if (response.ok) {
        const data = await response.json();
        setReplies(data.data || []);
      }
    } catch (error) {
      console.error('Error fetching replies:', error);
    }
  };

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch('http://localhost:1337/api/users', {
        headers: token ? { 'Authorization': `Bearer ${token}` } : {},
      });

      if (response.ok) {
        const data = await response.json();
        setUsers(data);
      }
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleClaim = async () => {
    if (!currentUser?.id) {
      toast({ title: 'Hata', description: 'Kullanıcı bilgisi bulunamadı', variant: 'destructive' });
      return;
    }

    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/support-tickets/${ticketId}/claim`,
        {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify({ userId: currentUser.id })
        }
      );

      if (response.ok) {
        toast({ 
          title: 'Başarılı! 🎉', 
          description: 'Ticket üzerinize alındı',
          className: 'bg-green-50 text-green-800 border-green-200'
        });
        fetchTicket();
        onUpdate?.();
      } else {
        const error = await response.json();
        toast({ 
          title: 'Hata', 
          description: error.error?.message || 'İşlem başarısız', 
          variant: 'destructive' 
        });
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Bir hata oluştu', 
        variant: 'destructive' 
      });
    }
  };

  const handleAssign = async (userId: string) => {
    try {
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/support-tickets/${ticketId}/assign`,
        {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify({ userId: parseInt(userId) })
        }
      );

      if (response.ok) {
        toast({ 
          title: 'Başarılı!', 
          description: 'Ticket atandı',
          className: 'bg-green-50 text-green-800 border-green-200'
        });
        fetchTicket();
        onUpdate?.();
      } else {
        const error = await response.json();
        toast({ 
          title: 'Hata', 
          description: error.error?.message || 'Atama başarısız', 
          variant: 'destructive' 
        });
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Atama başarısız', 
        variant: 'destructive' 
      });
    }
  };

  const handleStatusUpdate = async () => {
    if (!ticket || newStatus === ticket.statusticket) return;

    try {
      setIsSubmitting(true);
      const token = localStorage.getItem('jwt');
      const response = await fetch(
        `http://localhost:1337/api/support-tickets/${ticketId}`,
        {
          method: 'PUT',
          headers: { 
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
          },
          body: JSON.stringify({
            data: {
              statusticket: newStatus,
              resolvedAt: newStatus === 'resolved' ? new Date().toISOString() : null
            }
          })
        }
      );

      if (response.ok) {
        if (newStatus === 'resolved' && replyContent.trim()) {
          await sendReply('resolution');
        } else {
          toast({ 
            title: 'Başarılı!', 
            description: 'Durum güncellendi',
            className: 'bg-green-50 text-green-800 border-green-200'
          });
          fetchTicket();
          onUpdate?.();
        }
      } else {
        const error = await response.json();
        toast({ 
          title: 'Hata', 
          description: error.error?.message || 'Durum güncellenemedi', 
          variant: 'destructive' 
        });
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Durum güncellenemedi', 
        variant: 'destructive' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendReply = async (responseType: 'comment' | 'resolution' = 'comment') => {
    if (!replyContent.trim() && replyFiles.length === 0) {
      toast({ 
        title: 'Uyarı', 
        description: 'Mesaj veya dosya ekleyin', 
        variant: 'destructive' 
      });
      return;
    }

    try {
      setIsSubmitting(true);
      const formData = new FormData();
      formData.append('data', JSON.stringify({
        ticket: ticketId,
        content: replyContent,
        isInternal: false,
        responseType: responseType,
        emailSent: false
      }));

      replyFiles.forEach((file) => {
        formData.append('files.attachments', file);
      });

      const response = await fetch('http://localhost:1337/api/ticket-replies', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        toast({
          title: 'Başarılı! 🎉',
          description: responseType === 'resolution' 
            ? 'Ticket tamamlandı ve müşteriye mail gönderildi'
            : 'Yanıt gönderildi',
          className: 'bg-green-50 text-green-800 border-green-200'
        });

        setReplyContent('');
        setReplyFiles([]);
        fetchTicket();
        fetchReplies();
        onUpdate?.();
      } else {
        const error = await response.json();
        toast({ 
          title: 'Hata', 
          description: error.error?.message || 'Yanıt gönderilemedi', 
          variant: 'destructive' 
        });
      }
    } catch (error) {
      toast({ 
        title: 'Hata', 
        description: 'Yanıt gönderilemedi', 
        variant: 'destructive' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setReplyFiles(Array.from(e.target.files));
    }
  };

  const canEdit = () => {
    if (!ticket || !currentUser) return false;
    
    const userRole = currentUser.role?.name;
    const isAdmin = userRole === 'Admin';
    const isManager = userRole === 'Manager';
    const isOwner = ticket.claimedBy?.id === currentUser.id;

    return isAdmin || isManager || isOwner;
  };

  const canAssign = () => {
    if (!currentUser) return false;
    const userRole = currentUser.role?.name;
    return ['Admin', 'Manager', 'Team Leader'].includes(userRole);
  };

  const getStatusConfig = (status: string) => {
    const configs = {
      open: { 
        label: 'Açık - Yanıt Bekliyor', 
        class: 'bg-red-50 text-red-700 border-red-200',
        icon: AlertCircle,
        color: 'red'
      },
      in_progress: { 
        label: 'Devam Ediyor', 
        class: 'bg-yellow-50 text-yellow-700 border-yellow-200',
        icon: Clock,
        color: 'yellow'
      },
      waiting_customer: { 
        label: 'Dönüş Bekleniyor', 
        class: 'bg-blue-50 text-blue-700 border-blue-200',
        icon: MessageSquare,
        color: 'blue'
      },
      resolved: { 
        label: 'Tamamlandı', 
        class: 'bg-green-50 text-green-700 border-green-200',
        icon: CheckCircle,
        color: 'green'
      },
      closed: { 
        label: 'Kapalı', 
        class: 'bg-gray-50 text-gray-700 border-gray-200',
        icon: CheckCircle,
        color: 'gray'
      },
      cancelled: { 
        label: 'İptal', 
        class: 'bg-gray-50 text-gray-700 border-gray-200',
        icon: X,
        color: 'gray'
      },
    };
    return configs[status as keyof typeof configs] || configs.open;
  };

  const getPriorityConfig = (priority: string) => {
    const configs = {
      urgent: { label: 'Acil', class: 'bg-purple-100 text-purple-800 border-purple-200' },
      high: { label: 'Yüksek', class: 'bg-red-100 text-red-800 border-red-200' },
      medium: { label: 'Orta', class: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
      low: { label: 'Düşük', class: 'bg-green-100 text-green-800 border-green-200' },
    };
    return configs[priority as keyof typeof configs] || configs.medium;
  };

  if (loading || !ticket) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-6xl max-h-[90vh]">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  const statusConfig = getStatusConfig(ticket.statusticket);
  const priorityConfig = getPriorityConfig(ticket.priority);
  const StatusIcon = statusConfig.icon;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-7xl max-h-[95vh] overflow-y-auto p-0 bg-gradient-to-br from-gray-50 to-gray-100">
        {/* Header */}
        <DialogHeader className="sticky top-0 z-10 bg-white/80 backdrop-blur-sm border-b px-6 py-4 shadow-sm">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <Button variant="ghost" size="sm" onClick={onClose} className="gap-2 hover:bg-gray-100">
                  <ArrowLeft className="h-4 w-4" />
                  Geri
                </Button>
                <div className="flex items-center gap-2">
                  <Badge className={`${statusConfig.class} border flex items-center gap-1`}>
                    <StatusIcon className="h-3 w-3" />
                    {statusConfig.label}
                  </Badge>
                  <Badge className={`${priorityConfig.class} border`}>
                    {priorityConfig.label}
                  </Badge>
                  <span className="text-sm text-gray-500 font-mono">#{ticket.ticketNumber}</span>
                </div>
              </div>
              <DialogTitle className="text-2xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                {ticket.title}
              </DialogTitle>
            </div>

            {/* Claimed By Section - GÜNCELLENDİ */}
            {ticket.claimedBy ? (
              <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl border border-blue-200 shadow-sm">
                <div className="flex items-center gap-3">
                  <Avatar className="h-10 w-10 ring-2 ring-white shadow-sm">
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-semibold">
                      {ticket.claimedBy.username?.charAt(0).toUpperCase() || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left">
                    <div className="text-sm font-semibold text-blue-900">
                      {ticket.claimedBy.username || 'Unknown User'}
                    </div>
                    <div className="text-xs text-blue-600 flex items-center gap-1">
                      <User className="h-3 w-3" />
                      Üzerinde
                    </div>
                  </div>
                </div>
                {ticket.isLocked && (
                  <Lock className="h-4 w-4 text-blue-600 shrink-0" />
                )}
              </div>
            ) : (
              <Button 
                onClick={handleClaim}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25"
              >
                <User className="h-4 w-4 mr-2" />
                Üzerime Al
              </Button>
            )}
          </div>
        </DialogHeader>

        <div className="p-6 space-y-6">
          {/* Ticket Description */}
          <div className="bg-white rounded-2xl p-6 border shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-start gap-4 mb-4">
              <Avatar className="h-12 w-12 ring-2 ring-gray-100">
                <AvatarFallback className="bg-gradient-to-br from-gray-400 to-gray-600 text-white font-semibold">
                  {ticket.customerName?.charAt(0).toUpperCase() || 'C'}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="font-semibold text-gray-900">{ticket.customerName}</span>
                  <Badge variant="outline" className="text-xs bg-orange-50 text-orange-700 border-orange-200">
                    Müşteri
                  </Badge>
                  <span className="text-xs text-gray-500">
                    {new Date(ticket.createdAt).toLocaleString('tr-TR')}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center gap-1">
                    <Mail className="h-3 w-3" />
                    {ticket.customerEmail}
                  </span>
                  <span className="flex items-center gap-1">
                    <Tag className="h-3 w-3" />
                    {ticket.category?.replace('_', ' ') || 'Other'}
                  </span>
                </div>
                <p className="text-gray-900 whitespace-pre-wrap leading-relaxed">{ticket.description}</p>
              </div>
            </div>

            {/* Attachments */}
            {ticket.attachments && ticket.attachments.length > 0 && (
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2 text-gray-700">
                  <Paperclip className="h-4 w-4" />
                  Ek Dosyalar ({ticket.attachments.length})
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {ticket.attachments.map((file: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors">
                      <div className="flex items-center gap-2 min-w-0">
                        <Paperclip className="h-4 w-4 text-gray-400 shrink-0" />
                        <span className="text-sm truncate">{file.name || `Dosya ${index + 1}`}</span>
                      </div>
                      <Button variant="ghost" size="sm" asChild className="shrink-0">
                        <a href={`http://localhost:1337${file.url}`} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4" />
                        </a>
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Replies Thread */}
          {replies.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                Yanıtlar ({replies.length})
              </h3>
              {replies.map((reply: any) => (
                <div key={reply.id} className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200 shadow-sm">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <Avatar className="h-6 w-6">
                        <AvatarFallback className="bg-blue-600 text-white text-xs">
                          D
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-sm font-medium text-blue-900">Destek Ekibi</span>
                      <Badge variant="secondary" className="text-xs bg-white text-blue-700 border-blue-200">
                        {reply.responseType === 'resolution' ? 'Çözüm' : 'Yanıt'}
                      </Badge>
                    </div>
                    <span className="text-xs text-blue-600">
                      {new Date(reply.createdAt).toLocaleString('tr-TR')}
                    </span>
                  </div>
                  <p className="text-sm whitespace-pre-wrap text-blue-900">{reply.content || reply.attributes?.content}</p>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Reply Section */}
            {canEdit() && (
              <div className="lg:col-span-2 space-y-4">
                <div className="bg-white rounded-2xl border p-6 shadow-sm hover:shadow-md transition-shadow">
                  <h3 className="text-lg font-semibold mb-4 text-gray-900 flex items-center gap-2">
                    <Send className="h-5 w-5" />
                    Yanıt Gönder
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <Label className="text-sm font-medium text-gray-700">Mesaj</Label>
                      <Textarea
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        placeholder="Müşteriye göndermek istediğiniz mesajı yazın..."
                        rows={6}
                        disabled={isSubmitting}
                        className="mt-2 resize-none border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <Label className="text-sm font-medium text-gray-700">Dosya Ekle</Label>
                      <div className="mt-2">
                        <input
                          type="file"
                          multiple
                          onChange={handleFileSelect}
                          className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-gradient-to-r file:from-blue-50 file:to-blue-100 file:text-blue-700 hover:file:bg-blue-200 transition-colors cursor-pointer"
                          disabled={isSubmitting}
                        />
                        {replyFiles.length > 0 && (
                          <div className="mt-3 space-y-2">
                            {replyFiles.map((file, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm bg-gray-50 p-2 rounded-lg border">
                                <Paperclip className="h-4 w-4 text-gray-400" />
                                <span className="flex-1 truncate">{file.name}</span>
                                <span className="text-xs text-gray-500">
                                  ({(file.size / 1024).toFixed(1)} KB)
                                </span>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => setReplyFiles(prev => prev.filter((_, i) => i !== index))}
                                  className="h-6 w-6 p-0 hover:bg-red-50 hover:text-red-600"
                                >
                                  <X className="h-3 w-3" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    <Button 
                      onClick={() => sendReply('comment')}
                      disabled={!replyContent.trim() || isSubmitting}
                      className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg shadow-blue-500/25 transition-all duration-200"
                      size="lg"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {isSubmitting ? 'Gönderiliyor...' : 'Yanıt Gönder'}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Sidebar */}
            <div className="space-y-4">
              {/* Status Update */}
              {canEdit() && (
                <div className="bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-shadow">
                  <Label className="mb-2 block text-sm font-medium text-gray-700">Durum Güncelle</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Açık - Yanıt Bekliyor</SelectItem>
                      <SelectItem value="in_progress">Devam Ediyor</SelectItem>
                      <SelectItem value="waiting_customer">Dönüş Bekleniyor</SelectItem>
                      <SelectItem value="resolved">Tamamlandı</SelectItem>
                      <SelectItem value="closed">Kapalı</SelectItem>
                    </SelectContent>
                  </Select>
                  {newStatus !== ticket.statusticket && (
                    <Button 
                      onClick={handleStatusUpdate}
                      disabled={isSubmitting}
                      className="w-full mt-3 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg shadow-green-500/25"
                      variant="outline"
                    >
                      <CheckCircle className="h-4 w-4 mr-2" />
                      Güncelle
                    </Button>
                  )}
                  {newStatus === 'resolved' && (
                    <p className="text-xs text-gray-500 mt-2 flex items-center gap-1">
                      <AlertCircle className="h-3 w-3" />
                      Tamamlandı yapınca müşteriye email gönderilir
                    </p>
                  )}
                </div>
              )}

              {/* Assign */}
              {canAssign() && (
                <div className="bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-shadow">
                  <Label className="mb-2 block text-sm font-medium text-gray-700">Kullanıcıya Ata</Label>
                  <Select onValueChange={handleAssign}>
                    <SelectTrigger className="w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500">
                      <SelectValue placeholder="Kullanıcı seçin" />
                    </SelectTrigger>
                    <SelectContent>
                      {users.map(user => (
                        <SelectItem key={user.id} value={user.id.toString()}>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <span>{user.username}</span>
                            <Badge variant="outline" className="text-xs ml-auto">
                              {user.role?.name || 'User'}
                            </Badge>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Ticket Info */}
              <div className="bg-white rounded-2xl border p-4 text-sm space-y-3 shadow-sm hover:shadow-md transition-shadow">
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Tag className="h-4 w-4" />
                  Ticket Bilgileri
                </h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-gray-600">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <span>Oluşturulma: {new Date(ticket.createdAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <span>Güncelleme: {new Date(ticket.updatedAt).toLocaleDateString('tr-TR')}</span>
                  </div>
                  {ticket.dueDate && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <AlertCircle className="h-4 w-4 text-orange-400" />
                      <span>Bitiş: {new Date(ticket.dueDate).toLocaleDateString('tr-TR')}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
