import { z } from 'zod'

export const signUpSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  fullName: z.string().min(2, 'Full name must be at least 2 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"]
})

export const signInSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required')
})

export const activitySchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  category: z.string().min(1, 'Category is required'),
  price: z.number().min(0, 'Price must be a positive number'),
  duration: z.number().min(15, 'Duration must be at least 15 minutes'),
  maxParticipants: z.number().min(1, 'Must allow at least 1 participant'),
  location: z.string().min(3, 'Location is required'),
  instructorName: z.string().min(2, 'Instructor name is required'),
  imageUrl: z.string().url().optional()
})

export const bookingSchema = z.object({
  activityId: z.string().uuid('Invalid activity ID'),
  bookingDate: z.string().datetime('Invalid booking date'),
  participants: z.number().min(1, 'Must book for at least 1 participant'),
  notes: z.string().optional()
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type ActivityInput = z.infer<typeof activitySchema>
export type BookingInput = z.infer<typeof bookingSchema>