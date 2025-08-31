# Activity Booking API

A simple Next.js API for booking activities with authentication built using Supabase.

## Features

- **User Authentication**: Registration and login with JWT tokens
- **Activity Management**: Create, read, update, and delete activities (authenticated users)
- **Booking System**: Book activities with capacity validation and double-booking prevention
- **Simple Models**: Clean, minimal database schema

## Tech Stack

- **Frontend**: Next.js 13 with App Router
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Authentication**: Supabase Auth with JWT
- **Validation**: Zod schema validation
- **Styling**: Tailwind CSS

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user and return session

### Activities

- `GET /api/activities` - List all activities
- `GET /api/activities/:id` - Get single activity
- `POST /api/activities` - Create activity (authenticated users)
- `PUT /api/activities/:id` - Update activity (authenticated users)
- `DELETE /api/activities/:id` - Delete activity (authenticated users)

### Bookings

- `POST /api/bookings` - Book an activity (authenticated users)
- `GET /api/bookings` - List user's bookings
- `DELETE /api/bookings/:id` - Cancel booking

## Database Schema

### Users Table
```sql
- id (UUID, primary key)
- name (text, required)
- email (text, unique, required)
- password (text, hashed)
```

### Activities Table
```sql
- id (UUID, primary key)
- title (text, required)
- description (text, optional)
- date (timestamp, required)
- capacity (integer, required)
```

### Bookings Table
```sql
- id (UUID, primary key)
- user_id (UUID, foreign key to users.id)
- activity_id (UUID, foreign key to activities.id)
- created_at (timestamp)
```

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables:
   ```
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
4. Run the development server: `npm run dev`
5. Open [http://localhost:3000](http://localhost:3000)

## Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## API Usage Examples

### Register a new user
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "john@example.com",
    "password": "password123"
  }'
```

### Create an activity (requires authentication)
```bash
curl -X POST http://localhost:3000/api/activities \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Morning Yoga",
    "description": "Start your day with yoga",
    "date": "2024-01-15T09:00:00Z",
    "capacity": 20
  }'
```

### Book an activity (requires authentication)
```bash
curl -X POST http://localhost:3000/api/bookings \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "activityId": "activity-uuid-here"
  }'
```

## Validation Rules

- **Double-booking prevention**: Users cannot book the same activity twice
- **Capacity validation**: Bookings cannot exceed activity capacity
- **Authentication required**: Most endpoints require valid JWT token
- **Simple access control**: All authenticated users can manage activities

## Error Handling

The API returns appropriate HTTP status codes:

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `404` - Not Found
- `500` - Internal Server Error

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is open source and available under the [MIT License](LICENSE).
