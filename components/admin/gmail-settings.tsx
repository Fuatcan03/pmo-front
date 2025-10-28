"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GmailSetupGuide } from "./gmail-setup-guide"
import { Mail, Settings, CheckCircle, AlertCircle, ExternalLink, BookOpen, RefreshCw } from "lucide-react"

export function GmailSettings() {
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle")
  const [message, setMessage] = useState("")
  const [connectionStatus, setConnectionStatus] = useState<"checking" | "connected" | "disconnected">("checking")

  // Sayfa yüklendiğinde bağlantı durumunu kontrol et
  useEffect(() => {
    checkConnectionStatus()
  }, [])

  const checkConnectionStatus = async () => {
    try {
      const response = await fetch("/api/gmail/status")
      if (response.ok) {
        const data = await response.json()
        setIsConnected(data.connected)
        setConnectionStatus(data.connected ? "connected" : "disconnected")
      }
    } catch (error) {
      setConnectionStatus("disconnected")
    }
  }

  const handleGmailAuth = () => {
    const clientId = process.env.NEXT_PUBLIC_GMAIL_CLIENT_ID
    const redirectUri = process.env.NEXT_PUBLIC_GMAIL_REDIRECT_URI
    const scope = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/gmail.modify"

    if (!clientId || !redirectUri) {
      setStatus("error")
      setMessage("Gmail API ayarları eksik. Lütfen environment variables kontrol edin.")
      return
    }

    const authUrl =
      `https://accounts.google.com/o/oauth2/v2/auth?` +
      `client_id=${clientId}&` +
      `redirect_uri=${encodeURIComponent(redirectUri)}&` +
      `scope=${encodeURIComponent(scope)}&` +
      `response_type=code&` +
      `access_type=offline&` +
      `prompt=consent`

    window.location.href = authUrl
  }

  const handleTestConnection = async () => {
    setIsLoading(true)
    setStatus("idle")
    
    try {
      const response = await fetch("/api/gmail/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "test_connection" }),
      })

      const data = await response.json()

      if (response.ok) {
        setStatus("success")
        setMessage(`Gmail bağlantısı başarılı! ${data.messageCount || 0} mesaj işlendi.`)
        setIsConnected(true)
        setConnectionStatus("connected")
      } else {
        setStatus("error")
        setMessage(data.error || "Bağlantı testi başarısız")
        setConnectionStatus("disconnected")
      }
    } catch (error) {
      setStatus("error")
      setMessage("Bağlantı hatası. Lütfen backend servisini kontrol edin.")
      setConnectionStatus("disconnected")
    } finally {
      setIsLoading(false)
    }
  }

  const handleSetupWebhook = async () => {
    setIsLoading(true)
    setStatus("idle")
    
    try {
      const response = await fetch("/api/gmail/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "setup_webhook" }),
      })

      const data = await response.json()

      if (response.ok) {
        setStatus("success")
        setMessage("Gmail webhook kurulumu başarılı!")
      } else {
        setStatus("error")
        setMessage(data.error || "Webhook kurulumu başarısız")
      }
    } catch (error) {
      setStatus("error")
      setMessage("Bağlantı hatası")
    } finally {
      setIsLoading(false)
    }
  }

  const handleRefresh = () => {
    checkConnectionStatus()
    setStatus("idle")
    setMessage("")
  }

  return (
    <Tabs defaultValue="connection" className="space-y-6">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="connection" className="flex items-center gap-2">
          <Mail className="h-4 w-4" />
          Bağlantı
        </TabsTrigger>
        <TabsTrigger value="setup" className="flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          Kurulum Rehberi
        </TabsTrigger>
      </TabsList>

      <TabsContent value="connection">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="h-5 w-5" />
              Gmail Entegrasyonu
            </CardTitle>
            <CardDescription>
              SAP destek mailini otomatik ticket'a dönüştürün
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Bağlantı Durumu */}
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Mail className="h-8 w-8 text-blue-600" />
                <div>
                  <p className="font-medium">SAP Destek Maili</p>
                  <p className="text-sm text-muted-foreground">
                    {connectionStatus === "checking" ? "Durum kontrol ediliyor..." : 
                     connectionStatus === "connected" ? "Gmail bağlantısı aktif" : 
                     "Gmail bağlantısı kapalı"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={
                  connectionStatus === "connected" ? "default" : 
                  connectionStatus === "checking" ? "secondary" : "destructive"
                }>
                  {connectionStatus === "checking" ? (
                    <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                  ) : connectionStatus === "connected" ? (
                    <CheckCircle className="h-3 w-3 mr-1" />
                  ) : (
                    <AlertCircle className="h-3 w-3 mr-1" />
                  )}
                  {connectionStatus === "checking" ? "Kontrol" : 
                   connectionStatus === "connected" ? "Bağlı" : "Bağlı Değil"}
                </Badge>
                <Button variant="outline" size="sm" onClick={handleRefresh} disabled={isLoading}>
                  <RefreshCw className="h-3 w-3" />
                </Button>
              </div>
            </div>

            {/* Durum Mesajı */}
            {status !== "idle" && (
              <Alert variant={status === "error" ? "destructive" : "default"}>
                {status === "success" && <CheckCircle className="h-4 w-4" />}
                {status === "error" && <AlertCircle className="h-4 w-4" />}
                <AlertDescription>{message}</AlertDescription>
              </Alert>
            )}

            {/* Butonlar */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Button 
                onClick={handleGmailAuth} 
                disabled={isLoading} 
                className="flex items-center gap-2"
              >
                <ExternalLink className="h-4 w-4" />
                Gmail'e Bağlan
              </Button>

              <Button
                onClick={handleTestConnection}
                disabled={isLoading}
                variant="outline"
                className="flex items-center gap-2"
              >
                {isLoading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle className="h-4 w-4" />
                )}
                Bağlantıyı Test Et
              </Button>

              <Button
                onClick={handleSetupWebhook}
                disabled={isLoading || !isConnected}
                variant="outline"
                className="flex items-center gap-2"
              >
                <Settings className="h-4 w-4" />
                Webhook Kur
              </Button>
            </div>

            {/* Bilgi Kutusu */}
            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
              <h4 className="font-medium text-blue-900 mb-2">📧 Nasıl Çalışır?</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• SAP destek mailine gelen her yeni mail otomatik olarak ticket'a dönüşür</li>
                <li>• Mail konusu → Ticket başlığı olur</li>
                <li>• Mail içeriği → Ticket açıklaması olur</li>
                <li>• Gönderen bilgileri → Müşteri kaydı olarak eklenir</li>
                <li>• Mail ekleri → Ticket'a otomatik eklenir</li>
                <li>• Ticketlar ilgili personele otomatik atanır</li>
              </ul>
            </div>

            {/* Uyarı Kutusu */}
            {!isConnected && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Gmail entegrasyonu aktif değil. Lütfen önce "Gmail'e Bağlan" butonu ile bağlantıyı kurun.
                </AlertDescription>
              </Alert>
            )}
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="setup">
        <GmailSetupGuide />
      </TabsContent>
    </Tabs>
  )
}