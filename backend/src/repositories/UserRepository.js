import { prisma } from '../config/prisma.js';

export class UserRepository {
  static async findById(id) {
    return prisma.user.findUnique({
      where: { id },
      include: { organization: true },
    });
  }

  static async findByEmail(email) {
    return prisma.user.findUnique({
      where: { email },
      include: { organization: true },
    });
  }

  static async findByOrganization(organizationId) {
    return prisma.user.findMany({
      where: { organizationId },
      include: { organization: true },
    });
  }

  static async create(data) {
    return prisma.user.create({
      data,
      include: { organization: true },
    });
  }

  static async update(id, data) {
    return prisma.user.update({
      where: { id },
      data,
      include: { organization: true },
    });
  }

  static async delete(id) {
    return prisma.user.delete({
      where: { id },
    });
  }

  static async findByEmailAndOrganization(email, organizationId) {
    return prisma.user.findFirst({
      where: { email, organizationId },
      include: { organization: true },
    });
  }
}
