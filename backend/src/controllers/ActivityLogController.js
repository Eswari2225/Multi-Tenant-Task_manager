import { ActivityLogService } from '../services/ActivityLogService.js';
import { sendResponse } from '../utils/response.js';
import { handleError } from '../utils/errors.js';

export class ActivityLogController {
  static async getOrganizationLogs(req, res) {
    try {
      const organizationId = req.organizationId;
      const limit = req.query.limit || 50;

      const logs = await ActivityLogService.getOrganizationLogs(
        organizationId,
        parseInt(limit)
      );

      sendResponse(res, 200, 'Activity logs retrieved successfully', logs);
    } catch (error) {
      handleError(error, res);
    }
  }

  static async getTaskLogs(req, res) {
    try {
      const { taskId } = req.params;

      const logs = await ActivityLogService.getTaskLogs(taskId);

      sendResponse(res, 200, 'Task activity logs retrieved successfully', logs);
    } catch (error) {
      handleError(error, res);
    }
  }
}
