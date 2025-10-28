'use client';

import { Dispatch, SetStateAction } from "react";
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';

interface SidebarProps {
  activePage: string;
  setActivePage: Dispatch<SetStateAction<string>>;
}

export default function Sidebar({ activePage, setActivePage }: SidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  
  const menu = [
    { key: "dashboard", label: "Dashboard", href: "/dashboard", icon: "📊" },
    { key: "tickets", label: "Tickets", href: "/dashboard/tickets", icon: "🎫" },
    { key: "todos", label: "Todos", href: "/dashboard/todos", icon: "✅" },
    { key: "messages", label: "Messages", href: "/dashboard/messages", icon: "💬" },
    { key: "users", label: "Users", href: "/dashboard/users", icon: "👥" },
    { key: "profile", label: "Profile", href: "/dashboard/profile", icon: "👤" },
  ];

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="w-64 bg-white border-r h-full shadow-sm flex flex-col">
      {/* Üst Kısım */}
      <div className="p-6 font-bold text-xl border-b">PMO System</div>
      
      {/* Menü */}
      <nav className="flex flex-col gap-1 p-4 flex-1">
        {menu.map(item => (
          <Link
            key={item.key}
            href={item.href}
            className={`flex items-center gap-3 p-3 rounded-lg transition-colors ${
              pathname === item.href 
                ? "bg-blue-500 text-white shadow-sm" 
                : "text-gray-700 hover:bg-gray-100"
            }`}
            onClick={() => setActivePage(item.key)}
          >
            <span className="text-lg">{item.icon}</span>
            <span className="font-medium">{item.label}</span>
          </Link>
        ))}
      </nav>

      {/* Alt Kısım - Kullanıcı Bilgisi ve Çıkış */}
      <div className="p-4 border-t">
        {/* Kullanıcı Bilgisi */}
        <div className="flex items-center gap-3 p-3 mb-2 bg-gray-50 rounded-lg">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-white text-sm font-medium">
              {user?.username?.charAt(0)?.toUpperCase() || 'U'}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.username || 'Kullanıcı'}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {user?.email || 'email@example.com'}
            </p>
          </div>
        </div>

        {/* Çıkış Butonu */}
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full p-3 rounded-lg text-gray-700 hover:bg-red-50 hover:text-red-600 transition-colors"
        >
          <span className="text-lg">🚪</span>
          <span className="font-medium">Çıkış Yap</span>
        </button>
      </div>
    </aside>
  );
}