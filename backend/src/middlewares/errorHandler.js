import { sendResponse } from '../utils/response.js';

/**
 * Centralized Error Handler Middleware
 * Catches and standardizes all errors in the application
 */

export class ErrorHandler {
  /**
   * Main error handling middleware
   * Should be placed LAST in middleware stack
   */
  static async handle(error, req, res, next) {
    // Log error with context
    ErrorHandler.logError(error, req);

    // Determine error type and status code
    const { statusCode, message, details } = ErrorHandler.categorizeError(error);

    // Send standardized error response
    res.status(statusCode).json({
      success: false,
      message,
      error: {
        type: error.constructor.name,
        code: error.code || 'UNKNOWN',
        details: process.env.NODE_ENV === 'development' ? details : undefined,
      },
      timestamp: new Date().toISOString(),
      path: req.path,
      method: req.method,
    });
  }

  /**
   * Categorize error and determine HTTP status code
   */
  static categorizeError(error) {
    // Database Errors (Prisma)
    if (error.code?.startsWith('P')) {
      return ErrorHandler.handlePrismaError(error);
    }

    // JWT Errors
    if (error.name === 'JsonWebTokenError') {
      return {
        statusCode: 401,
        message: 'Invalid token',
        details: error.message,
      };
    }

    if (error.name === 'TokenExpiredError') {
      return {
        statusCode: 401,
        message: 'Token expired',
        details: `Token expired at ${error.expiredAt}`,
      };
    }

    // Validation Errors
    if (error.name === 'ValidationError') {
      return {
        statusCode: 400,
        message: 'Validation failed',
        details: error.message,
      };
    }

    // Custom App Errors
    if (error.name === 'AppError') {
      return {
        statusCode: error.statusCode || 500,
        message: error.message,
        details: error.details,
      };
    }

    // Cast Errors (Invalid ID format)
    if (error.name === 'CastError') {
      return {
        statusCode: 400,
        message: 'Invalid ID format',
        details: `Field '${error.path}' has invalid value '${error.value}'`,
      };
    }

    // Duplicate Key Errors
    if (error.code === 11000) {
      const field = Object.keys(error.keyPattern)[0];
      return {
        statusCode: 409,
        message: `${field} already exists`,
        details: `The ${field} '${error.keyValue[field]}' is already in use`,
      };
    }

    // Request Timeout
    if (error.code === 'ETIMEDOUT' || error.code === 'ESOCKETTIMEDOUT') {
      return {
        statusCode: 504,
        message: 'Request timeout',
        details: 'The server took too long to respond',
      };
    }

    // Network Errors
    if (error.code === 'ECONNREFUSED') {
      return {
        statusCode: 503,
        message: 'Service unavailable',
        details: 'Cannot connect to backend service',
      };
    }

    // Database Connection Errors
    if (error.message?.includes('P1001')) {
      return {
        statusCode: 503,
        message: 'Database unavailable',
        details: 'Cannot connect to database server',
      };
    }

    // File Not Found
    if (error.code === 'ENOENT') {
      return {
        statusCode: 404,
        message: 'File not found',
        details: error.path,
      };
    }

    // Permission Denied
    if (error.code === 'EACCES') {
      return {
        statusCode: 403,
        message: 'Permission denied',
        details: 'You do not have permission to access this resource',
      };
    }

    // Default Error
    return {
      statusCode: 500,
      message: 'Internal server error',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    };
  }

  /**
   * Handle Prisma specific errors
   */
  static handlePrismaError(error) {
    const errorMap = {
      P1000: {
        statusCode: 401,
        message: 'Authentication failed against database',
        details: 'Invalid database credentials',
      },
      P1001: {
        statusCode: 503,
        message: 'Cannot reach database server',
        details: 'Database connection failed. Server may be down or unreachable.',
      },
      P1002: {
        statusCode: 503,
        message: 'Database timeout',
        details: 'Connection to database timed out',
      },
      P2000: {
        statusCode: 400,
        message: 'Column value too long',
        details: error.message,
      },
      P2002: {
        statusCode: 409,
        message: 'Unique constraint violation',
        details: `${error.meta?.target?.[0] || 'Field'} already exists`,
      },
      P2003: {
        statusCode: 400,
        message: 'Foreign key constraint failed',
        details: `Invalid reference to ${error.meta?.field_name || 'related record'}`,
      },
      P2004: {
        statusCode: 400,
        message: 'Required relation violation',
        details: error.message,
      },
      P2005: {
        statusCode: 400,
        message: 'Invalid field value',
        details: error.message,
      },
      P2006: {
        statusCode: 400,
        message: 'Invalid value provided',
        details: error.message,
      },
      P2007: {
        statusCode: 400,
        message: 'Data validation error',
        details: error.message,
      },
      P2025: {
        statusCode: 404,
        message: 'Record not found',
        details: `The requested ${error.meta?.modelName || 'record'} does not exist`,
      },
      P2027: {
        statusCode: 400,
        message: 'Multiple errors in query',
        details: error.message,
      },
    };

    return errorMap[error.code] || {
      statusCode: 500,
      message: 'Database error',
      details: error.message,
    };
  }

  /**
   * Log error with full context
   */
  static logError(error, req) {
    const errorLog = {
      timestamp: new Date().toISOString(),
      method: req.method,
      path: req.path,
      query: req.query,
      body: ErrorHandler.sanitizeBody(req.body),
      user: req.user?.userId || 'UNAUTHENTICATED',
      organizationId: req.organizationId || 'N/A',
      ip: req.ip,
      userAgent: req.get('user-agent'),
      error: {
        name: error.name,
        message: error.message,
        code: error.code,
        stack: error.stack,
      },
    };

    // Log to console in development
    if (process.env.NODE_ENV === 'development') {
      console.error('❌ ERROR:', JSON.stringify(errorLog, null, 2));
    } else {
      // In production, log to file or external service
      console.error('❌ ERROR:', errorLog);
    }

    // You can add external logging service here (e.g., Sentry, LogRocket)
    // Sentry.captureException(error, { extra: errorLog });
  }

  /**
   * Sanitize request body to hide sensitive data
   */
  static sanitizeBody(body) {
    if (!body) return body;

    const sanitized = { ...body };
    const sensitiveFields = ['password', 'token', 'secret', 'apiKey', 'creditCard'];

    for (const field of sensitiveFields) {
      if (field in sanitized) {
        sanitized[field] = '***REDACTED***';
      }
    }

    return sanitized;
  }

  /**
   * Wrap async route handlers to catch errors
   */
  static asyncHandler(fn) {
    return (req, res, next) => {
      Promise.resolve(fn(req, res, next)).catch(next);
    };
  }

  /**
   * Custom AppError class
   */
  static createError(message, statusCode = 500, details = null) {
    const error = new Error(message);
    error.name = 'AppError';
    error.statusCode = statusCode;
    error.details = details;
    return error;
  }
}

/**
 * Wrapper for async route handlers
 * Usage: router.get('/path', asyncHandler(async (req, res) => { ... }))
 */
export const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Custom AppError class for throwing application-specific errors
 */
export class AppError extends Error {
  constructor(message, statusCode = 500, details = null) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.details = details;
  }
}
