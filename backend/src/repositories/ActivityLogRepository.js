import { prisma } from '../config/prisma.js';

export class ActivityLogRepository {
  static async create(data) {
    return prisma.activityLog.create({
      data,
      include: {
        user: true,
        organization: true,
        task: true,
      },
    });
  }

  static async findByOrganization(organizationId, limit = 50) {
    return prisma.activityLog.findMany({
      where: { organizationId },
      include: {
        user: true,
        organization: true,
        task: true,
      },
      orderBy: { timestamp: 'desc' },
      take: limit,
    });
  }

  static async findByTask(taskId) {
    return prisma.activityLog.findMany({
      where: { taskId },
      include: {
        user: true,
        organization: true,
        task: true,
      },
      orderBy: { timestamp: 'desc' },
    });
  }

  static async findByUser(userId, organizationId) {
    return prisma.activityLog.findMany({
      where: { userId, organizationId },
      include: {
        user: true,
        organization: true,
        task: true,
      },
      orderBy: { timestamp: 'desc' },
    });
  }
}
