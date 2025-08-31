import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { requireAuth, createAuthErrorResponse } from '@/lib/auth'
import { z } from 'zod'

// Validation schema for booking creation
const bookingSchema = z.object({
  activityId: z.string().min(1, 'Activity ID is required')
})

export async function GET(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request)

    const { data: bookings, error } = await supabase
      .from('bookings')
      .select(`
        *,
        activity:activities(*)
      `)
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ bookings })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return createAuthErrorResponse('Authentication required')
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    // Require authentication
    const user = await requireAuth(request)
    
    const body = await request.json()
    
    // Validate input
    const validation = bookingSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { activityId } = validation.data

    // Check if activity exists
    const { data: activity, error: activityError } = await supabase
      .from('activities')
      .select('*')
      .eq('id', activityId)
      .single()

    if (activityError || !activity) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    // Check if user has already booked this activity
    const { data: existingBooking, error: checkError } = await supabase
      .from('bookings')
      .select('id')
      .eq('user_id', user.id)
      .eq('activity_id', activityId)
      .single()

    if (existingBooking) {
      return NextResponse.json(
        { error: 'You have already booked this activity' },
        { status: 400 }
      )
    }

    // Check activity capacity
    const { count: currentBookings, error: countError } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('activity_id', activityId)

    if (countError) {
      return NextResponse.json({ error: countError.message }, { status: 500 })
    }

    if (currentBookings >= activity.capacity) {
      return NextResponse.json(
        { error: 'Activity is at full capacity' },
        { status: 400 }
      )
    }

    // Create booking
    const { data: booking, error } = await supabase
      .from('bookings')
      .insert([{
        user_id: user.id,
        activity_id: activityId
      }])
      .select(`
        *,
        activity:activities(*)
      `)
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ booking }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return createAuthErrorResponse('Authentication required')
    }
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}