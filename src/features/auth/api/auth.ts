import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type { Session, SessionResponse, SignInInput } from "../types/auth";

/*
 * Backend (cookie session):
 *   POST /auth/sign-in   { email, password, rememberMe }  → 200 { data: Session }  | 401 { message }
 *   GET  /auth/session                                    → 200 { data: Session | null }
 *   POST /auth/sign-out                                   → 204
 */

export async function signIn(input: SignInInput): Promise<Session> {
  if (USE_MOCK) return mock.signIn(input);
  const { data } = await request<{ data: Session }>("/auth/sign-in", { method: "POST", body: input });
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

// ---- Mock (design preview only) -------------------------------------------
// Any email works with a password of 8 or more characters, so the error state can be seen too.
// The session lives in this browser tab (sessionStorage) and ends when the tab closes.

const KEY = "builtan-preview-session";

const mock = {
  async signIn({ email, password }: SignInInput): Promise<Session> {
    await mockDelay(700);
    if (password.length < 8) throw new ApiError("That email and password don’t match. Check them and try again.", 401);
    const session: Session = {
      user: { id: "u_1", name: "Cheling", email, role: "admin" },
      expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 8).toISOString(),
    };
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
};
