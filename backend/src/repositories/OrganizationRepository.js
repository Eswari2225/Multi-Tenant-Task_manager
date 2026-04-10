import { prisma } from '../config/prisma.js';

export class OrganizationRepository {
  static async findById(id) {
    return prisma.organization.findUnique({
      where: { id },
      include: {
        users: true,
        tasks: true,
      },
    });
  }

  static async findByName(name) {
    return prisma.organization.findUnique({
      where: { name },
    });
  }

  static async create(data) {
    return prisma.organization.create({
      data,
    });
  }

  static async update(id, data) {
    return prisma.organization.update({
      where: { id },
      data,
      include: {
        users: true,
        tasks: true,
      },
    });
  }

  static async delete(id) {
    return prisma.organization.delete({
      where: { id },
    });
  }

  static async findAll() {
    return prisma.organization.findMany({
      include: {
        users: true,
        tasks: true,
      },
    });
  }
}
