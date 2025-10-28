"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Mail, Settings, Cloud } from "lucide-react"

export function GmailSetupGuide() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="h-5 w-5" />
            Gmail API Kurulum Rehberi
          </CardTitle>
          <CardDescription>Gmail entegrasyonu için adım adım kurulum talimatları</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Step 1 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                1
              </Badge>
              <h3 className="font-semibold">Google Cloud Console Kurulumu</h3>
            </div>
            <div className="ml-10 space-y-2">
              <p className="text-sm text-muted-foreground">
                Google Cloud Console'da yeni bir proje oluşturun ve Gmail API'yi etkinleştirin.
              </p>
              <div className="bg-gray-50 p-3 rounded-lg text-sm">
                <p className="font-medium mb-2">Adımlar:</p>
                <ul className="space-y-1 text-muted-foreground">
                  <li>
                    •{" "}
                    <a
                      href="https://console.cloud.google.com/"
                      target="_blank"
                      className="text-blue-600 hover:underline inline-flex items-center gap-1"
                      rel="noreferrer"
                    >
                      Google Cloud Console {">"}
                    </a>{" "}
                    adresine gidin
                  </li>
                  <li>• Yeni proje oluşturun veya mevcut projeyi seçin</li>
                  <li>• APIs & Services &gt; Library bölümünden Gmail API'yi etkinleştirin</li>
                  <li>• APIs & Services &gt; Credentials bölümünden OAuth 2.0 Client ID oluşturun</li>
                </ul>
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 2 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                2
              </Badge>
              <h3 className="font-semibold">OAuth Credentials Ayarları</h3>
            </div>
            <div className="ml-10 space-y-2">
              <p className="text-sm text-muted-foreground">
                OAuth 2.0 Client ID oluştururken aşağıdaki ayarları kullanın:
              </p>
              <div className="bg-blue-50 p-3 rounded-lg text-sm">
                <p className="font-medium mb-2">Ayarlar:</p>
                <ul className="space-y-1 text-blue-800">
                  <li>
                    • <strong>Application type:</strong> Web application
                  </li>
                  <li>
                    • <strong>Authorized redirect URIs:</strong>{" "}
                    <code className="bg-white px-1 rounded">http://localhost:3000/api/gmail/auth</code>
                  </li>
                  <li>
                    • <strong>Authorized JavaScript origins:</strong>{" "}
                    <code className="bg-white px-1 rounded">http://localhost:3000</code>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 3 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                3
              </Badge>
              <h3 className="font-semibold">Environment Variables</h3>
            </div>
            <div className="ml-10 space-y-2">
              <p className="text-sm text-muted-foreground">.env.local dosyasına aşağıdaki bilgileri ekleyin:</p>
              <div className="bg-gray-900 text-gray-100 p-3 rounded-lg text-sm font-mono">
                <pre>{`# Gmail API Configuration
NEXT_PUBLIC_GMAIL_CLIENT_ID=your-client-id.googleusercontent.com
GMAIL_CLIENT_SECRET=your-client-secret
NEXT_PUBLIC_GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/auth
GOOGLE_CLOUD_PROJECT_ID=your-project-id
NEXT_PUBLIC_BASE_URL=http://localhost:3000`}</pre>
              </div>
            </div>
          </div>

          <Separator />

          {/* Step 4 */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="w-8 h-8 rounded-full flex items-center justify-center">
                4
              </Badge>
              <h3 className="font-semibold">Gmail Hesabı Bağlama</h3>
            </div>
            <div className="ml-10 space-y-2">
              <p className="text-sm text-muted-foreground">Sistem ayarlarından Gmail hesabınızı bağlayın:</p>
              <div className="bg-green-50 p-3 rounded-lg text-sm">
                <ul className="space-y-1 text-green-800">
                  <li>• Admin hesabıyla giriş yapın</li>
                  <li>• Sistem Ayarları &gt; Gmail sekmesine gidin</li>
                  <li>• "Gmail'e Bağlan" butonuna tıklayın</li>
                  <li>• Google OAuth ekranında izinleri onaylayın</li>
                  <li>• "Bağlantıyı Test Et" ile kurulumu doğrulayın</li>
                </ul>
              </div>
            </div>
          </div>

          <Alert>
            <Mail className="h-4 w-4" />
            <AlertDescription>
              <strong>Önemli:</strong> Gmail entegrasyonu aktif olduktan sonra, fuatcanagcabay08@gmail.com adresine
              gelen her yeni mail otomatik olarak sisteme ticket olarak eklenecektir.
            </AlertDescription>
          </Alert>

          <Alert>
            <Cloud className="h-4 w-4" />
            <AlertDescription>
              <strong>Production için:</strong> Gerçek zamanlı bildirimler için Google Cloud Pub/Sub kurulumu
              gereklidir. Development ortamında polling sistemi kullanılır.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    </div>
  )
}
