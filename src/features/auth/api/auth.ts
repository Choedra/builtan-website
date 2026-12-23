import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { ChangePasswordInput, RegisterInput, Session, SessionResponse, SignInInput } from "../types/auth";

/*
 * Backend (cookie session):
 *   POST /auth/sign-in         { email, password, rememberMe }        → 200 { data: Session } | 401 { message }
 *   POST /auth/register        { name, email, phone, password }       → 201 { data: Session } (clients only)
 *   GET  /auth/session                                                → 200 { data: Session | null }
 *   POST /auth/sign-out                                               → 204
 *   POST /auth/change-password { currentPassword, newPassword }       → 204
 * Staff are added by an admin and get a temporary password by email; Session.mustChangePassword is true
 * until they change it (every other endpoint answers 403 code PASSWORD_CHANGE_REQUIRED meanwhile).
 */

export async function signIn(input: SignInInput): Promise<Session> {
  if (USE_MOCK) return mock.signIn(input);
  const { data } = await request<{ data: Session }>("/auth/sign-in", { method: "POST", body: input });
  return data;
}

export async function register(input: RegisterInput): Promise<Session> {
  if (USE_MOCK) return mock.register(input);
  const { data } = await request<{ data: Session }>("/auth/register", { method: "POST", body: input });
  return data;
}

export async function getSession(): Promise<Session | null> {
  if (USE_MOCK) return mock.getSession();
  try {
    const { data } = await request<SessionResponse>("/auth/session");
    return data;
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export async function signOut(): Promise<void> {
  if (USE_MOCK) return mock.signOut();
  await request<void>("/auth/sign-out", { method: "POST" });
}

export async function changePassword(input: ChangePasswordInput): Promise<void> {
  if (USE_MOCK) return mock.changePassword(input);
  await request<void>("/auth/change-password", { method: "POST", body: input });
}

// ---- Mock (design preview only) -------------------------------------------
// Any email works with a password of 8 or more characters, so the error state can be seen too.
// An email starting "staff" signs in as staff who must change their password; "client" as a client.
// The session lives in this browser tab (sessionStorage) and ends when the tab closes.

const KEY = "builtan-preview-session";

const mockSession = (email: string, name: string, role: Session["user"]["role"], mustChangePassword = false): Session => ({
  user: { id: "u_1", name, email, role },
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
  mustChangePassword,
});

const mock = {
  async signIn({ email, password }: SignInInput): Promise<Session> {
    await mockDelay(700);
    if (password.length < 8) throw new ApiError("That email and password don’t match. Check them and try again.", 401);
    const lower = email.toLowerCase();
    const session = lower.startsWith("staff")
      ? mockSession(email, "Staff member", "staff", true)
      : lower.startsWith("client")
        ? mockSession(email, "Client", "client")
        : mockSession(email, "Cheling", "admin");
    sessionStorage.setItem(KEY, JSON.stringify(session));
    return session;
  },
  async register({ name, email }: RegisterInput): Promise<Session> {
    await mockDelay(700);
    const session = mockSession(email, name, "client");
    sessionStorage.setItem(KEY, JSON.stringify(session));
    return session;
  },
  async getSession(): Promise<Session | null> {
    await mockDelay(150);
    const saved = sessionStorage.getItem(KEY);
    return saved ? (JSON.parse(saved) as Session) : null;
  },
  async signOut() {
    await mockDelay(200);
    sessionStorage.removeItem(KEY);
  },
  async changePassword({ currentPassword }: ChangePasswordInput) {
    await mockDelay(500);
    if (currentPassword.length < 8) throw new ApiError("Your current password isn’t right.", 400);
    const saved = sessionStorage.getItem(KEY);
    if (saved) sessionStorage.setItem(KEY, JSON.stringify({ ...(JSON.parse(saved) as Session), mustChangePassword: false }));
  },
};
