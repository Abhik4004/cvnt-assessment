'use client'

import { Booking, Activity } from '@/lib/supabase'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Calendar, Clock, Users, MapPin, DollarSign } from 'lucide-react'
import { format } from 'date-fns'

interface BookingCardProps {
  booking: Booking & {
    activity: Activity
  }
  onCancel?: (bookingId: string) => void
}

export function BookingCard({ booking, onCancel }: BookingCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  return (
    <Card className="hover:shadow-md transition-shadow duration-200">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{booking.activity.title}</CardTitle>
            <CardDescription className="mt-1">
              Instructor: {booking.activity.instructor_name}
            </CardDescription>
          </div>
          <Badge 
            variant="outline" 
            className={getStatusColor(booking.status)}
          >
            {booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-2 text-gray-400" />
            <span>{format(new Date(booking.booking_date), 'MMM dd, yyyy')}</span>
          </div>
          
          <div className="flex items-center">
            <Clock className="h-4 w-4 mr-2 text-gray-400" />
            <span>{booking.activity.duration} minutes</span>
          </div>
          
          <div className="flex items-center">
            <Users className="h-4 w-4 mr-2 text-gray-400" />
            <span>{booking.participants} participant{booking.participants > 1 ? 's' : ''}</span>
          </div>
          
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 mr-2 text-gray-400" />
            <span className="font-medium">${booking.total_price}</span>
          </div>
        </div>
        
        <div className="flex items-center">
          <MapPin className="h-4 w-4 mr-2 text-gray-400" />
          <span className="text-sm text-gray-600">{booking.activity.location}</span>
        </div>
        
        {booking.notes && (
          <div className="bg-gray-50 p-3 rounded-md">
            <p className="text-sm text-gray-700">{booking.notes}</p>
          </div>
        )}
        
        {booking.status === 'confirmed' && onCancel && (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => onCancel(booking.id)}
            className="w-full hover:bg-red-50 hover:text-red-600 hover:border-red-200"
          >
            Cancel Booking
          </Button>
        )}
      </CardContent>
    </Card>
  )
}