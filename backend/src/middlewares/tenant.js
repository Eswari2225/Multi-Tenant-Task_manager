import { AppError } from '../utils/errors.js';

/**
 * Tenant Isolation Middleware
 * Ensures users can only access their organization's data
 */
export const tenantMiddleware = (req, res, next) => {
  try {
    if (!req.user) {
      throw new AppError('User not authenticated', 401);
    }

    // Validate organization ID in request matches user's organization
    const orgIdFromRoute = req.params.organizationId || req.body.organizationId;
    const orgIdFromUser = req.user.organizationId;

    if (orgIdFromRoute && orgIdFromRoute !== orgIdFromUser) {
      throw new AppError(
        'Access denied: You do not have access to this organization',
        403
      );
    }

    // Attach organization ID to request for easy access
    req.organizationId = orgIdFromUser;
    next();
  } catch (error) {
    res.status(error.statusCode || 403).json({
      success: false,
      message: error.message || 'Access denied',
    });
  }
};

export default tenantMiddleware;
