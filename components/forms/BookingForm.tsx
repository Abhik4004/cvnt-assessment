'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { bookingSchema, BookingInput, Activity } from '@/lib/supabase'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CalendarDays, Users, DollarSign } from 'lucide-react'

interface BookingFormProps {
  activity: Activity
  onSubmit: (data: BookingInput) => Promise<void>
  loading?: boolean
}

export function BookingForm({ activity, onSubmit, loading }: BookingFormProps) {
  const [participants, setParticipants] = useState(1)
  
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    watch
  } = useForm<BookingInput>({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      activityId: activity.id,
      participants: 1
    }
  })

  const watchedParticipants = watch('participants')
  const totalPrice = watchedParticipants * activity.price

  const handleParticipantsChange = (value: number) => {
    const clampedValue = Math.max(1, Math.min(value, activity.max_participants))
    setParticipants(clampedValue)
    setValue('participants', clampedValue)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <CalendarDays className="h-5 w-5 mr-2" />
          Book This Activity
        </CardTitle>
        <CardDescription>
          Fill out the details below to make your booking
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="bookingDate">Booking Date & Time</Label>
            <Input
              id="bookingDate"
              type="datetime-local"
              {...register('bookingDate')}
              className={errors.bookingDate ? 'border-red-500' : ''}
            />
            {errors.bookingDate && (
              <p className="text-sm text-red-500">{errors.bookingDate.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="participants">Number of Participants</Label>
            <div className="flex items-center space-x-3">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => handleParticipantsChange(participants - 1)}
                disabled={participants <= 1}
              >
                -
              </Button>
              <Input
                id="participants"
                type="number"
                min="1"
                max={activity.max_participants}
                value={participants}
                onChange={(e) => handleParticipantsChange(parseInt(e.target.value) || 1)}
                className="text-center w-20"
                {...register('participants', { valueAsNumber: true })}
              />
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => handleParticipantsChange(participants + 1)}
                disabled={participants >= activity.max_participants}
              >
                +
              </Button>
            </div>
            {errors.participants && (
              <p className="text-sm text-red-500">{errors.participants.message}</p>
            )}
            <p className="text-sm text-gray-500">
              Maximum {activity.max_participants} participants
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Any special requirements or questions..."
              {...register('notes')}
              className={errors.notes ? 'border-red-500' : ''}
            />
            {errors.notes && (
              <p className="text-sm text-red-500">{errors.notes.message}</p>
            )}
          </div>

          <div className="bg-gray-50 p-4 rounded-lg space-y-2">
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <Users className="h-4 w-4 mr-1" />
                Participants:
              </span>
              <span className="font-medium">{participants}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center">
                <DollarSign className="h-4 w-4 mr-1" />
                Price per person:
              </span>
              <span className="font-medium">${activity.price}</span>
            </div>
            <div className="border-t pt-2 flex items-center justify-between text-lg font-bold">
              <span>Total:</span>
              <span className="text-primary">${totalPrice}</span>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={isSubmitting || loading}
          >
            {isSubmitting || loading ? 'Processing...' : `Book for $${totalPrice}`}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}