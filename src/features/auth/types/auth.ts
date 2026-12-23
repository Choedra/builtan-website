export type Role = "admin" | "staff" | "client";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  photoUrl?: string | null;
}

export interface Session {
  user: User;
  /** ISO date the session ends. */
  expiresAt: string;
  /** True for a new staff member until they replace the emailed temporary password. */
  mustChangePassword: boolean;
}

export interface SignInInput {
  email: string;
  password: string;
  rememberMe: boolean;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
}

export interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export interface SessionResponse {
  data: Session | null;
}
