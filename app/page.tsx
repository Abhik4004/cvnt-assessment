import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Activity Booking API
          </h1>
          <p className="text-xl text-gray-600">
            A simple Next.js API for booking activities with authentication
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Authentication
            </h2>
            <div className="space-y-3">
              <Link 
                href="/auth/signup" 
                className="block w-full bg-blue-600 text-white py-2 px-4 rounded hover:bg-blue-700 transition-colors"
              >
                Sign Up
              </Link>
              <Link 
                href="/auth/signin" 
                className="block w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700 transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-md">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              Activities
            </h2>
            <div className="space-y-3">
              <Link 
                href="/activities" 
                className="block w-full bg-purple-600 text-white py-2 px-4 rounded hover:bg-purple-700 transition-colors"
              >
                View Activities
              </Link>
              <Link 
                href="/bookings" 
                className="block w-full bg-orange-600 text-white py-2 px-4 rounded hover:bg-orange-700 transition-colors"
              >
                My Bookings
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold text-gray-900 mb-4">
            API Endpoints
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Authentication</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>POST /api/auth/register</li>
                <li>POST /api/auth/login</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Activities</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>GET /api/activities</li>
                <li>GET /api/activities/:id</li>
                <li>POST /api/activities</li>
                <li>PUT /api/activities/:id</li>
                <li>DELETE /api/activities/:id</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-800 mb-2">Bookings</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>POST /api/bookings</li>
                <li>GET /api/bookings</li>
                <li>DELETE /api/bookings/:id</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-8 text-center text-gray-600">
          <p>Built with Next.js, Supabase, and TypeScript</p>
        </div>
      </div>
    </div>
  )
}