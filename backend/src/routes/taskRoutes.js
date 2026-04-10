import { Router } from 'express';
import { TaskController } from '../controllers/TaskController.js';
import { authMiddleware } from '../middlewares/auth.js';
import { tenantMiddleware } from '../middlewares/tenant.js';
import {
  validateCreateTask,
  validateUpdateTask,
  validateTaskId,
} from '../middlewares/validation.js';

const router = Router();

// All routes require authentication and tenant isolation
router.use(authMiddleware);
router.use(tenantMiddleware);

// Task CRUD operations
router.post('/', validateCreateTask, TaskController.createTask);
router.get('/', TaskController.getTasks);
router.get('/:taskId', validateTaskId, TaskController.getTaskById);
router.put('/:taskId', validateTaskId, validateUpdateTask, TaskController.updateTask);
router.delete('/:taskId', validateTaskId, TaskController.deleteTask);

export default router;
