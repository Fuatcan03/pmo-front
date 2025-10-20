"use client"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GmailSettings } from "@/components/admin/gmail-settings"
import { Settings, Mail, Users, Database } from "lucide-react"

export default function AdminSettingsPage() {
  return (
    <div className="container mx-auto py-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900">Sistem Ayarları</h1>
        <p className="text-gray-600 mt-2">Sistem entegrasyonlarını ve ayarlarını yönetin</p>
      </div>

      <Tabs defaultValue="gmail" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="gmail" className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            Gmail
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Kullanıcılar
          </TabsTrigger>
          <TabsTrigger value="database" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Veritabanı
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Genel
          </TabsTrigger>
        </TabsList>

        <TabsContent value="gmail">
          <GmailSettings />
        </TabsContent>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Kullanıcı Yönetimi</CardTitle>
              <CardDescription>Sistem kullanıcılarını yönetin</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Kullanıcı yönetimi özellikleri yakında eklenecek...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="database">
          <Card>
            <CardHeader>
              <CardTitle>Veritabanı Ayarları</CardTitle>
              <CardDescription>Veritabanı bağlantısı ve yedekleme ayarları</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Veritabanı ayarları yakında eklenecek...</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="general">
          <Card>
            <CardHeader>
              <CardTitle>Genel Ayarlar</CardTitle>
              <CardDescription>Sistem geneli ayarları</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Genel ayarlar yakında eklenecek...</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
