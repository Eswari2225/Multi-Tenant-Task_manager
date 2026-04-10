import { ActivityLogRepository } from '../repositories/ActivityLogRepository.js';
import { AppError } from '../utils/errors.js';

export class ActivityLogService {
  static async getOrganizationLogs(organizationId, limit = 50) {
    const logs = await ActivityLogRepository.findByOrganization(organizationId, limit);
    return logs;
  }

  static async getTaskLogs(taskId) {
    const logs = await ActivityLogRepository.findByTask(taskId);
    return logs;
  }

  static async getUserLogs(userId, organizationId) {
    const logs = await ActivityLogRepository.findByUser(userId, organizationId);
    return logs;
  }
}
