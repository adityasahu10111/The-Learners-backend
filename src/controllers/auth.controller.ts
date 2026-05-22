import { Request, Response } from "express";
import {
  registerUser,
  validateCredentials,
  signAccessToken,
  createRefreshToken,
  rotateRefreshToken,
  revokeRefreshToken,
  getUserById,
  updateUserRole,
} from "../services/auth.service";
import type { AuthRequest, UserRole } from "../types/index";

const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/api/auth",
};

// ── POST /api/auth/register ──────────────────────────────────────────────────
export async function register(req: Request, res: Response) {
  const { email, password, firstName, lastName, role } = req.body;

  if (!email || !password || !firstName || !role) {
    res.status(400).json({ error: "email, password, firstName and role are required" });
    return;
  }

  const validRoles: UserRole[] = ["student", "tutor", "brand_promoter"];
  if (!validRoles.includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  const user = await registerUser({ email, password, firstName, lastName, role });
  const accessToken = signAccessToken(user.id, user.role as UserRole);
  const { token: refreshToken, maxAge } = await createRefreshToken(user.id);

  res
    .cookie("refreshToken", refreshToken, { ...REFRESH_COOKIE_OPTIONS, maxAge })
    .status(201)
    .json({ accessToken, user });
}

// ── POST /api/auth/login ─────────────────────────────────────────────────────
export async function login(req: Request, res: Response) {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({ error: "email and password are required" });
    return;
  }

  const user = await validateCredentials(email, password);
  const accessToken = signAccessToken(user.id, user.role as UserRole);
  const { token: refreshToken, maxAge } = await createRefreshToken(user.id);

  res
    .cookie("refreshToken", refreshToken, { ...REFRESH_COOKIE_OPTIONS, maxAge })
    .json({ accessToken, user });
}

// ── POST /api/auth/refresh ───────────────────────────────────────────────────
export async function refresh(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;

  if (!token) {
    res.status(401).json({ error: "No refresh token" });
    return;
  }

  const { accessToken, refreshToken, maxAge } = await rotateRefreshToken(token);

  res
    .cookie("refreshToken", refreshToken, { ...REFRESH_COOKIE_OPTIONS, maxAge })
    .json({ accessToken });
}

// ── POST /api/auth/logout ────────────────────────────────────────────────────
export async function logout(req: Request, res: Response) {
  const token = req.cookies?.refreshToken;
  if (token) await revokeRefreshToken(token);

  res
    .clearCookie("refreshToken", { path: "/api/auth" })
    .json({ message: "Logged out" });
}

// ── GET /api/auth/me ─────────────────────────────────────────────────────────
export async function me(req: AuthRequest, res: Response) {
  const user = await getUserById(req.user!.userId);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ user });
}

// ── POST /api/auth/set-role ──────────────────────────────────────────────────
export async function setRole(req: AuthRequest, res: Response) {
  const { role } = req.body as { role?: UserRole };
  const validRoles: UserRole[] = ["student", "tutor", "brand_promoter"];

  if (!role || !validRoles.includes(role)) {
    res.status(400).json({ error: "Invalid role" });
    return;
  }

  await updateUserRole(req.user!.userId, role);
  res.json({ success: true });
}
