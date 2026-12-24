# CourseNest — Course Enrollment Platform

CourseNest is a full-stack course enrollment platform where students can discover courses, enroll, make online payments, and track their learning progress. Instructors can manage courses and enrolled students, while administrators manage users and monitor payments.

## Live Links

- Live Website: https://course-nest-client.vercel.app
- Live API: https://course-nest-server.onrender.com
- Client Repository: https://github.com/sabidsoft/course-nest-client
- Server Repository: https://github.com/sabidsoft/course-nest-server

## User Roles

| Student | Instructor | Admin |
|---|---|---|
| Browse courses | Create courses | Manage users |
| Enroll in courses | Update courses | Change user roles |
| Make payments | Delete courses | Block and unblock users |
| View enrollment history | View enrolled students | Monitor all payments |
| Download payment receipts | Mark courses as completed | View platform statistics |

## Test Accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@coursenest.com | `Admin@123` |
| Instructor | instructor@coursenest.com | `Instructor@123` |
| Student | student@coursenest.com | `Instructor@123` |

These accounts are intended for demonstration and assessment purposes only.

## Features

### Authentication and Authorization

- Email and password registration and login
- Google Sign-In
- JWT authentication
- HTTP-only cookie-based authentication
- Protected routes
- Role-based dashboards
- Redirect to the intended page after login

### Course Management

- Course creation, reading, updating, and deletion
- Server-side search, filtering, sorting, and pagination
- Course details page
- Image upload using Cloudinary
- Instructor-specific course management

### Enrollment and Payment

- Course enrollment
- Duplicate enrollment prevention
- SSLCommerz sandbox payment integration
- Server-side payment verification
- Enrollment and payment history
- Enrollment cancellation and deletion based on business rules
- Downloadable PDF payment receipts

### User Experience

- Responsive custom UI
- Dashboard statistics and charts
- Loading, empty, and error states
- Toast notifications
- Reusable confirmation modal
- Custom 404 page

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- TanStack Query
- React Hook Form
- Zod
- Lucide React
- Recharts
- Sonner
- jsPDF
- Google OAuth

### Backend

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- Prisma ORM
- JWT
- SSLCommerz
- Cloudinary

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/sabidsoft/course-nest-client.git
cd course-nest-client
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the root directory.

```env
SERVER_URL=https://course-nest-server.onrender.com
NEXT_PUBLIC_GOOGLE_CLIENT_ID=your_google_client_id
```

For local backend development, use
`http://localhost:5000` as `SERVER_URL`.

Use your own Google OAuth Web Client ID and configure
the appropriate authorized JavaScript origins.

### 4. Start the development server

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

### 5. Production build

```bash
npm run typecheck
npm run build
npm start
```

## Project Structure

```text
src/
├── app/
├── components/
├── hooks/
├── providers/
├── types/
└── validations/
```

- `app`: Application routes and layouts
- `components`: Reusable UI components
- `hooks`: Custom React hooks
- `providers`: Global application providers
- `types`: TypeScript type definitions
- `validations`: Zod validation schemas

## Design Decisions

### HTTP-only Cookie Authentication

CourseNest stores the JWT in an HTTP-only cookie rather
than localStorage.

This prevents client-side JavaScript from directly
accessing the token, reducing the risk of token theft
through JavaScript-based attacks.

Cookies also use the Secure flag in production and
SameSite protection.

### API Communication

Next.js rewrites are used to forward API requests to
the Express backend.

This allows the frontend to communicate with the backend
through a same-origin API path and simplifies
cookie-based authentication.

### Server State Management

TanStack Query is used to manage API data, caching,
loading states, mutations, and query invalidation.

This reduces unnecessary API requests and simplifies
server state management.

### Custom User Interface

Tailwind CSS and reusable React components are used
instead of a pre-built component library to maintain
a consistent design and keep the implementation
easy to understand.

## Business Rules

- Students cannot enroll in the same course more than once.
- Instructors can only update or delete their own courses.
- Only verified payments can confirm enrollments.
- Only pending enrollments can be cancelled.
- Cancelled enrollments without payment records can be deleted.
- Instructors can mark paid enrollments in their own courses as completed.
- Failed payments are excluded from revenue calculations.
- Blocked users cannot access protected APIs.

## Payment Information

CourseNest uses SSLCommerz in sandbox mode.

All payments are for testing purposes and do not
represent real financial transactions.

## Deployment

| Service | Platform |
|---|---|
| Frontend | Vercel |
| Backend | Render |
| Database | Neon PostgreSQL |
| Image Storage | Cloudinary |

## Future Improvements

- Refresh token and session rotation
- Password reset
- Email notifications
- Course reviews and ratings
- Course lessons and learning progress tracking

## Author

Developed by Sabid.

GitHub: https://github.com/sabidsoft