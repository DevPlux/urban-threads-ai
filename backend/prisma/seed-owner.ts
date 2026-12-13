import 'dotenv/config';

import { PrismaClient, UserRole, UserStatus } from '@prisma/client';

import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

// ================================
// ENVIRONMENT VALIDATION
// ================================

function getRequiredEnv(key: string): string {
  const value = process.env[key];

  if (!value || !value.trim()) {
    throw new Error(`Missing environment variable: ${key}`);
  }

  return value;
}

// ================================
// INITIALIZE OWNER ACCOUNT
// ================================

async function main() {
  console.log('Initializing Urban Threads owner account...');

  const firstName = getRequiredEnv('OWNER_FIRST_NAME').trim();

  const lastName = getRequiredEnv('OWNER_LAST_NAME').trim();

  const email = getRequiredEnv('OWNER_EMAIL').trim().toLowerCase();

  const password = getRequiredEnv('OWNER_PASSWORD');

  // Validate owner password

  if (
    password.length < 12 ||
    Buffer.byteLength(password, 'utf8') > 72 ||
    password === 'REPLACE_WITH_STRONG_PASSWORD'
  ) {
    throw new Error(
      'Provide a strong password of at least 12 characters and no more than 72 UTF-8 bytes',
    );
  }

  // Check whether account already exists

  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },

    select: {
      id: true,
      email: true,
      role: true,
      status: true,
    },
  });

  if (existingUser) {
    if (existingUser.role !== UserRole.OWNER) {
      throw new Error('Email already belongs to a non-owner account');
    }

    console.log('Owner account already exists.');

    console.table(existingUser);

    return;
  }

  // Prevent accidental creation of another owner

  const existingOwner = await prisma.user.findFirst({
    where: {
      role: UserRole.OWNER,
    },

    select: {
      id: true,
    },
  });

  if (existingOwner) {
    throw new Error('An owner account has already been initialized');
  }

  // ================================
  // HASH PASSWORD
  // ================================

  const saltRounds = 12;

  const passwordHash = await bcrypt.hash(password, saltRounds);

  // ================================
  // CREATE OWNER
  // ================================

  const owner = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      passwordHash,
      role: UserRole.OWNER,
      status: UserStatus.ACTIVE,
    },

    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  console.log('Owner account created successfully.');

  console.table(owner);
}

// ================================
// EXECUTE SCRIPT
// ================================

main()
  .catch((error) => {
    console.error('Owner initialization failed:', error);

    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
