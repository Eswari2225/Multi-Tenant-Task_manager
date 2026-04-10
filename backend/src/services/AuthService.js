import { UserRepository } from '../repositories/UserRepository.js';
import { OrganizationRepository } from '../repositories/OrganizationRepository.js';
import { ActivityLogRepository } from '../repositories/ActivityLogRepository.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { generateToken } from '../utils/jwt.js';
import { AppError } from '../utils/errors.js';

export class AuthService {
  static async register(email, password, firstName, lastName, organizationName) {
    // Check if email already exists
    const existingUser = await UserRepository.findByEmail(email);
    if (existingUser) {
      throw new AppError('Email already registered', 400);
    }

    // Check if organization already exists
    const existingOrg = await OrganizationRepository.findByName(organizationName);
    if (existingOrg) {
      throw new AppError('Organization name already exists', 400);
    }

    // Create organization
    const organization = await OrganizationRepository.create({
      name: organizationName,
    });

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user as ADMIN
    const user = await UserRepository.create({
      email,
      password: hashedPassword,
      firstName,
      lastName,
      role: 'ADMIN',
      organizationId: organization.id,
    });

    // Log activity
    await ActivityLogRepository.create({
      action: 'LOGIN',
      userId: user.id,
      organizationId: organization.id,
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      organizationId: organization.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: organization.id,
      },
    };
  }

  static async login(email, password) {
    // Find user
    const user = await UserRepository.findByEmail(email);
    if (!user) {
      throw new AppError('Invalid credentials', 401);
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      throw new AppError('Invalid credentials', 401);
    }

    // Log activity
    await ActivityLogRepository.create({
      action: 'LOGIN',
      userId: user.id,
      organizationId: user.organizationId,
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      organizationId: user.organizationId,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: user.organizationId,
      },
    };
  }

  static async joinOrganization(email, password, organizationName) {
    // Check if organization exists
    const organization = await OrganizationRepository.findByName(organizationName);
    if (!organization) {
      throw new AppError('Organization not found', 404);
    }

    // Check if user already exists in organization
    const existingUser = await UserRepository.findByEmailAndOrganization(
      email,
      organization.id
    );
    if (existingUser) {
      throw new AppError('User already exists in this organization', 400);
    }

    // Check if email exists globally
    const globalUser = await UserRepository.findByEmail(email);
    if (globalUser) {
      throw new AppError('Email already registered', 400);
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Create user as MEMBER
    const user = await UserRepository.create({
      email,
      password: hashedPassword,
      role: 'MEMBER',
      organizationId: organization.id,
    });

    // Log activity
    await ActivityLogRepository.create({
      action: 'LOGIN',
      userId: user.id,
      organizationId: organization.id,
    });

    // Generate token
    const token = generateToken({
      userId: user.id,
      email: user.email,
      organizationId: organization.id,
      role: user.role,
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        organizationId: organization.id,
      },
    };
  }
}
