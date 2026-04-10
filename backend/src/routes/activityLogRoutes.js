import { Router } from 'express';
import { ActivityLogController } from '../controllers/ActivityLogController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { tenantMiddleware } from '../middlewares/tenant.js';
import { rbacMiddleware } from '../middlewares/rbac.js';
import { validateTaskId } from '../middlewares/validation.js';

const router = Router();

// All routes require authentication and tenant isolation
router.use(authMiddleware);
router.use(tenantMiddleware);

// Only admins can view logs
router.use(rbacMiddleware('ADMIN'));

// Activity log endpoints
router.get('/', ActivityLogController.getOrganizationLogs);
router.get('/task/:taskId', validateTaskId, ActivityLogController.getTaskLogs);

export default router;
