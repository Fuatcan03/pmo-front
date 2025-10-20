'use client';

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Search, Plus, Edit, Trash2, Mail, Phone, Calendar } from "lucide-react"
import { useAuth } from "@/lib/auth-context"
import { AuthService } from "@/lib/auth"
import { useToast } from "@/hooks/use-toast"
import type { User } from "@/types/user"
import { useRouter } from "next/navigation"

export default function UsersPage() {
  const { user: currentUser, isLoading: authLoading } = useAuth()
  const { toast } = useToast()
  const router = useRouter()
  const [users, setUsers] = useState<User[]>([])
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  // Auth kontrolü
  useEffect(() => {
    if (!authLoading && !currentUser) {
      router.push('/login')
    }
  }, [currentUser, authLoading, router])

  useEffect(() => {
    if (!currentUser) return;

    const fetchUsers = async () => {
      try {
        const fetchedUsers = await AuthService.getAllUsers()
        setUsers(fetchedUsers)
      } catch (error) {
        toast({
          title: "Hata",
          description: error instanceof Error ? error.message : "Kullanıcılar yüklenemedi",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
  }, [toast, currentUser])

  // DÜZELTME: Null-safe search filter
  const filteredUsers = users.filter((u) => {
    const firstName = u.firstName?.toLowerCase() || ''
    const lastName = u.lastName?.toLowerCase() || ''
    const email = u.email?.toLowerCase() || ''
    const search = searchTerm.toLowerCase()
    
    return firstName.includes(search) || 
           lastName.includes(search) || 
           email.includes(search)
  })

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "Admin":
        return "bg-red-100 text-red-800"
      case "Manager":
        return "bg-blue-100 text-blue-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case "Admin":
        return "Admin"
      case "Manager":
        return "Müdür"
      default:
        return "Kullanıcı"
    }
  }

  const canManageUsers = currentUser?.role?.name === "Admin" || currentUser?.role?.name === "Manager"

  const handleCreateUser = async (userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    phone?: string;
    birthDate?: string;
    department: string;
    position: string;
  }) => {
    try {
      const newUser = await AuthService.createUser({
        ...userData,
        isActive: true
      })
      setUsers([...users, newUser])
      setIsCreateDialogOpen(false)
      toast({
        title: "Başarılı",
        description: "Kullanıcı başarıyla oluşturuldu",
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Kullanıcı oluşturulamadı",
        variant: "destructive",
      })
    }
  }

  const handleUpdateUser = async (userData: Partial<User>) => {
    if (!selectedUser) return;

    try {
      const updatedUser = await AuthService.updateUser(selectedUser.id, userData)
      setUsers(users.map(u => u.id === selectedUser.id ? updatedUser : u))
      setIsEditDialogOpen(false)
      setSelectedUser(null)
      toast({
        title: "Başarılı",
        description: "Kullanıcı başarıyla güncellendi",
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Kullanıcı güncellenemedi",
        variant: "destructive",
      })
    }
  }

  const handleDeleteUser = async (userId: number) => {
    if (!confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) return;

    try {
      await AuthService.deleteUser(userId)
      setUsers(users.filter(u => u.id !== userId))
      toast({
        title: "Başarılı",
        description: "Kullanıcı başarıyla silindi",
      })
    } catch (error) {
      toast({
        title: "Hata",
        description: error instanceof Error ? error.message : "Kullanıcı silinemedi",
        variant: "destructive",
      })
    }
  }

  // Loading durumu
  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  // Kullanıcı yoksa
  if (!currentUser) {
    return null
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Kullanıcı Yönetimi</h1>
          <p className="text-gray-600">Takım üyelerini yönetin ve profil bilgilerini görüntüleyin</p>
        </div>
        {canManageUsers && (
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="w-4 h-4 mr-2" />
                Yeni Kullanıcı
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Yeni Kullanıcı Ekle</DialogTitle>
              </DialogHeader>
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  const formData = new FormData(e.currentTarget)
                  handleCreateUser({
                    username: formData.get("username") as string,
                    email: formData.get("email") as string,
                    password: formData.get("password") as string,
                    firstName: formData.get("firstName") as string,
                    lastName: formData.get("lastName") as string,
                    phone: formData.get("phone") as string,
                    birthDate: formData.get("birthDate") as string,
                    department: formData.get("department") as string,
                    position: formData.get("position") as string,
                  })
                }}
                className="space-y-4"
              >
                <div>
                  <Label htmlFor="firstName">Ad</Label>
                  <Input id="firstName" name="firstName" placeholder="Ad" required />
                </div>
                <div>
                  <Label htmlFor="lastName">Soyad</Label>
                  <Input id="lastName" name="lastName" placeholder="Soyad" required />
                </div>
                <div>
                  <Label htmlFor="username">Kullanıcı Adı</Label>
                  <Input id="username" name="username" placeholder="Kullanıcı adı" required />
                </div>
                <div>
                  <Label htmlFor="email">E-posta</Label>
                  <Input id="email" name="email" type="email" placeholder="email@company.com" required />
                </div>
                <div>
                  <Label htmlFor="password">Şifre</Label>
                  <Input id="password" name="password" type="password" placeholder="Geçici şifre" required />
                </div>
                <div>
                  <Label htmlFor="phone">Telefon</Label>
                  <Input id="phone" name="phone" placeholder="+90 532 123 4567" />
                </div>
                <div>
                  <Label htmlFor="birthDate">Doğum Tarihi</Label>
                  <Input id="birthDate" name="birthDate" type="date" />
                </div>
                <div>
                  <Label htmlFor="department">Departman</Label>
                  <Input id="department" name="department" placeholder="SAP Destek" required />
                </div>
                <div>
                  <Label htmlFor="position">Pozisyon</Label>
                  <Input id="position" name="position" placeholder="Teknisyen" required />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                    İptal
                  </Button>
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    Kullanıcı Ekle
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        )}
      </div>

      <div className="flex items-center space-x-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            placeholder="Kullanıcı ara..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map((userItem) => (
          <Card key={userItem.id} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-3">
                <Avatar className="w-12 h-12">
                  <AvatarImage src={userItem.avatar?.url || "/placeholder.svg"} alt={`${userItem.firstName} ${userItem.lastName}`} />
                  <AvatarFallback>
                    {userItem.firstName?.[0]}{userItem.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">
                    {userItem.firstName} {userItem.lastName}
                  </h3>
                  <Badge className={getRoleBadgeColor(userItem.role?.name || 'user')}>
                    {getRoleText(userItem.role?.name || 'user')}
                  </Badge>
                </div>
                {canManageUsers && (
                  <div className="flex space-x-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedUser(userItem)
                        setIsEditDialogOpen(true)
                      }}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-red-600 hover:text-red-700"
                      onClick={() => handleDeleteUser(userItem.id)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center text-sm text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                {userItem.email}
              </div>
              {userItem.phone && (
                <div className="flex items-center text-sm text-gray-600">
                  <Phone className="w-4 h-4 mr-2" />
                  {userItem.phone}
                </div>
              )}
              {userItem.birthDate && (
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="w-4 h-4 mr-2" />
                  {new Date(userItem.birthDate).toLocaleDateString("tr-TR")}
                </div>
              )}
              {userItem.department && (
                <div className="text-sm text-gray-600">
                  <strong>Departman:</strong> {userItem.department}
                </div>
              )}
              {userItem.position && (
                <div className="text-sm text-gray-600">
                  <strong>Pozisyon:</strong> {userItem.position}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Edit User Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Kullanıcı Düzenle</DialogTitle>
          </DialogHeader>
          {selectedUser && (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                const formData = new FormData(e.currentTarget)
                handleUpdateUser({
                  firstName: formData.get("firstName") as string,
                  lastName: formData.get("lastName") as string,
                  email: formData.get("email") as string,
                  phone: formData.get("phone") as string,
                  birthDate: formData.get("birthDate") as string,
                  department: formData.get("department") as string,
                  position: formData.get("position") as string,
                })
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="edit-firstName">Ad</Label>
                <Input id="edit-firstName" name="firstName" defaultValue={selectedUser.firstName || ''} required />
              </div>
              <div>
                <Label htmlFor="edit-lastName">Soyad</Label>
                <Input id="edit-lastName" name="lastName" defaultValue={selectedUser.lastName || ''} required />
              </div>
              <div>
                <Label htmlFor="edit-email">E-posta</Label>
                <Input id="edit-email" name="email" type="email" defaultValue={selectedUser.email || ''} required />
              </div>
              <div>
                <Label htmlFor="edit-phone">Telefon</Label>
                <Input id="edit-phone" name="phone" defaultValue={selectedUser.phone || ''} />
              </div>
              <div>
                <Label htmlFor="edit-birthDate">Doğum Tarihi</Label>
                <Input 
                  id="edit-birthDate" 
                  name="birthDate" 
                  type="date" 
                  defaultValue={selectedUser.birthDate ? new Date(selectedUser.birthDate).toISOString().split('T')[0] : ""} 
                />
              </div>
              <div>
                <Label htmlFor="edit-department">Departman</Label>
                <Input id="edit-department" name="department" defaultValue={selectedUser.department || ''} required />
              </div>
              <div>
                <Label htmlFor="edit-position">Pozisyon</Label>
                <Input id="edit-position" name="position" defaultValue={selectedUser.position || ''} required />
              </div>
              <div className="flex justify-end space-x-2">
                <Button type="button" variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  İptal
                </Button>
                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">Güncelle</Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}