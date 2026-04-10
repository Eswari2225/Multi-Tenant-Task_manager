# 🚀 QUICK REFERENCE GUIDE

## One-Command Startup

```powershell
cd "c:\Users\eswar\OneDrive\Desktop\NIT HACKTHON\multitenant-task-system"
docker-compose up --build
```

Then open: **http://localhost:3000**

---

## Default Test Credentials

**First Organization: Tech Corp**
- Admin Email: `admin@techcorp.com`
- Password: `password123`
- Role: ADMIN (sees all tasks)

**Member Email:** `member1@techcorp.com`
- Password: `password123`
- Role: MEMBER (sees own tasks only)

**Second Organization: Design Studio**
- Admin Email: `admin@designstudio.com`
- Password: `password123`

---

## Access Points

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Web application |
| Backend API | http://localhost:5000 | REST API |
| API Health | http://localhost:5000/health | Server status |
| Database | localhost:5432 | PostgreSQL |

---

## API Endpoints Quick Reference

### Auth Endpoints
```
POST   /api/auth/register              # Create org + user
POST   /api/auth/login                 # User login
POST   /api/auth/join-organization     # Join existing org
GET    /api/auth/me                    # Get user info
```

### Task Endpoints
```
POST   /api/tasks                      # Create task
GET    /api/tasks                      # Get all tasks
GET    /api/tasks/:taskId              # Get single task
PUT    /api/tasks/:taskId              # Update task
DELETE /api/tasks/:taskId              # Delete task
```

### Log Endpoints
```
GET    /api/activity-logs              # Get org logs (admin)
GET    /api/activity-logs/task/:id     # Get task logs (admin)
```

---

## File Locations

### Backend Entry
- `/backend/src/index.js` - Server starts here

### Frontend Entry
- `/frontend/src/main.jsx` - React starts here

### Database Schema
- `/backend/prisma/schema.prisma` - All tables defined here

### Routes
- `/backend/src/routes/` - All API routes

### Services (Business Logic)
- `/backend/src/services/` - Auth, Task, ActivityLog logic

### Frontend Pages
- `/frontend/src/pages/` - Login, Register, Dashboard

### Environment Config
- `/backend/.env` - Backend environment variables
- `/frontend/.env` - Frontend environment variables

---

## Common Commands

### Start Services
```bash
docker-compose up --build          # Build and start all
docker-compose up                  # Start (already built)
docker-compose up -d               # Start in background
```

### View Logs
```bash
docker-compose logs -f             # All logs
docker-compose logs -f backend     # Backend only
docker-compose logs -f frontend    # Frontend only
docker-compose logs -f postgres    # Database only
```

### Restart Services
```bash
docker-compose restart             # Restart all
docker-compose restart backend     # Restart backend
docker-compose stop                # Stop all
docker-compose down                # Stop and remove
docker-compose down -v             # Stop and reset data
```

### Rebuild
```bash
docker-compose build               # Rebuild images
docker-compose build --no-cache    # Force rebuild
```

---

## Database Seeding

Initial seed data includes:

**Tech Corp**
- 1 Admin user
- 1 Member user
- 3 Sample tasks

**Design Studio**
- 1 Admin user
- 1 Sample task

Reset seed data:
```bash
docker-compose down -v
docker-compose up --build
```

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"pass123","firstName":"John","lastName":"Doe","organizationName":"Test Org"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@techcorp.com","password":"password123"}'
```

### Get Tasks (use token from login)
```bash
curl -X GET http://localhost:5000/api/tasks \
  -H "Authorization: Bearer <TOKEN>"
```

### Create Task
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <TOKEN>" \
  -d '{"title":"New Task","status":"TODO","priority":"HIGH"}'
```

---

## Environment Variables

### Backend (.env)
```
PORT=5000
NODE_ENV=production
DATABASE_URL=postgresql://postgres:password@postgres:5432/multitenant_db
JWT_SECRET=your-secret-key
JWT_EXPIRY=7d
FRONTEND_URL=http://localhost:3000
```

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### Database (.env via docker-compose)
```
POSTGRES_USER=postgres
POSTGRES_PASSWORD=password
POSTGRES_DB=multitenant_db
```

---

## Troubleshooting Quick Fixes

### Port Already in Use
```powershell
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (replace with PID)
taskkill /PID <PID> /F
```

### Database Won't Connect
```bash
docker-compose down -v
docker-compose up --build
```

### Can't Access Frontend
1. Check if container is running: `docker-compose logs frontend`
2. Clear browser cache: Ctrl+Shift+Delete
3. Hard refresh: Ctrl+Shift+R

### API Returns 401
- Token expired: Login again
- Token missing: Add Authorization header
- Token invalid: Check JWT_SECRET matches

### Can't Login
- Check credentials: admin@techcorp.com / password123
- Database seeded: `docker-compose logs postgres`
- Backend running: `docker-compose logs backend`

---

## Feature Cheat Sheet

### Multi-Tenancy
- ✅ Each organization is isolated
- ✅ Users belong to one organization
- ✅ Can't access other org's data
- ✅ Create org on registration

### RBAC
- ✅ ADMIN: See all tasks, view logs
- ✅ MEMBER: See own tasks only
- ✅ ADMIN badge shown for admins
- ✅ Can't bypass with direct API calls

### Activity Logging
- ✅ Every create/update/delete logged
- ✅ Admin can view all logs
- ✅ Includes timestamps
- ✅ Tracks user actions

### Authentication
- ✅ JWT tokens valid for 7 days
- ✅ Auto-logout on token expiry
- ✅ Passwords hashed with bcrypt
- ✅ Tokens stored in localStorage

---

## Database Queries

### View All Users
```sql
SELECT * FROM "User";
```

### View All Tasks
```sql
SELECT * FROM "Task";
```

### View Activity Logs
```sql
SELECT * FROM "ActivityLog" ORDER BY timestamp DESC;
```

### View Organization Members
```sql
SELECT * FROM "User" WHERE "organizationId" = '<org_id>';
```

---

## Performance Tips

1. **Use Role-Based Data Loading**
   - Admin loads more data
   - Member loads less data

2. **Frontend Filtering**
   - Filter tasks by status client-side
   - Reduces API calls

3. **Database Indexing**
   - organizationId indexed
   - Faster tenant scoping

4. **Pagination Ready**
   - API supports limit parameter
   - Implement in future updates

---

## Security Checklist

- ✅ Passwords hashed (bcrypt)
- ✅ Tokens validated (JWT)
- ✅ Tenant isolation enforced
- ✅ RBAC configured
- ✅ Input validated
- ✅ CORS enabled
- ✅ Errors sanitized
- ✅ SQL injection prevented

---

## Deploy Checklist

Before production deployment:

- [ ] Change JWT_SECRET
- [ ] Use strong DB password
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Configure email notifications
- [ ] Set up automated backups
- [ ] Enable monitoring
- [ ] Configure CDN for frontend
- [ ] Set up CI/CD pipeline
- [ ] Test all endpoints

---

## Documentation Files

| File | Purpose |
|------|---------|
| README.md | Project overview |
| SETUP_GUIDE.md | Installation steps |
| API_DOCUMENTATION.md | API reference |
| Postman_Collection.json | API testing |
| PROJECT_COMPLETION.md | Completion details |
| VERIFICATION_CHECKLIST.md | Implementation checklist |
| This File | Quick reference |

---

## Support Resources

1. **API Testing:** Use Postman collection (Postman_Collection.json)
2. **API Reference:** See API_DOCUMENTATION.md
3. **Setup Help:** See SETUP_GUIDE.md
4. **Code Issues:** Check console logs and error responses
5. **Database Issues:** Check docker-compose logs postgres

---

## Key Features

```
✅ Multi-Tenant Architecture
   └─ Complete data isolation
   └─ Organization scoping
   └─ Cross-tenant prevention

✅ RBAC Implementation
   └─ ADMIN: Full access
   └─ MEMBER: Own tasks only
   └─ Route protection

✅ JWT Authentication
   └─ Secure tokens
   └─ Auto-expiry (7 days)
   └─ localStorage storage

✅ Activity Logging
   └─ All CRUD logged
   └─ Admin view access
   └─ Change tracking

✅ Full-Stack Implementation
   └─ Node.js backend
   └─ React frontend
   └─ PostgreSQL database
   └─ Docker containers

✅ Production Ready
   └─ Error handling
   └─ Input validation
   └─ Security measures
   └─ Documentation
```

---

## Next Steps

1. **Run the application:** `docker-compose up --build`
2. **Open in browser:** http://localhost:3000
3. **Login with:** admin@techcorp.com / password123
4. **Create tasks** and test features
5. **Review documentation** for more details
6. **Customize** for your needs

---

**🎉 Happy coding!**

For detailed information, refer to the complete documentation files.
