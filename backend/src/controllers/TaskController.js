import { validationResult } from 'express-validator';
import { TaskService } from '../services/TaskService.js';
import { sendResponse } from '../utils/response.js';
import { handleError } from '../utils/errors.js';

export class TaskController {
  static async createTask(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { title, description, status, priority, dueDate } = req.body;
      const userId = req.user.userId;
      const organizationId = req.organizationId;

      console.log(`Creating task for user: ${userId}, org: ${organizationId}`);

      // Convert date string to ISO-8601 DateTime if provided
      let formattedDueDate = dueDate;
      if (dueDate && typeof dueDate === 'string' && !dueDate.includes('T')) {
        // If it's just a date (YYYY-MM-DD), convert to DateTime at midnight UTC
        formattedDueDate = new Date(dueDate).toISOString();
      }

      const task = await TaskService.createTask(
        { title, description, status, priority, dueDate: formattedDueDate },
        userId,
        organizationId
      );

      sendResponse(res, 201, 'Task created successfully', task);
    } catch (error) {
      console.error('Error in createTask:', error);
      handleError(error, res);
    }
  }

  static async getTasks(req, res) {
    try {
      const organizationId = req.organizationId;
      const userId = req.user.userId;
      const role = req.user.role;

      const tasks = await TaskService.getTasks(organizationId, userId, role);

      sendResponse(res, 200, 'Tasks retrieved successfully', tasks);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async getTaskById(req, res) {
    try {
      const { taskId } = req.params;
      const organizationId = req.organizationId;

      const task = await TaskService.getTaskById(taskId, organizationId);

      sendResponse(res, 200, 'Task retrieved successfully', task);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async updateTask(req, res) {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({
          success: false,
          message: 'Validation failed',
          errors: errors.array(),
        });
      }

      const { taskId } = req.params;
      const organizationId = req.organizationId;
      const userId = req.user.userId;
      const role = req.user.role;
      let updateData = req.body;

      // Convert dueDate if present
      if (updateData.dueDate && typeof updateData.dueDate === 'string' && !updateData.dueDate.includes('T')) {
        updateData = {
          ...updateData,
          dueDate: new Date(updateData.dueDate).toISOString(),
        };
      }

      const task = await TaskService.updateTask(
        taskId,
        organizationId,
        userId,
        role,
        updateData
      );

      sendResponse(res, 200, 'Task updated successfully', task);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async deleteTask(req, res) {
    try {
      const { taskId } = req.params;
      const organizationId = req.organizationId;
      const userId = req.user.userId;
      const role = req.user.role;

      await TaskService.deleteTask(taskId, organizationId, userId, role);

      sendResponse(res, 200, 'Task deleted successfully');
    } catch (error) {
      handleError(error, res);
    }
  }
}
