import { Router } from 'express';
import { AuthController } from '../controllers/AuthController.js';
import {
  validateRegister,
  validateLogin,
  validateJoinOrganization,
} from '../middlewares/validation.js';
import { authMiddleware } from '../middlewares/auth.js';

const router = Router();

// Public routes
router.post('/register', validateRegister, AuthController.register);
router.post('/login', validateLogin, AuthController.login);
router.post('/join-organization', validateJoinOrganization, AuthController.joinOrganization);

// Protected routes
router.get('/me', authMiddleware, AuthController.me);

export default router;
