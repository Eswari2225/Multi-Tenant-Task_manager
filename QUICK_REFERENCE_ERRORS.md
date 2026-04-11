# 🛡️ Error Handling Quick Reference

## Quick Start

### Import Error Handling
```javascript
import { ErrorHandler, asyncHandler, AppError } from '../middlewares/errorHandler.js';
import { ValidationErrorHandler } from '../middlewares/validationErrorHandler.js';
import { RequestLogger } from '../middlewares/requestLogger.js';
```

---

## Common Error Patterns

### ❌ Pattern 1: Missing Required Field
```javascript
throw new AppError('Title is required', 400);

// Response:
{
  "success": false,
  "message": "Title is required",
  "statusCode": 400
}
```

### ❌ Pattern 2: Resource Not Found
```javascript
throw new AppError('User not found', 404);

// Response:
{
  "success": false,
  "message": "User not found",
  "statusCode": 404
}
```

### ❌ Pattern 3: Unauthorized Access
```javascript
throw new AppError('Access denied', 403);

// Response:
{
  "success": false,
  "message": "Access denied",
  "statusCode": 403
}
```

### ❌ Pattern 4: Duplicate Record
```javascript
// Prisma Error P2002 automatically converts to:
{
  "success": false,
  "message": "Unique constraint violation",
  "statusCode": 409
}
```

---

## HTTP Status Codes Cheat Sheet

| Code | Meaning | When to Use |
|------|---------|-------------|
| 200 | OK | Success - data returned |
| 201 | Created | Resource successfully created |
| 400 | Bad Request | Validation failed, invalid data |
| 401 | Unauthorized | Missing/invalid authentication |
| 403 | Forbidden | Authenticated but not allowed |
| 404 | Not Found | Resource doesn't exist |
| 409 | Conflict | Unique constraint, duplicate |
| 500 | Server Error | Unhandled exception |
| 503 | Unavailable | Database down, service error |

---

## Prisma Error Codes Quick Map

| Code | Status | Problem |
|------|--------|---------|
| P1001 | 503 | Database unreachable |
| P2002 | 409 | Duplicate value (email, etc) |
| P2003 | 400 | Foreign key invalid |
| P2025 | 404 | Record not found |

---

## Template: New Route Handler

```javascript
import { asyncHandler, AppError } from '../middlewares/errorHandler.js';

router.post('/tasks', [
  // Validation
  body('title').notEmpty().withMessage('Title required'),
  body('dueDate').custom(ValidationErrorHandler.validateDate()),
], ValidationErrorHandler.handle, asyncHandler(async (req, res) => {
  const { title, dueDate } = req.body;
  const userId = req.user.userId;
  
  // Business logic
  const task = await TaskService.create({
    title,
    dueDate,
    createdBy: userId
  });
  
  // Response
  res.status(201).json({
    success: true,
    message: 'Task created',
    data: task
  });
}));
```

---

## Template: Error Throwing

```javascript
// Simple error
throw new AppError('Not found', 404);

// With details
throw new AppError(
  'Invalid data',
  400,
  'Email format must be valid'
);

// Business logic error
if (user.role !== 'ADMIN') {
  throw new AppError('Admin access required', 403);
}
```

---

## Debugging Checklist

- [ ] Check `npm run dev` logs for errors
- [ ] Look for `❌ ERROR:` markers in console
- [ ] Verify `requestLogger` output for timing
- [ ] Check stack trace (development only)
- [ ] Verify error code and status
- [ ] Cross-reference with ERROR_HANDLING_GUIDE.md

---

## Common Issues & Fixes

### Issue: "jwt expired"
```
Status: 401
Fix: Refresh token or re-login
```

### Issue: "Cannot reach database"
```
Status: 503
Fix: Start Docker - docker-compose up -d
```

### Issue: "Unique constraint violation"
```
Status: 409
Fix: Check duplicate email/unique fields
```

### Issue: "Record not found"
```
Status: 404
Fix: Verify ID exists in database
```

### Issue: "Foreign key constraint failed"
```
Status: 400
Fix: Ensure related record exists
```

---

## Validation Cheat Sheet

```javascript
// Email
body('email').custom(ValidationErrorHandler.validateEmail())

// Password (8+ chars, uppercase, lowercase, number)
body('password').custom(ValidationErrorHandler.validatePassword())

// UUID
body('id').custom(ValidationErrorHandler.validateUUID())

// Date
body('dueDate').custom(ValidationErrorHandler.validateDate())

// Enum
body('status').custom(
  ValidationErrorHandler.validateEnum(['OPEN', 'CLOSED'])
)

// Custom
body('name').notEmpty().withMessage('Name is required')
```

---

## Log Reading Guide

### Request Log
```
📨 REQUEST:
method: POST
path: /api/tasks
user: abc123
organizationId: org456
```

### Error Log
```
❌ ERROR:
error.name: PrismaClientValidationError
error.code: P2006
error.message: Invalid dueDate format
```

### Response Log
```
✅ RESPONSE:
statusCode: 201
duration: 125ms
success: true
```

---

## Testing Errors

### Test 404 Error
```bash
curl http://localhost:5000/api/tasks/invalid-id
# Response: 404 Record not found
```

### Test Validation Error
```bash
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"description":"missing title"}'
# Response: 400 Validation failed
```

### Test Auth Error
```bash
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer invalid-token"
# Response: 401 Invalid token
```

---

## Best Practices

✅ **DO:**
- Throw AppError with status code
- Wrap async handlers with asyncHandler
- Use ValidationErrorHandler for validation
- Check RequestLogger output for debugging
- Sanitize sensitive data in logs

❌ **DON'T:**
- Use try-catch everywhere
- Return bare error messages
- Log passwords or tokens
- Expose stack traces to clients
- Ignore error middleware

---

## Files Reference

| File | Purpose |
|------|---------|
| `errorHandler.js` | Main error handling |
| `requestLogger.js` | Request/response logging |
| `validationErrorHandler.js` | Input validation |
| `ERROR_HANDLING_GUIDE.md` | Full documentation |
| `ERROR_HANDLING_SUMMARY.md` | Implementation summary |

---

**Quick Questions?** Check ERROR_HANDLING_GUIDE.md for detailed examples!

