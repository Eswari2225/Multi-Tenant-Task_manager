# API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a JWT token in the `Authorization` header:
```
Authorization: Bearer <token>
```

---

## 📋 Authentication Endpoints

### Register (Create Organization + Admin User)

**Endpoint:** `POST /auth/register`

**Description:** Create a new organization and register the first user as ADMIN.

**Request Body:**
```json
{
  "email": "admin@company.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "organizationName": "My Company"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJjdWlk...",
    "user": {
      "id": "cuid123...",
      "email": "admin@company.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "organizationId": "cuid456..."
    }
  }
}
```

**Validation:**
- Email must be valid and unique
- Password must be at least 6 characters
- Organization name is required and must be unique

---

### Login

**Endpoint:** `POST /auth/login`

**Description:** Authenticate user and receive JWT token.

**Request Body:**
```json
{
  "email": "admin@company.com",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cuid123...",
      "email": "admin@company.com",
      "firstName": "John",
      "lastName": "Doe",
      "role": "ADMIN",
      "organizationId": "cuid456..."
    }
  }
}
```

**Errors:**
- `401 Unauthorized` - Invalid email or password

---

### Join Organization (Member Registration)

**Endpoint:** `POST /auth/join-organization`

**Description:** Create a new user and add to existing organization as MEMBER.

**Request Body:**
```json
{
  "email": "member@company.com",
  "password": "SecurePassword123",
  "organizationName": "My Company"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Successfully joined organization",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": "cuid789...",
      "email": "member@company.com",
      "role": "MEMBER",
      "organizationId": "cuid456..."
    }
  }
}
```

**Errors:**
- `400 Bad Request` - Email already exists or organization not found
- `404 Not Found` - Organization doesn't exist

---

### Get Current User Info

**Endpoint:** `GET /auth/me`

**Authentication:** Required

**Description:** Get current authenticated user information.

**Response (200):**
```json
{
  "success": true,
  "message": "User info retrieved",
  "data": {
    "userId": "cuid123...",
    "email": "admin@company.com",
    "organizationId": "cuid456...",
    "role": "ADMIN"
  }
}
```

**Errors:**
- `401 Unauthorized` - No token provided or invalid token

---

## 📝 Task Endpoints

### Create Task

**Endpoint:** `POST /tasks`

**Authentication:** Required

**Description:** Create a new task in user's organization.

**Request Body:**
```json
{
  "title": "Build API Endpoints",
  "description": "Create REST API for task management",
  "status": "TODO",
  "priority": "HIGH",
  "dueDate": "2024-12-31"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Task created successfully",
  "data": {
    "id": "cuid_task_1...",
    "title": "Build API Endpoints",
    "description": "Create REST API for task management",
    "status": "TODO",
    "priority": "HIGH",
    "createdBy": "cuid123...",
    "organizationId": "cuid456...",
    "dueDate": "2024-12-31",
    "createdAt": "2024-04-10T10:30:00Z",
    "updatedAt": "2024-04-10T10:30:00Z"
  }
}
```

**Validation:**
- Title is required (1-255 characters)
- Description optional (max 2000 characters)
- Status must be: TODO, IN_PROGRESS, COMPLETED, CANCELLED
- Priority must be: LOW, MEDIUM, HIGH, URGENT
- Due date must be ISO 8601 format

**Errors:**
- `400 Bad Request` - Validation failed
- `401 Unauthorized` - Not authenticated

---

### Get All Tasks

**Endpoint:** `GET /tasks`

**Authentication:** Required

**Description:** Get all tasks for the user's organization.

**Access Control:**
- **ADMIN:** See all organization tasks
- **MEMBER:** See only own created tasks

**Response (200):**
```json
{
  "success": true,
  "message": "Tasks retrieved successfully",
  "data": [
    {
      "id": "cuid_task_1...",
      "title": "Build API Endpoints",
      "description": "Create REST API for task management",
      "status": "IN_PROGRESS",
      "priority": "HIGH",
      "createdBy": "cuid123...",
      "organizationId": "cuid456...",
      "dueDate": "2024-12-31",
      "createdAt": "2024-04-10T10:30:00Z",
      "updatedAt": "2024-04-10T10:30:00Z"
    },
    {
      "id": "cuid_task_2...",
      "title": "Design UI",
      "description": "Create React components",
      "status": "TODO",
      "priority": "MEDIUM",
      "createdBy": "cuid789...",
      "organizationId": "cuid456...",
      "dueDate": "2024-12-25",
      "createdAt": "2024-04-09T15:00:00Z",
      "updatedAt": "2024-04-09T15:00:00Z"
    }
  ]
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated

---

### Get Single Task

**Endpoint:** `GET /tasks/:taskId`

**Authentication:** Required

**Description:** Get details of a specific task.

**URL Parameters:**
- `taskId` (required) - Task ID

**Response (200):**
```json
{
  "success": true,
  "message": "Task retrieved successfully",
  "data": {
    "id": "cuid_task_1...",
    "title": "Build API Endpoints",
    "description": "Create REST API for task management",
    "status": "IN_PROGRESS",
    "priority": "HIGH",
    "createdBy": "cuid123...",
    "organizationId": "cuid456...",
    "dueDate": "2024-12-31",
    "createdAt": "2024-04-10T10:30:00Z",
    "updatedAt": "2024-04-10T10:30:00Z"
  }
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - Task doesn't belong to your organization
- `404 Not Found` - Task not found

---

### Update Task

**Endpoint:** `PUT /tasks/:taskId`

**Authentication:** Required

**Description:** Update a task.

**Access Control:**
- **ADMIN:** Can update any task
- **MEMBER:** Can only update own tasks

**URL Parameters:**
- `taskId` (required) - Task ID

**Request Body (all fields optional):**
```json
{
  "title": "Updated Title",
  "description": "Updated description",
  "status": "COMPLETED",
  "priority": "MEDIUM",
  "dueDate": "2024-12-25"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Task updated successfully",
  "data": {
    "id": "cuid_task_1...",
    "title": "Updated Title",
    "description": "Updated description",
    "status": "COMPLETED",
    "priority": "MEDIUM",
    "createdBy": "cuid123...",
    "organizationId": "cuid456...",
    "dueDate": "2024-12-25",
    "createdAt": "2024-04-10T10:30:00Z",
    "updatedAt": "2024-04-10T11:45:00Z"
  }
}
```

**Errors:**
- `400 Bad Request` - Validation failed
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - Access denied or task not owned by user
- `404 Not Found` - Task not found

---

### Delete Task

**Endpoint:** `DELETE /tasks/:taskId`

**Authentication:** Required

**Description:** Delete a task.

**Access Control:**
- **ADMIN:** Can delete any task
- **MEMBER:** Can only delete own tasks

**URL Parameters:**
- `taskId` (required) - Task ID

**Response (200):**
```json
{
  "success": true,
  "message": "Task deleted successfully"
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - Access denied or task not owned by user
- `404 Not Found` - Task not found

---

## 📊 Activity Log Endpoints

### Get Organization Activity Logs

**Endpoint:** `GET /activity-logs`

**Authentication:** Required

**Authorization:** ADMIN only

**Description:** Get all activity logs for the organization.

**Query Parameters:**
- `limit` (optional, default: 50) - Number of logs to retrieve

**Response (200):**
```json
{
  "success": true,
  "message": "Activity logs retrieved successfully",
  "data": [
    {
      "id": "cuid_log_1...",
      "action": "CREATE",
      "userId": "cuid123...",
      "taskId": "cuid_task_1...",
      "organizationId": "cuid456...",
      "changes": {
        "title": "Build API",
        "status": "TODO"
      },
      "timestamp": "2024-04-10T10:30:00Z",
      "user": {
        "email": "admin@company.com",
        "firstName": "John"
      },
      "task": {
        "id": "cuid_task_1...",
        "title": "Build API"
      }
    },
    {
      "id": "cuid_log_2...",
      "action": "UPDATE",
      "userId": "cuid123...",
      "taskId": "cuid_task_1...",
      "organizationId": "cuid456...",
      "changes": {
        "status": "IN_PROGRESS"
      },
      "timestamp": "2024-04-10T11:45:00Z",
      "user": {
        "email": "admin@company.com",
        "firstName": "John"
      },
      "task": {
        "id": "cuid_task_1...",
        "title": "Build API"
      }
    }
  ]
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - User is not an admin

---

### Get Task Activity Logs

**Endpoint:** `GET /activity-logs/task/:taskId`

**Authentication:** Required

**Authorization:** ADMIN only

**Description:** Get activity logs for a specific task.

**URL Parameters:**
- `taskId` (required) - Task ID

**Response (200):**
```json
{
  "success": true,
  "message": "Task activity logs retrieved successfully",
  "data": [
    {
      "id": "cuid_log_1...",
      "action": "CREATE",
      "userId": "cuid123...",
      "taskId": "cuid_task_1...",
      "organizationId": "cuid456...",
      "changes": {
        "title": "Build API",
        "status": "TODO"
      },
      "timestamp": "2024-04-10T10:30:00Z"
    },
    {
      "id": "cuid_log_2...",
      "action": "UPDATE",
      "userId": "cuid123...",
      "taskId": "cuid_task_1...",
      "organizationId": "cuid456...",
      "changes": {
        "status": "COMPLETED"
      },
      "timestamp": "2024-04-10T11:45:00Z"
    }
  ]
}
```

**Errors:**
- `401 Unauthorized` - Not authenticated
- `403 Forbidden` - User is not an admin

---

## 🔄 Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 201 | Created - Resource created successfully |
| 400 | Bad Request - Validation error |
| 401 | Unauthorized - Not authenticated or invalid token |
| 403 | Forbidden - Insufficient permissions or cross-tenant access |
| 404 | Not Found - Resource not found |
| 500 | Internal Server Error - Server error |

---

## 🔐 Security Features

1. **Tenant Isolation:** All endpoints verify user belongs to organization
2. **RBAC:** Role-based route protection and authorization
3. **Input Validation:** All inputs validated server-side
4. **Password Security:** Passwords hashed with bcrypt
5. **JWT Tokens:** Secure token-based authentication
6. **CORS:** Configured for specific origin

---

## 📋 Example Workflows

### Workflow 1: Create Organization and First Task

1. Register as admin:
```bash
POST /auth/register
{
  "email": "admin@company.com",
  "password": "SecurePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "organizationName": "My Company"
}
```

2. Use returned token for subsequent requests

3. Create task:
```bash
POST /tasks
Headers: Authorization: Bearer <token>
{
  "title": "Build API",
  "status": "TODO",
  "priority": "HIGH"
}
```

### Workflow 2: Multi-User Collaboration

1. Admin registers organization

2. Member joins organization:
```bash
POST /auth/join-organization
{
  "email": "member@company.com",
  "password": "SecurePassword123",
  "organizationName": "My Company"
}
```

3. Admin views all tasks: `GET /tasks`

4. Member views own tasks: `GET /tasks`

5. Admin views activity logs: `GET /activity-logs`

---

## 🆘 Common Errors

### 401 Unauthorized - Invalid Token
```json
{
  "success": false,
  "message": "Invalid or expired token"
}
```
**Solution:** Login again to get a new token

### 403 Forbidden - Cross-Tenant Access
```json
{
  "success": false,
  "message": "Access denied: You do not have access to this organization"
}
```
**Solution:** Ensure you're accessing resources from your organization

### 400 Bad Request - Validation Failed
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    {
      "msg": "Invalid email address",
      "param": "email"
    }
  ]
}
```
**Solution:** Check request data against validation rules

---

## 💾 Data Types

### Task Status
- `TODO` - Not started
- `IN_PROGRESS` - Currently being worked on
- `COMPLETED` - Finished
- `CANCELLED` - Cancelled

### Priority
- `LOW` - Low priority
- `MEDIUM` - Medium priority
- `HIGH` - High priority
- `URGENT` - Urgent/Critical

### User Role
- `ADMIN` - Full access to organization
- `MEMBER` - Limited access (own tasks only)

### Activity Action
- `CREATE` - Task created
- `UPDATE` - Task updated
- `DELETE` - Task deleted
- `LOGIN` - User logged in

---

## 📞 Support

For API issues, check:
1. Token validity and expiry
2. Organization membership
3. Request body format
4. URL parameters
5. HTTP headers
