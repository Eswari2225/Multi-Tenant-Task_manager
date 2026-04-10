# 🚀 Complete Setup & Run Guide

## Prerequisites

Ensure you have installed:
- Docker Desktop (includes Docker & docker-compose)
- Git

That's it! Everything else is containerized.

## Step-by-Step Setup

### 1. Navigate to Project Directory

```powershell
cd "c:\Users\eswar\OneDrive\Desktop\NIT HACKTHON\multitenant-task-system"
```

### 2. Build and Start All Services

```powershell
docker-compose up --build
```

This command will:
- ✅ Build the PostgreSQL database
- ✅ Build the backend API server
- ✅ Build the frontend React app
- ✅ Run database migrations
- ✅ Seed sample data
- ✅ Start all services

**Wait for messages like:**
```
postgres | database system is ready to accept connections
backend | ✓ Database connected successfully
backend | ✓ Server running on port 5000
frontend | ready in 234 ms
```

### 3. Access the Application

Open your browser and navigate to:
- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Docs:** http://localhost:5000/health

## 🎯 Demo Workflow

### Step 1: Register as Admin

1. Go to http://localhost:3000
2. Click "Register here" 
3. Fill in:
   - Email: `admin@techcorp.com`
   - Password: `password123`
   - First Name: `John`
   - Last Name: `Admin`
   - Organization Name: `Tech Corp`
4. Click "Register"
5. ✅ You'll be logged in and redirected to dashboard

### Step 2: Create Tasks

1. On Dashboard, click "+ New Task"
2. Fill in:
   - Title: `Setup Backend Server`
   - Description: `Configure Express API`
   - Status: `IN_PROGRESS`
   - Priority: `HIGH`
   - Due Date: Select any future date
3. Click "Create Task"
4. ✅ Task appears in task list

### Step 3: Manage Tasks

1. Click "✏️ Edit" on any task to update
2. Click "🗑️ Delete" to remove
3. Use Status Filter dropdown to filter tasks
4. All changes are automatically saved

### Step 4: Join as Member

1. Open a new incognito/private browser window
2. Go to http://localhost:3000
3. Click "Join Organization"
4. Fill in:
   - Email: `member@techcorp.com`
   - Password: `password123`
   - Organization Name: `Tech Corp`
5. Click "Join Organization"
6. ✅ Member is added to Tech Corp

### Step 5: Verify Tenant Isolation

1. Login as admin: `admin@techcorp.com` (regular window)
2. Login as member: `member@techcorp.com` (incognito window)
3. Compare tasks displayed:
   - **Admin sees:** All organization tasks
   - **Member sees:** Only own created tasks
4. ✅ Tenant isolation working!

## 📊 Sample Test Data

The system automatically seeds with:

### Organization 1: Tech Corp
- **Admin:** admin@techcorp.com / password123
- **Member:** member1@techcorp.com / password123
- **Tasks:** 3 sample tasks with different statuses

### Organization 2: Design Studio
- **Admin:** admin@designstudio.com / password123
- **Tasks:** 1 sample task

## 🔌 API Testing with cURL

### Register
```powershell
curl -X POST http://localhost:5000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "firstName": "John",
    "lastName": "Doe",
    "organizationName": "My Company"
  }'
```

### Login
```powershell
curl -X POST http://localhost:5000/api/auth/login `
  -H "Content-Type: application/json" `
  -d '{
    "email": "admin@techcorp.com",
    "password": "password123"
  }'
```

Copy the `token` from response and use in next requests.

### Get Tasks (replace TOKEN with actual token)
```powershell
curl -X GET http://localhost:5000/api/tasks `
  -H "Authorization: Bearer TOKEN"
```

### Create Task
```powershell
curl -X POST http://localhost:5000/api/tasks `
  -H "Content-Type: application/json" `
  -H "Authorization: Bearer TOKEN" `
  -d '{
    "title": "New Task",
    "description": "Task description",
    "status": "TODO",
    "priority": "HIGH"
  }'
```

## 🔧 Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=production
DATABASE_URL=postgresql://postgres:password@postgres:5432/multitenant_db
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

## 🛑 Stopping Services

### Stop all services (keep data)
```powershell
docker-compose stop
```

### Stop and remove containers
```powershell
docker-compose down
```

### Stop and remove all data
```powershell
docker-compose down -v
```

## 🔄 Restart Services

### Full restart
```powershell
docker-compose restart
```

### Restart specific service
```powershell
docker-compose restart backend
docker-compose restart frontend
docker-compose restart postgres
```

## 📊 View Logs

### All logs
```powershell
docker-compose logs -f
```

### Backend logs only
```powershell
docker-compose logs -f backend
```

### Frontend logs only
```powershell
docker-compose logs -f frontend
```

### Database logs only
```powershell
docker-compose logs -f postgres
```

## 🐛 Troubleshooting

### Issue: Port already in use

If port 5000, 3000, or 5432 is already in use:

**Option 1:** Stop the conflicting service
```powershell
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (replace PID)
taskkill /PID <PID> /F
```

**Option 2:** Change ports in docker-compose.yml
```yaml
ports:
  - "5001:5000"  # Backend
  - "3001:3000"  # Frontend
  - "5433:5432"  # Database
```

### Issue: Database connection failed

```powershell
# Check database status
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up --build
```

### Issue: Backend won't start

```powershell
# Check backend logs
docker-compose logs backend

# Rebuild backend
docker-compose build backend
docker-compose up backend
```

### Issue: Frontend not loading

```powershell
# Check frontend logs
docker-compose logs frontend

# Clear browser cache and hard refresh (Ctrl+Shift+R)
# Check http://localhost:3000 in console for errors
```

## ✅ Verification Checklist

- [ ] All services started without errors
- [ ] Backend is running on http://localhost:5000
- [ ] Frontend is accessible at http://localhost:3000
- [ ] Can register new account
- [ ] Can login with credentials
- [ ] Can create tasks
- [ ] Can view tasks
- [ ] Can update tasks
- [ ] Can delete tasks
- [ ] Tenant isolation works (different users see different data)
- [ ] RBAC works (member can't delete admin tasks)

## 📈 Expected Console Output

```
multitenant_postgres | LOG:  database system is ready to accept connections
multitenant_backend  | ✓ Database connected successfully
multitenant_backend  | ✓ Server running on port 5000
multitenant_backend  | ✓ Environment: production
multitenant_frontend | ready in 234 ms
```

## 🎓 Learning Resources

The codebase demonstrates:
- Clean Architecture principles
- Multi-tenancy implementation
- RBAC (Role-Based Access Control)
- JWT authentication
- Docker containerization
- React best practices
- Database design with Prisma
- RESTful API design
- Error handling
- Input validation

## 📝 Key Files to Review

1. **Backend Architecture:**
   - `/backend/src/index.js` - Entry point
   - `/backend/src/middlewares/tenant.js` - Tenant isolation
   - `/backend/src/middlewares/rbac.js` - Role-based access
   - `/backend/src/services/*.js` - Business logic

2. **Frontend Architecture:**
   - `/frontend/src/App.jsx` - Main router
   - `/frontend/src/pages/*.jsx` - Page components
   - `/frontend/src/services/api.js` - API client

3. **Database:**
   - `/backend/prisma/schema.prisma` - Database schema

4. **Deployment:**
   - `/docker-compose.yml` - Service orchestration
   - `/backend/Dockerfile` - Backend containerization
   - `/frontend/Dockerfile` - Frontend containerization

## 🎉 You're All Set!

The application is now fully running with:
✅ Multi-tenant architecture
✅ Role-based access control
✅ JWT authentication
✅ Activity logging
✅ Full CRUD operations
✅ Docker containerization
✅ Production-ready code

**Happy coding!** 🚀
