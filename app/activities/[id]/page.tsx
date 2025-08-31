'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Calendar, Users, Edit, Trash2, BookOpen } from 'lucide-react'
import Link from 'next/link'

interface Activity {
  id: string
  title: string
  description?: string
  date: string
  capacity: number
}

export default function ActivityDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [activity, setActivity] = useState<Activity | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [bookingLoading, setBookingLoading] = useState(false)
  const [bookingError, setBookingError] = useState('')

  useEffect(() => {
    if (params.id) {
      fetchActivity(params.id as string)
    }
  }, [params.id])

  const fetchActivity = async (id: string) => {
    try {
      setLoading(true)
      const response = await fetch(`/api/activities/${id}`)
      if (!response.ok) {
        if (response.status === 404) {
          throw new Error('Activity not found')
        }
        throw new Error('Failed to fetch activity')
      }
      const data = await response.json()
      setActivity(data.activity)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleBookActivity = async () => {
    try {
      setBookingLoading(true)
      setBookingError('')

      // Get the auth token from localStorage (you might want to use a proper auth context)
      const token = localStorage.getItem('supabase.auth.token')
      
      if (!token) {
        setBookingError('Please log in to book this activity')
        return
      }

      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          activityId: activity?.id
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Failed to book activity')
      }

      // Redirect to bookings page
      router.push('/bookings')
    } catch (err) {
      setBookingError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setBookingLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading activity...</p>
        </div>
      </div>
    )
  }

  if (error || !activity) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || 'Activity not found'}</p>
          <Button onClick={() => router.push('/activities')}>Back to Activities</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        <div className="mb-6">
          <Link 
            href="/activities" 
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <Edit className="h-4 w-4 mr-2" />
            Back to Activities
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-3xl mb-2">{activity.title}</CardTitle>
                    <CardDescription className="text-lg">
                      {activity.description || 'No description available'}
                    </CardDescription>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button variant="outline" size="sm">
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      <Trash2 className="h-4 w-4 mr-2" />
                      Delete
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="flex items-center">
                    <Calendar className="h-5 w-5 mr-3 text-blue-600" />
                    <div>
                      <p className="font-medium">Date & Time</p>
                      <p className="text-gray-600">{formatDate(activity.date)}</p>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <Users className="h-5 w-5 mr-3 text-green-600" />
                    <div>
                      <p className="font-medium">Capacity</p>
                      <p className="text-gray-600">{activity.capacity} participants</p>
                    </div>
                  </div>
                </div>
                
                <div className="pt-4 border-t">
                  <Badge variant="outline" className="text-xs">
                    Activity ID: {activity.id}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardHeader>
                <CardTitle>Book This Activity</CardTitle>
                <CardDescription>
                  Reserve your spot for this exciting activity
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Capacity:</strong> {activity.capacity} participants
                  </p>
                  <p className="text-sm text-blue-800 mt-1">
                    <strong>Date:</strong> {new Date(activity.date).toLocaleDateString()}
                  </p>
                </div>

                {bookingError && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-red-600 text-sm">{bookingError}</p>
                  </div>
                )}

                <Button 
                  onClick={handleBookActivity}
                  disabled={bookingLoading}
                  className="w-full"
                  size="lg"
                >
                  <BookOpen className="h-4 w-4 mr-2" />
                  {bookingLoading ? 'Booking...' : 'Book Now'}
                </Button>

                <p className="text-xs text-gray-500 text-center">
                  You must be logged in to book activities
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}