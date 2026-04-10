import { prisma } from './config/prisma.js';
import { hashPassword } from './utils/password.js';

async function seed() {
  console.log('Starting database seed...');

  try {
    // Check if seed data already exists
    const existingAdmin = await prisma.user.findUnique({
      where: { email: 'admin@techcorp.com' },
    });

    if (existingAdmin) {
      console.log('Seed data already exists. Skipping seed.');
      return;
    }

    console.log('Seed data not found. Creating initial data...');

    // Create organizations
    const org1 = await prisma.organization.create({
      data: {
        name: 'Tech Corp',
      },
    });

    const org2 = await prisma.organization.create({
      data: {
        name: 'Design Studio',
      },
    });

    console.log('Created organizations');

    // Create users for Tech Corp
    const admin1 = await prisma.user.create({
      data: {
        email: 'admin@techcorp.com',
        password: await hashPassword('password123'),
        firstName: 'John',
        lastName: 'Admin',
        role: 'ADMIN',
        organizationId: org1.id,
      },
    });

    const member1 = await prisma.user.create({
      data: {
        email: 'member1@techcorp.com',
        password: await hashPassword('password123'),
        firstName: 'Jane',
        lastName: 'Member',
        role: 'MEMBER',
        organizationId: org1.id,
      },
    });

    // Create users for Design Studio
    const admin2 = await prisma.user.create({
      data: {
        email: 'admin@designstudio.com',
        password: await hashPassword('password123'),
        firstName: 'Bob',
        lastName: 'Designer',
        role: 'ADMIN',
        organizationId: org2.id,
      },
    });

    console.log('Created users');

    // Create tasks
    await prisma.task.create({
      data: {
        title: 'Setup database',
        description: 'Configure PostgreSQL database',
        status: 'COMPLETED',
        priority: 'HIGH',
        createdBy: admin1.id,
        organizationId: org1.id,
      },
    });

    await prisma.task.create({
      data: {
        title: 'Build API endpoints',
        description: 'Create REST API for task management',
        status: 'IN_PROGRESS',
        priority: 'HIGH',
        createdBy: member1.id,
        organizationId: org1.id,
      },
    });

    await prisma.task.create({
      data: {
        title: 'Frontend development',
        description: 'Build React components',
        status: 'TODO',
        priority: 'MEDIUM',
        createdBy: admin1.id,
        organizationId: org1.id,
      },
    });

    await prisma.task.create({
      data: {
        title: 'Design mockups',
        description: 'Create UI/UX mockups',
        status: 'IN_PROGRESS',
        priority: 'MEDIUM',
        createdBy: admin2.id,
        organizationId: org2.id,
      },
    });

    console.log('Created tasks');

    // Create activity logs
    await prisma.activityLog.create({
      data: {
        action: 'LOGIN',
        userId: admin1.id,
        organizationId: org1.id,
      },
    });

    console.log('✓ Database seeded successfully');
  } catch (error) {
    console.error('✗ Error seeding database:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

seed();
