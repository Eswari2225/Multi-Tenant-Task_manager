import { TaskRepository } from '../repositories/TaskRepository.js';
import { ActivityLogRepository } from '../repositories/ActivityLogRepository.js';
import { AppError } from '../utils/errors.js';

export class TaskService {
  static async createTask(taskData, userId, organizationId) {
    const task = await TaskRepository.create({
      ...taskData,
      createdBy: userId,
      organizationId,
    });

    // Log activity
    await ActivityLogRepository.create({
      action: 'CREATE',
      userId,
      taskId: task.id,
      organizationId,
      changes: {
        title: task.title,
        description: task.description,
        status: task.status,
      },
    });

    return task;
  }

  static async getTasks(organizationId, userId, role) {
    let tasks;

    if (role === 'ADMIN') {
      // Admin sees all tasks in organization
      tasks = await TaskRepository.findByOrganization(organizationId);
    } else {
      // Member sees only their tasks
      tasks = await TaskRepository.findByCreator(userId, organizationId);
    }

    return tasks;
  }

  static async getTaskById(taskId, organizationId) {
    const task = await TaskRepository.findById(taskId);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.organizationId !== organizationId) {
      throw new AppError(
        'Access denied: Task does not belong to your organization',
        403
      );
    }

    return task;
  }

  static async updateTask(taskId, organizationId, userId, role, updateData) {
    const task = await TaskRepository.findById(taskId);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.organizationId !== organizationId) {
      throw new AppError(
        'Access denied: Task does not belong to your organization',
        403
      );
    }

    // RBAC: Only admin or creator can update
    if (role !== 'ADMIN' && task.createdBy !== userId) {
      throw new AppError('Access denied: You can only update your own tasks', 403);
    }

    const updatedTask = await TaskRepository.update(taskId, updateData);

    // Log activity
    await ActivityLogRepository.create({
      action: 'UPDATE',
      userId,
      taskId,
      organizationId,
      changes: updateData,
    });

    return updatedTask;
  }

  static async deleteTask(taskId, organizationId, userId, role) {
    const task = await TaskRepository.findById(taskId);

    if (!task) {
      throw new AppError('Task not found', 404);
    }

    if (task.organizationId !== organizationId) {
      throw new AppError(
        'Access denied: Task does not belong to your organization',
        403
      );
    }

    // RBAC: Only admin or creator can delete
    if (role !== 'ADMIN' && task.createdBy !== userId) {
      throw new AppError('Access denied: You can only delete your own tasks', 403);
    }

    await TaskRepository.delete(taskId);

    // Log activity
    await ActivityLogRepository.create({
      action: 'DELETE',
      userId,
      taskId,
      organizationId,
      changes: {
        deletedTask: task.title,
      },
    });

    return task;
  }
}
