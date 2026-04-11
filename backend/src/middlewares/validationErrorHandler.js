/**
 * Validation Error Handler Middleware
 * Catches and standardizes validation errors from express-validator
 */

export class ValidationErrorHandler {
  /**
   * Handle validation errors from express-validator
   */
  static handle(req, res, next) {
    const errors = require('express-validator').validationResult(req);

    if (!errors.isEmpty()) {
      const formattedErrors = errors.array().map((error) => ({
        field: error.param,
        message: error.msg,
        value: error.value,
        location: error.location,
      }));

      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: formattedErrors,
        timestamp: new Date().toISOString(),
      });
    }

    next();
  }

  /**
   * Validate email format
   */
  static validateEmail() {
    return (value) => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        throw new Error('Invalid email format');
      }
      return true;
    };
  }

  /**
   * Validate password strength
   */
  static validatePassword() {
    return (value) => {
      if (value.length < 8) {
        throw new Error('Password must be at least 8 characters');
      }
      if (!/[A-Z]/.test(value)) {
        throw new Error('Password must contain at least one uppercase letter');
      }
      if (!/[a-z]/.test(value)) {
        throw new Error('Password must contain at least one lowercase letter');
      }
      if (!/[0-9]/.test(value)) {
        throw new Error('Password must contain at least one number');
      }
      return true;
    };
  }

  /**
   * Validate UUID format
   */
  static validateUUID() {
    return (value) => {
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(value)) {
        throw new Error('Invalid UUID format');
      }
      return true;
    };
  }

  /**
   * Validate date format (ISO-8601)
   */
  static validateDate() {
    return (value) => {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        throw new Error('Invalid date format. Use ISO-8601 (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ssZ)');
      }
      return true;
    };
  }

  /**
   * Validate enum values
   */
  static validateEnum(allowedValues) {
    return (value) => {
      if (!allowedValues.includes(value)) {
        throw new Error(`Must be one of: ${allowedValues.join(', ')}`);
      }
      return true;
    };
  }
}
