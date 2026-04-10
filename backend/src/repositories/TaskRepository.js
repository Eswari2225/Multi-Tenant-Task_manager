import { prisma } from '../config/prisma.js';

export class TaskRepository {
  static async findById(id) {
    return prisma.task.findUnique({
      where: { id },
      include: {
        creator: true,
        organization: true,
      },
    });
  }

  static async findByOrganization(organizationId, filters = {}) {
    const where = { organizationId };

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.priority) {
      where.priority = filters.priority;
    }

    if (filters.createdBy) {
      where.createdBy = filters.createdBy;
    }

    return prisma.task.findMany({
      where,
      include: {
        creator: true,
        organization: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  static async create(data) {
    return prisma.task.create({
      data,
      include: {
        creator: true,
        organization: true,
      },
    });
  }

  static async update(id, data) {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        creator: true,
        organization: true,
      },
    });
  }

  static async delete(id) {
    return prisma.task.delete({
      where: { id },
    });
  }

  static async findByCreator(createdBy, organizationId) {
    return prisma.task.findMany({
      where: { createdBy, organizationId },
      include: {
        creator: true,
        organization: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
