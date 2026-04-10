# Multi-Tenant Task Management System

A production-ready, fully functional multi-tenant task management system with strict tenant isolation, role-based access control (RBAC), JWT authentication, and comprehensive activity logging.

## 🏗️ Architecture Overview

### Clean Architecture Implementation

The system is built with clean architecture principles:

```
Backend:
├── src/
│   ├── controllers/     # HTTP request handlers
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   ├── repositories/    # Data access layer
│   ├── middlewares/     # Auth, validation, error handling
│   ├── utils/           # Helper functions
│   ├── config/          # Configuration
│   └── index.js         # Server entry point
├── prisma/
│   └── schema.prisma   # Database schema
└── Dockerfile          # Container configuration

Frontend:
├── src/
│   ├── pages/           # Page components
│   ├── components/      # Reusable UI components
│   ├── services/        # API client services
│   ├── utils/           # Helper utilities
│   ├── App.jsx          # Root component
│   └── main.jsx         # Entry point
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
└── Dockerfile           # Container configuration
```

## 🗄️ Database Schema

### Tables

1. **Organization**
   - id (Primary Key)
   - name (Unique)
   - createdAt, updatedAt

2. **User**
   - id (Primary Key)
   - email (Unique)
   - password (Hashed)
   - firstName, lastName
   - role (ADMIN or MEMBER)
   - organizationId (Foreign Key)
   - createdAt, updatedAt

3. **Task**
   - id (Primary Key)
   - title, description
   - status (TODO, IN_PROGRESS, COMPLETED, CANCELLED)
   - priority (LOW, MEDIUM, HIGH, URGENT)
   - createdBy (Foreign Key to User)
   - organizationId (Foreign Key)
   - dueDate
   - createdAt, updatedAt

4. **ActivityLog**
   - id (Primary Key)
   - action (CREATE, UPDATE, DELETE, LOGIN, LOGOUT)
   - userId, taskId, organizationId (Foreign Keys)
   - changes (JSON)
   - timestamp

### Constraints & Indexes
- Foreign key constraints with CASCADE delete
- Unique indexes on email, organization name
- Composite indexes for common queries
- Proper relationships with Prisma ORM

## 🔐 Security Features

### Authentication
- JWT tokens with configurable expiry
- Secure password hashing using bcrypt
- Token validation middleware
- Automatic token refresh handling

### Authorization
- RBAC with ADMIN and MEMBER roles
- Role-based route protection
- Action-level authorization in services

### Tenant Isolation
- Middleware enforces organization-level access control
- All queries filtered by organizationId
- Users can only access their organization's data
- Cross-tenant access is blocked at the middleware level

### Validation
- Input validation using express-validator
- XSS prevention via React's built-in escaping
- SQL injection prevention via Prisma ORM
- Error handling with proper HTTP status codes

## 📊 API Endpoints

### Authentication (Public)
```
POST /api/auth/register
POST /api/auth/login
POST /api/auth/join-organization
GET /api/auth/me (Protected)
```

### Tasks (Protected + Tenant Isolated)
```
POST /api/tasks
GET /api/tasks
GET /api/tasks/:taskId
PUT /api/tasks/:taskId
DELETE /api/tasks/:taskId
```

### Activity Logs (Protected + Admin Only)
```
GET /api/activity-logs (All logs in organization)
GET /api/activity-logs/task/:taskId (Task-specific logs)
```

## 🚀 Getting Started

### Prerequisites
- Docker & Docker Compose installed
- Node.js 20+ (for local development)
- PostgreSQL 16+ (for local development)

### Quick Start with Docker

1. **Clone and navigate to project:**
```bash
cd multitenant-task-system
```

2. **Build and run services:**
```bash
docker-compose up --build
```

3. **Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000
- Database: localhost:5432

### Local Development Setup

#### Backend Setup
```bash
cd backend
npm install
npx prisma migrate dev
npm run seed
npm run dev
```

#### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## 📝 Sample API Requests

### Register (Create Organization + Admin User)
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@techcorp.com",
    "password": "SecurePassword123",
    "firstName": "John",
    "lastName": "Admin",
    "organizationName": "Tech Corp"
  }'
```

Response:
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cuid...",
      "email": "admin@techcorp.com",
      "role": "ADMIN",
      "organizationId": "cuid..."
    }
  }
}
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@techcorp.com",
    "password": "SecurePassword123"
  }'
```

### Join Organization (Member Registration)
```bash
curl -X POST http://localhost:5000/api/auth/join-organization \
  -H "Content-Type: application/json" \
  -d '{
    "email": "member@techcorp.com",
    "password": "SecurePassword123",
    "organizationName": "Tech Corp"
  }'
```

### Create Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "title": "Build API",
    "description": "Create REST API endpoints",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "dueDate": "2024-12-31"
  }'
```

### Get All Tasks
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <token>"
```

### Update Task
```bash
curl -X PUT http://localhost:5000/api/tasks/<taskId> \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" \
  -d '{
    "status": "COMPLETED",
    "priority": "MEDIUM"
  }'
```

### Delete Task
```bash
curl -X DELETE http://localhost:5000/api/tasks/<taskId> \
  -H "Authorization: Bearer <token>"
```

### Get Organization Activity Logs (Admin Only)
```bash
curl -X GET http://localhost:5000/api/activity-logs \
  -H "Authorization: Bearer <token>"
```

## 🎯 Key Features Implemented

### Multi-Tenancy ✅
- Complete tenant isolation at database level
- Organization-scoped data access
- No cross-tenant data leakage

### RBAC ✅
- Admin: Full access to all organization tasks
- Member: Can only view/edit own tasks
- Role-based route protection
- Activity-level authorization

### Authentication & Authorization ✅
- JWT-based authentication
- Secure password hashing with bcrypt
- Token validation middleware
- Auto-logout on 401 responses

### Activity Logging ✅
- Automatic logging of all CRUD operations
- User action tracking
- Task modification history
- Admin access to all logs

### Error Handling ✅
- Graceful error responses with proper HTTP status codes
- Input validation on all endpoints
- User-friendly error messages
- Comprehensive logging

### Frontend Features ✅
- React with modern hooks
- Protected routes
- Role-based UI rendering
- JWT token management in localStorage
- Axios interceptors for API calls
- Responsive design

## 📦 Tech Stack

### Backend
- **Node.js** - Runtime
- **Express.js** - Web framework
- **PostgreSQL** - Database
- **Prisma ORM** - Database access
- **JWT** - Authentication
- **bcrypt** - Password hashing
- **express-validator** - Input validation
- **CORS** - Cross-origin support

### Frontend
- **React 18** - UI library
- **Vite** - Build tool
- **React Router DOM** - Navigation
- **Axios** - HTTP client
- **CSS** - Styling

### DevOps
- **Docker** - Containerization
- **docker-compose** - Orchestration
- **Multi-stage builds** - Optimized images

## 🐳 Docker Commands

### Build images
```bash
docker-compose build
```

### Start services
```bash
docker-compose up
```

### Start in background
```bash
docker-compose up -d
```

### View logs
```bash
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres
```

### Stop services
```bash
docker-compose down
```

### Reset database
```bash
docker-compose down -v
docker-compose up --build
```

## 🔄 Data Flow

1. **User Registration:**
   - User registers → Organization created → User added as ADMIN → JWT token generated

2. **User Login:**
   - Credentials validated → JWT token generated → Activity logged

3. **Task Management:**
   - Create: Tenant isolation checked → RBAC checked → Task created → Activity logged
   - Read: Filtered by organization and role
   - Update: Authorization checked → Changes logged
   - Delete: Authorization checked → Deletion logged

4. **Activity Logging:**
   - Every action triggers automatic logging
   - Admin can view all organization logs

## 🧪 Testing Workflows

### Workflow 1: Admin User
1. Register as admin (creates organization)
2. Create multiple tasks
3. View all tasks (should see all)
4. Update/delete any task
5. View activity logs

### Workflow 2: Multiple Organizations
1. Register as admin in Org 1
2. Create tasks in Org 1
3. Join Org 2 as member
4. Verify can't see Org 1 tasks
5. Create tasks in Org 2
6. Verify tenant isolation

### Workflow 3: RBAC Testing
1. Register as admin
2. Create tasks
3. Add member to organization (via join endpoint)
4. Login as member
5. Verify member sees only own tasks
6. Verify member can't delete admin tasks

## 📈 Performance Considerations

- Connection pooling via Prisma
- Indexed queries for faster lookups
- Pagination-ready API structure
- Efficient N+1 query prevention with includes
- Optimized Docker images with multi-stage builds

## 🔮 Future Enhancements

- Google OAuth integration (structure already in place)
- Two-factor authentication
- Task assignments to team members
- Real-time notifications with WebSockets
- Task comments and attachments
- Advanced analytics and reporting
- API rate limiting
- Audit trail with detailed timestamps
- Email notifications

## 📋 File Structure Reference

### Critical Files
- `/backend/.env` - Backend environment variables
- `/backend/prisma/schema.prisma` - Database schema
- `/backend/src/index.js` - Server entry point
- `/frontend/src/main.jsx` - Frontend entry point
- `/docker-compose.yml` - Orchestration configuration

### Key Configuration
- Backend runs on port 5000
- Frontend runs on port 3000
- PostgreSQL runs on port 5432
- Database: multitenant_db
- JWT secret: must be changed in production

## ⚠️ Important Notes for Production

1. **Change JWT Secret:** Update JWT_SECRET in environment variables
2. **Database Credentials:** Use strong passwords in production
3. **SSL/TLS:** Enable HTTPS in production
4. **CORS:** Configure to specific domains
5. **Rate Limiting:** Implement request throttling
6. **Database Backups:** Set up automated backups
7. **Environment Variables:** Never commit .env files
8. **Logging:** Implement structured logging for monitoring

## 🆘 Troubleshooting

### Database Connection Issues
```bash
docker-compose logs postgres
```

### Backend Errors
```bash
docker-compose logs backend
```

### Frontend Issues
- Check browser console for errors
- Verify API_BASE_URL is correct
- Check network tab for API calls

### Seed Data Not Loading
```bash
docker-compose exec backend npm run seed
```

## 📞 Support

For issues or questions:
1. Check the documentation
2. Review API endpoint responses
3. Check Docker logs
4. Verify environment variables are set correctly

## 📄 License

This project is provided as-is for educational and commercial use.

---

**Status:** ✅ Production Ready
**Version:** 1.0.0
**Last Updated:** 2026
