import { validationResult } from 'express-validator';
import { AuthService } from '../services/AuthService.js';
import { sendResponse } from '../utils/response.js';
import { AppError, handleError } from '../utils/errors.js';

export class AuthController {
  static async register(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { email, password, firstName, lastName, organizationName } = req.body;

      const result = await AuthService.register(
        email,
        password,
        firstName,
        lastName,
        organizationName
      );

      sendResponse(res, 201, 'User registered successfully', result);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async login(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { email, password } = req.body;

      const result = await AuthService.login(email, password);

      sendResponse(res, 200, 'Login successful', result);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async joinOrganization(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { email, password, organizationName } = req.body;

      const result = await AuthService.joinOrganization(
        email,
        password,
        organizationName
      );

      sendResponse(res, 201, 'Successfully joined organization', result);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async me(req, res) {
    try {
      sendResponse(res, 200, 'User info retrieved', {
        userId: req.user.userId,
        email: req.user.email,
        organizationId: req.user.organizationId,
        role: req.user.role,
      });
    } catch (error) {
      handleError(error, res);
    }
  }
}
