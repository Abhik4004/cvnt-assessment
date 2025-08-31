import { NextRequest, NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { requireAuth, createAuthErrorResponse } from '@/lib/auth'
import { z } from 'zod'

// Validation schema for activity creation
const activitySchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  date: z.string().datetime('Invalid date format'),
  capacity: z.number().min(1, 'Capacity must be at least 1')
})

export async function GET(request: NextRequest) {
  try {
    const { data: activities, error } = await supabase
      .from('activities')
      .select('*')
      .order('date', { ascending: true })

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ activities })
  } catch (error) {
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
    const validation = activitySchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.errors },
        { status: 400 }
      )
    }

    const { title, description, date, capacity } = validation.data

    const { data: activity, error } = await supabase
      .from('activities')
      .insert([{
        title,
        description,
        date,
        capacity
      }])
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ activity }, { status: 201 })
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