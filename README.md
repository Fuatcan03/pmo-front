# PMO Ticket Management System

SAP destek ekibi için geliştirilmiş kapsamlı proje yönetim sistemi.

## Özellikler

### 🎫 Ticket Yönetimi
- **Gmail entegrasyonu ile otomatik ticket oluşturma** ⭐ YENİ!
- Durum takibi (Yeni, Devam Ediyor, Tamamlandı, Yöneticiye Sorulacak)
- Ticket atama ve yeniden atama
- Dosya ekleri ve yanıtlar
- İç notlar ve müşteri yanıtları

### 📧 Gmail Entegrasyonu
- fuatcanagcabay08@gmail.com adresine gelen mailleri otomatik ticket'a dönüştürme
- Gerçek zamanlı webhook sistemi
- Mail konusu → Ticket başlığı
- Mail içeriği → Ticket açıklaması
- Gönderen bilgisi → Müşteri bilgisi
- Ek dosyalar otomatik ekleme

### 👥 Kullanıcı Yönetimi
- Role-based authentication (Müdür, Takım Lideri, Kullanıcı)
- Kullanıcı profil yönetimi
- Doğum günü ve kişisel bilgi takibi
- Performans istatistikleri

### 📋 Todo/Numara Takip Sistemi
- Vakıf, Fatura, Depozit numarası takibi
- Numara aralığı atama sistemi
- Excel dosya yönetimi
- İlerleme durumu takibi

### 💬 Messenger Sistemi
- Takım içi anlık mesajlaşma
- Dosya paylaşımı
- Okundu bilgisi
- Konuşma geçmişi

### 📊 Dashboard ve Raporlama
- Gerçek zamanlı istatistikler
- Takım performans metrikleri
- Son aktiviteler
- Hızlı işlemler

## Kurulum

### 1. Temel Kurulum

1. Projeyi indirin ve klasöre gidin:
\`\`\`bash
cd pmo-ticket-system
\`\`\`

2. Bağımlılıkları yükleyin:
\`\`\`bash
npm install
\`\`\`

3. Environment variables dosyasını oluşturun:
\`\`\`bash
cp .env.example .env.local
\`\`\`

### 2. Gmail API Kurulumu

Gmail entegrasyonu için aşağıdaki adımları takip edin:

#### 2.1 Google Cloud Console Kurulumu

1. [Google Cloud Console](https://console.cloud.google.com/) adresine gidin
2. Yeni bir proje oluşturun veya mevcut projeyi seçin
3. **APIs & Services > Library** bölümünden Gmail API'yi etkinleştirin
4. **APIs & Services > Credentials** bölümünden OAuth 2.0 Client ID oluşturun:
   - Application type: Web application
   - Authorized redirect URIs: `http://localhost:3000/api/gmail/auth`

#### 2.2 Environment Variables

`.env.local` dosyasını aşağıdaki bilgilerle güncelleyin:

\`\`\`env
# Gmail API Configuration
NEXT_PUBLIC_GMAIL_CLIENT_ID=your-client-id.googleusercontent.com
GMAIL_CLIENT_SECRET=your-client-secret
NEXT_PUBLIC_GMAIL_REDIRECT_URI=http://localhost:3000/api/gmail/auth
GOOGLE_CLOUD_PROJECT_ID=your-project-id
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Strapi Backend
NEXT_PUBLIC_STRAPI_URL=http://localhost:1337
\`\`\`

#### 2.3 Gmail Webhook Kurulumu (Opsiyonel - Production için)

Production ortamında gerçek zamanlı bildirimler için:

1. Google Cloud Console'da Pub/Sub API'yi etkinleştirin
2. Bir topic oluşturun: `gmail-tickets`
3. Webhook URL'inizi Google'a kaydedin

### 3. Geliştirme Sunucusunu Başlatma

\`\`\`bash
npm run dev
\`\`\`

Tarayıcınızda `http://localhost:3000` adresini açın.

## Gmail Entegrasyonu Kullanımı

### 1. Gmail Hesabını Bağlama

1. Admin hesabıyla giriş yapın
2. **Sistem Ayarları** > **Gmail** sekmesine gidin
3. **Gmail'e Bağlan** butonuna tıklayın
4. Google OAuth ekranında izinleri onaylayın
5. **Bağlantıyı Test Et** ile kurulumu doğrulayın

### 2. Otomatik Ticket Oluşturma

Gmail entegrasyonu aktif olduktan sonra:

- `fuatcanagcabay08@gmail.com` adresine gelen her yeni mail
- Otomatik olarak sisteme ticket olarak eklenir
- Mail konusu ticket başlığı olur
- Mail içeriği ticket açıklaması olur
- Gönderen kişi müşteri bilgisi olarak kaydedilir
- Ek dosyalar varsa ticket'a eklenir

### 3. Öncelik Belirleme

Sistem mail konusuna göre otomatik öncelik belirler:
- **Yüksek**: "urgent", "acil", "kritik" içeren mailler
- **Düşük**: "low", "düşük" içeren mailler
- **Orta**: Diğer tüm mailler

## Demo Hesapları

### Müdür (Gmail entegrasyonu için gerekli)
- Email: mehmet@company.com
- Şifre: 123456

### Takım Lideri
- Email: hasan@company.com
- Şifre: 123456

### Kullanıcı
- Email: fuatcan@company.com
- Şifre: 123456

## Strapi Backend Entegrasyonu

Bu frontend Strapi backend ile çalışacak şekilde tasarlanmıştır. Backend kurulumu için:

1. Strapi projesini oluşturun
2. Gerekli content type'ları oluşturun:
   - **support-tickets**: title, description, customerEmail, customerName, statusticket, priority, category, ticketNumber, source, emailDate, tags
   - **ticket-replies**: content, isInternal, ticket, responseType
   - **todos**: title, description, status, priority, assignedUser
   - **messages**: content, sender, receiver, conversation
   - **team-members**: username, avatar, role
3. API permissions'ları ayarlayın
4. Email provider'ı konfigüre edin

## Teknolojiler

- **Frontend**: Next.js 14, React 19, TypeScript
- **UI**: Tailwind CSS, Radix UI, Lucide Icons
- **Backend**: Strapi (ayrı proje)
- **Authentication**: JWT
- **Gmail Integration**: Gmail API, Google OAuth 2.0
- **State Management**: React Context
- **Form Handling**: React Hook Form + Zod

## Proje Yapısı

\`\`\`
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   │   └── gmail/         # Gmail API endpoints
│   ├── admin/             # Admin sayfaları
│   ├── dashboard/         # Dashboard sayfaları
│   ├── tickets/           # Ticket yönetimi
│   ├── todos/             # Todo sistemi
│   ├── messages/          # Messenger
│   ├── users/             # Kullanıcı yönetimi
│   └── profile/           # Profil sayfası
├── components/            # React bileşenleri
│   ├── admin/             # Admin bileşenleri
│   ├── auth/              # Authentication
│   ├── dashboard/         # Dashboard bileşenleri
│   ├── tickets/           # Ticket bileşenleri
│   ├── todos/             # Todo bileşenleri
│   ├── messages/          # Messenger bileşenleri
│   ├── layout/            # Layout bileşenleri
│   └── ui/                # UI bileşenleri
└── lib/                   # Utility fonksiyonları
    ├── auth.ts            # Authentication logic
    ├── api.ts             # API client
    ├── gmail-api.ts       # Gmail API integration
    └── utils.ts           # Genel utilities
\`\`\`

## Sorun Giderme

### Gmail Entegrasyonu Sorunları

1. **"Unauthorized" hatası**: OAuth credentials'ları kontrol edin
2. **"Quota exceeded" hatası**: Gmail API quota limitlerini kontrol edin
3. **Webhook çalışmıyor**: Google Cloud Pub/Sub ayarlarını kontrol edin
4. **Tokenlar expire oluyor**: Refresh token mekanizması çalışıyor mu kontrol edin

### Genel Sorunlar

1. **API bağlantı hatası**: Strapi backend'in çalıştığından emin olun
2. **Authentication sorunları**: JWT token'ların geçerli olduğunu kontrol edin
3. **File upload sorunları**: Strapi upload plugin'inin aktif olduğunu kontrol edin

## Lisans

Bu proje özel kullanım için geliştirilmiştir.
