import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { prisma } from "../prisma";
import type { UserRole } from "../types/index";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_EXPIRES_MS = 7 * 24 * 60 * 60 * 1000;

export function signAccessToken(userId: string, role: UserRole) {
  return jwt.sign({ userId, role }, ACCESS_SECRET, { expiresIn: "15m" });
}

export async function createRefreshToken(userId: string) {
  const token = crypto.randomBytes(40).toString("hex");
  await prisma.refreshToken.create({
    data: { token, userId, expiresAt: new Date(Date.now() + REFRESH_EXPIRES_MS) },
  });
  return { token, maxAge: REFRESH_EXPIRES_MS };
}

export async function registerUser(data: {
  email: string;
  password: string;
  firstName: string;
  lastName?: string;
  role: UserRole;
}) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) throw Object.assign(new Error("Email already registered"), { status: 409 });

  const passwordHash = await bcrypt.hash(data.password, 12);
  return prisma.user.create({
    data: { ...data, passwordHash, password: undefined },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, coinBalance: true },
  });
}

export async function validateCredentials(email: string, password: string) {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw Object.assign(new Error("Invalid credentials"), { status: 401 });

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) throw Object.assign(new Error("Invalid credentials"), { status: 401 });

  const { passwordHash: _, ...safeUser } = user;
  return safeUser;
}

export async function rotateRefreshToken(oldToken: string) {
  const stored = await prisma.refreshToken.findUnique({
    where: { token: oldToken },
    include: { user: true },
  });
  if (!stored || stored.expiresAt < new Date()) {
    throw Object.assign(new Error("Refresh token invalid or expired"), { status: 401 });
  }

  await prisma.refreshToken.delete({ where: { id: stored.id } });

  const { token: newToken, maxAge } = await createRefreshToken(stored.userId);
  const accessToken = signAccessToken(stored.user.id, stored.user.role as UserRole);

  return { accessToken, refreshToken: newToken, maxAge };
}

export async function revokeRefreshToken(token: string) {
  await prisma.refreshToken.deleteMany({ where: { token } }).catch(() => {});
}

export async function getUserById(id: string) {
  return prisma.user.findUnique({
    where: { id },
    select: { id: true, email: true, firstName: true, lastName: true, role: true, coinBalance: true, createdAt: true },
  });
}

export async function updateUserRole(userId: string, role: UserRole) {
  return prisma.user.update({ where: { id: userId }, data: { role } });
}
