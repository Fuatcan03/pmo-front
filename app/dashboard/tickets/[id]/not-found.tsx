import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-4">Ticket Not Found</h2>
        <p className="text-gray-600 mb-8">The ticket you're looking for doesn't exist.</p>
        <Link 
          href="/dashboard/tickets"
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          Back to Tickets
        </Link>
      </div>
    </div>
  );
}
