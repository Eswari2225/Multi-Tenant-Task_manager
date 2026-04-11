# Error Handling Guide

## Overview

This application includes a comprehensive error handling system that:
- ✅ Catches all types of errors (Database, Auth, Validation, Network)
- ✅ Logs errors with full context for debugging
- ✅ Returns standardized error responses to clients
- ✅ Sanitizes sensitive data in logs
- ✅ Provides detailed error messages in development mode

---

## Error Handler Components

### 1. **ErrorHandler Middleware** (`src/middlewares/errorHandler.js`)

Main error handling middleware that processes all errors.

**Usage:**
```javascript
import { ErrorHandler, asyncHandler, AppError } from '../middlewares/errorHandler.js';

// In route handlers
router.post('/create', asyncHandler(async (req, res) => {
  if (!req.body.title) {
    throw new AppError('Title is required', 400);
  }
  // ... rest of logic
}));

// Global error handler (in index.js)
app.use(ErrorHandler.handle);
```

**Features:**
- Categorizes errors (Database, JWT, Validation, etc.)
- Maps Prisma error codes to HTTP status codes
- Logs errors with full context
- Sanitizes sensitive data
- Returns consistent error responses

### 2. **ValidationErrorHandler** (`src/middlewares/validationErrorHandler.js`)

Handles validation errors from `express-validator`.

**Usage:**
```javascript
import { body, validationResult } from 'express-validator';
import { ValidationErrorHandler } from '../middlewares/validationErrorHandler.js';

router.post('/register', [
  body('email').isEmail().withMessage('Invalid email format'),
  body('password').isLength({ min: 8 }).withMessage('Password too short'),
], ValidationErrorHandler.handle, async (req, res) => {
  // Valid data
});
```

### 3. **RequestLogger Middleware** (`src/middlewares/requestLogger.js`)

Logs all incoming requests and responses.

**Usage:**
```javascript
import { RequestLogger } from '../middlewares/requestLogger.js';

app.use(RequestLogger.log);
```

**Logs:**
- Request method, path, headers
- Response status code and duration
- User ID and organization ID
- Sanitized sensitive data

---

## Error Response Format

All error responses follow this standard format:

```json
{
  "success": false,
  "message": "Error description",
  "error": {
    "type": "ErrorClassName",
    "code": "ERROR_CODE",
    "details": "Detailed error message (development only)"
  },
  "timestamp": "2026-04-11T10:30:00.000Z",
  "path": "/api/tasks",
  "method": "POST"
}
```

---

## Error Types & Status Codes

### Database Errors (Prisma)

| Code | Status | Message | Cause |
|------|--------|---------|-------|
| P1000 | 401 | Authentication failed | Invalid database credentials |
| P1001 | 503 | Cannot reach database | Database server down |
| P2002 | 409 | Unique constraint | Duplicate value (email, etc) |
| P2003 | 400 | Foreign key constraint | Invalid reference ID |
| P2025 | 404 | Record not found | Resource doesn't exist |

### Authentication Errors

| Type | Status | Message | Cause |
|------|--------|---------|-------|
| JWT malformed | 401 | Invalid token | Token corrupted |
| JWT expired | 401 | Token expired | Session expired |
| No token | 401 | Unauthorized | Missing auth header |

### Validation Errors

| Status | Message | Example |
|--------|---------|---------|
| 400 | Validation failed | Invalid email format |
| 400 | Field is required | Missing title field |
| 400 | Invalid UUID format | Wrong ID format |

### HTTP Status Codes

- `400 Bad Request` - Validation error
- `401 Unauthorized` - Auth failed
- `403 Forbidden` - Access denied
- `404 Not Found` - Resource missing
- `409 Conflict` - Unique constraint
- `500 Internal Server Error` - Unhandled exception
- `503 Service Unavailable` - Database down

---

## Throwing Errors

### Using AppError Class

```javascript
import { AppError } from '../middlewares/errorHandler.js';

// Simple error
throw new AppError('User not found', 404);

// With details
throw new AppError(
  'Task creation failed',
  400,
  'Organization ID is invalid'
);
```

### Using asyncHandler Wrapper

```javascript
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

router.post('/tasks', asyncHandler(async (req, res) => {
  const { title } = req.body;
  
  if (!title) {
    throw new AppError('Title is required', 400);
  }

  const task = await TaskService.createTask(title);
  res.json({ success: true, data: task });
}));
```

---

## Logging

### Request Logging

Every request is logged with:
- Timestamp
- Method & path
- Query parameters
- Request headers (sanitized)
- User ID & Organization ID
- Client IP address

### Error Logging

Errors are logged with:
- Full error stack trace
- Request context (method, path, body)
- User information
- Database query details (in development)
- Timestamp

### Sanitized Fields

These fields are automatically redacted in logs:
- `password`
- `token`
- `secret`
- `apiKey`
- `creditCard`
- `authorization` header
- `cookie` header

---

## Error Scenarios & Handling

### Scenario 1: Database Connection Failed

```
ERROR: P1001 - Can't reach database

Response: 503 Service Unavailable
Message: "Cannot reach database server"
Details: "Database connection failed. Server may be down."
```

### Scenario 2: Duplicate Email Registration

```
ERROR: P2002 - Unique constraint failed

Response: 409 Conflict
Message: "Unique constraint violation"
Details: "email already exists"
```

### Scenario 3: Invalid JWT Token

```
ERROR: JsonWebTokenError

Response: 401 Unauthorized
Message: "Invalid token"
Details: "jwt malformed"
```

### Scenario 4: Missing Required Field

```
ERROR: Validation Error

Response: 400 Bad Request
Message: "Validation failed"
Errors: [
  {
    "field": "title",
    "message": "Title is required",
    "location": "body"
  }
]
```

### Scenario 5: Insufficient Permissions

```
ERROR: AppError

Response: 403 Forbidden
Message: "Access Denied"
Details: "User role insufficient"
```

---

## Development vs Production

### Development Mode

- Full error stack traces included
- Detailed error messages
- Request/response logging
- Database query logging

### Production Mode

- No stack traces exposed
- Generic error messages for security
- Error logging to external service
- Performance monitoring

---

## Best Practices

### ✅ DO:

1. **Wrap async handlers**
```javascript
router.post('/tasks', asyncHandler(async (req, res) => {
  // Errors automatically caught
}));
```

2. **Throw descriptive errors**
```javascript
throw new AppError('User not found', 404);
```

3. **Validate input early**
```javascript
if (!email) {
  throw new AppError('Email is required', 400);
}
```

4. **Log important events**
```javascript
console.log(`User ${userId} created task ${taskId}`);
```

### ❌ DON'T:

1. **Don't use try-catch for everything**
```javascript
// Bad
try {
  const task = await TaskService.create(data);
  res.json(task);
} catch (error) {
  res.status(500).json({ error: error.message });
}

// Good - use asyncHandler
```

2. **Don't expose internal errors to client**
```javascript
// Bad
res.json({ error: error.stack });

// Good - use AppError
throw new AppError('Task creation failed', 400);
```

3. **Don't log sensitive data**
```javascript
// Bad
console.log(req.body); // Contains passwords

// Good
console.log(RequestLogger.sanitizeBody(req.body));
```

---

## Monitoring & Debugging

### View Logs in Development

```bash
npm run dev
# Logs will appear in console
```

### View Docker Logs

```bash
docker-compose logs -f multitenant_backend
```

### Health Check Endpoint

```bash
curl http://localhost:5000/health
# Response: { "status": "OK", "timestamp": "..." }
```

---

## Future Enhancements

- [ ] External logging service (Sentry, LogRocket)
- [ ] Error tracking dashboard
- [ ] Automatic error recovery
- [ ] Rate limiting for error responses
- [ ] Error analytics & reporting

---

## Support

For errors not covered here, check:
1. Application logs (`npm run dev`)
2. Docker logs (`docker-compose logs`)
3. Database logs (`docker-compose logs multitenant_postgres`)
4. Browser console (Frontend errors)

