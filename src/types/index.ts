import { Request } from "express";

export type UserRole = "student" | "tutor" | "brand_promoter";

export interface JwtPayload {
  userId: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

// Extend Express Request to carry authenticated user
export interface AuthRequest extends Request {
  user?: JwtPayload;
}
