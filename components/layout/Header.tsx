'use client';

export default function Header() {
  return (
    <header className="bg-white border-b shadow-sm">
      <div className="flex justify-between items-center p-4">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-semibold text-gray-900">PMO Dashboard</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="text-sm text-gray-600">
            Welcome, Admin
          </div>
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
            A
          </div>
        </div>
      </div>
    </header>
  );
}