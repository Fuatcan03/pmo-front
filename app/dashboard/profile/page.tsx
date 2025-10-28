"use client"

import { useAuth } from "@/lib/auth-context"

export default function ProfilePage() {
  const { user } = useAuth()
  if (!user) return <p>Yükleniyor...</p>

  return (
    <div className="bg-white shadow rounded-lg p-6 space-y-4">
      <h2 className="text-2xl font-bold">Profil Bilgileri</h2>

      <ul className="space-y-2">
        <li><strong>Username:</strong> {user.username}</li>
        <li><strong>Email:</strong> {user.email}</li>
        <li><strong>Role:</strong> {user.role?.name || "Bilinmiyor"}</li>
        <li><strong>Ad:</strong> {user.firstName}</li>
        <li><strong>Soyad:</strong> {user.lastName}</li>
        <li><strong>Telefon:</strong> {user.phone || "-"}</li>
        <li><strong>Doğum Tarihi:</strong> {user.birthDate || "-"}</li>
        <li><strong>Departman:</strong> {user.department || "-"}</li>
        <li><strong>Pozisyon:</strong> {user.position || "-"}</li>
        <li><strong>Aktif mi?:</strong> {user.isActive ? "Evet" : "Hayır"}</li>
      </ul>

      {user.avatar?.url && (
        <div className="mt-4">
          <img src={`${process.env.NEXT_PUBLIC_STRAPI_URL}${user.avatar.url}`} alt="Avatar" className="w-32 h-32 rounded-full"/>
        </div>
      )}
    </div>
  )
}
