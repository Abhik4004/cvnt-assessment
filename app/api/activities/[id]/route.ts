import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { requireAuth, createAuthErrorResponse } from '@/lib/auth'
import { z } from 'zod'

// Validation schema for activity update
const activityUpdateSchema = z.object({
  title: z.string().min(1, 'Title is required').optional(),
  description: z.string().optional(),
  date: z.string().datetime('Invalid date format').optional(),
  capacity: z.number().min(1, 'Capacity must be at least 1').optional()
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const { data: activity, error } = await supabase
      .from('activities')
      .select('*')
      .eq('id', id)
      .single()

    if (error) {
      if (error.code === 'PGRST116') {
        return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
      }
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ activity })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require authentication
    const user = await requireAuth(request)
    
    const { id } = params
    const body = await request.json()
    
    // Validate input
    const validation = activityUpdateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      )
    }

    // Check if activity exists
    const { data: existingActivity, error: checkError } = await supabase
      .from('activities')
      .select('id')
      .eq('id', id)
      .single()

    if (checkError || !existingActivity) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    const { data: activity, error } = await supabase
      .from('activities')
      .update(validation.data)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ activity })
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    // Require authentication
    const user = await requireAuth(request)
    
    const { id } = params

    // Check if activity exists
    const { data: existingActivity, error: checkError } = await supabase
      .from('activities')
      .select('id')
      .eq('id', id)
      .single()

    if (checkError || !existingActivity) {
      return NextResponse.json({ error: 'Activity not found' }, { status: 404 })
    }

    // Check if there are any bookings for this activity
    const { data: bookings, error: bookingsError } = await supabase
      .from('bookings')
      .select('id')
      .eq('activity_id', id)

    if (bookingsError) {
      return NextResponse.json({ error: bookingsError.message }, { status: 500 })
    }

    if (bookings && bookings.length > 0) {
      return NextResponse.json(
        { error: 'Cannot delete activity with existing bookings' },
        { status: 400 }
      )
    }

    const { error } = await supabase
      .from('activities')
      .delete()
      .eq('id', id)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ message: 'Activity deleted successfully' })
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