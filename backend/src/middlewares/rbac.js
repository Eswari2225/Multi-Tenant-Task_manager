import { AppError } from '../utils/errors.js';

/**
 * RBAC Middleware - Check specific roles
 * Usage: rbacMiddleware('ADMIN') or rbacMiddleware(['ADMIN', 'MEMBER'])
 */
export const rbacMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      const roles = Array.isArray(allowedRoles)
        ? allowedRoles
        : [allowedRoles];

      if (!roles.includes(req.user.role)) {
        throw new AppError(
          'Access denied: Insufficient permissions',
          403
        );
      }

      next();
    } catch (error) {
      res.status(error.statusCode || 403).json({
        success: false,
        message: error.message || 'Access denied',
      });
    }
  };
};

/**
 * Combined middleware for tenant + RBAC
 */
export const rbacTenantMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        throw new AppError('User not authenticated', 401);
      }

      // Tenant isolation check
      const orgIdFromRoute = req.params.organizationId || req.body.organizationId;
      if (orgIdFromRoute && orgIdFromRoute !== req.user.organizationId) {
        throw new AppError(
          'Access denied: You do not have access to this organization',
          403
        );
      }

      // RBAC check
      const roles = Array.isArray(allowedRoles)
        ? allowedRoles
        : [allowedRoles];

      if (!roles.includes(req.user.role)) {
        throw new AppError(
          'Access denied: Insufficient permissions',
          403
        );
      }

      req.organizationId = req.user.organizationId;
      next();
    } catch (error) {
      res.status(error.statusCode || 403).json({
        success: false,
        message: error.message || 'Access denied',
      });
    }
  };
};

export default rbacMiddleware;
