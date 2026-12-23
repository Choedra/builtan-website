import { ApiError, USE_MOCK, mockDelay, request } from "@/lib/api";
import type {
  AuditPage,
  CreateStaffInput,
  UpdateProfileInput,
  UpdateStaffInput,
  UserStatus,
  UserView,
} from "../types/users";
import { clone, now } from "./mockStore";

/*
 * Backend (all answers are { data: ... }):
 *   GET   /admin/users?role=staff|client&q=        admin   → { data: UserView[] }
 *   POST  /admin/users/staff    CreateStaffInput   admin   → 201 { data: { user, emailSent } }
 *         (a temporary password is EMAILED to the staff member; it is never returned here)
 *   PATCH /admin/users/:id      UpdateStaffInput   admin   → { data: UserView }   403 for clients
 *   PATCH /admin/users/:id/status { status }       admin   → { data: UserView }
 *   POST  /admin/users/:id/reset-password          admin   → { data: { emailSent } }
 *   GET   /staff/clients?q=                        staff   → { data: UserView[] } (hidden details blanked)
 *   GET   /me   PATCH /me  UpdateProfileInput      anyone  → { data: UserView }
 *   GET   /admin/audit-logs?page=&size=&action=&userId=    → { data: AuditEntry[], page, totalPages, total }
 */

export async function getUsers(role: "staff" | "client", q = ""): Promise<UserView[]> {
  if (USE_MOCK) return mock.list(role, q);
  const { data } = await request<{ data: UserView[] }>(`/admin/users?role=${role}&q=${encodeURIComponent(q)}`);
  return data;
}

export async function getStaffClients(q = ""): Promise<UserView[]> {
  if (USE_MOCK) return mock.list("client", q);
  const { data } = await request<{ data: UserView[] }>(`/staff/clients?q=${encodeURIComponent(q)}`);
  return data;
}

export async function createStaff(input: CreateStaffInput): Promise<{ user: UserView; emailSent: boolean }> {
  if (USE_MOCK) return mock.create(input);
  const { data } = await request<{ data: { user: UserView; emailSent: boolean } }>("/admin/users/staff", { method: "POST", body: input });
  return data;
}

export async function updateStaff(id: string, input: UpdateStaffInput): Promise<UserView> {
  if (USE_MOCK) return mock.update(id, input);
  const { data } = await request<{ data: UserView }>(`/admin/users/${id}`, { method: "PATCH", body: input });
  return data;
}

export async function setUserStatus(id: string, status: UserStatus): Promise<UserView> {
  if (USE_MOCK) return mock.update(id, { status });
  const { data } = await request<{ data: UserView }>(`/admin/users/${id}/status`, { method: "PATCH", body: { status } });
  return data;
}

export async function resetStaffPassword(id: string): Promise<{ emailSent: boolean }> {
  if (USE_MOCK) {
    await mockDelay();
    return { emailSent: true };
  }
  const { data } = await request<{ data: { emailSent: boolean } }>(`/admin/users/${id}/reset-password`, { method: "POST" });
  return data;
}

export async function getProfile(): Promise<UserView> {
  if (USE_MOCK) {
    await mockDelay();
    return clone(mockProfile);
  }
  const { data } = await request<{ data: UserView }>("/me");
  return data;
}

export async function updateProfile(input: UpdateProfileInput): Promise<UserView> {
  if (USE_MOCK) {
    await mockDelay();
    Object.assign(mockProfile, { ...input, photoUrl: input.photoUrl === "" ? null : (input.photoUrl ?? mockProfile.photoUrl), updatedAt: now() });
    return clone(mockProfile);
  }
  const { data } = await request<{ data: UserView }>("/me", { method: "PATCH", body: input });
  return data;
}

export async function getAuditLogs(params: { page: number; action?: string }): Promise<AuditPage> {
  if (USE_MOCK) {
    await mockDelay();
    return { data: [], page: 0, totalPages: 1, total: 0 };
  }
  const query = new URLSearchParams({ page: String(params.page), size: "25" });
  if (params.action) query.set("action", params.action);
  return request<AuditPage>(`/admin/audit-logs?${query}`);
}

// ---- Mock (design preview only) -------------------------------------------

const person = (id: string, name: string, role: UserView["role"], extra: Partial<UserView> = {}): UserView => ({
  id,
  name,
  email: `${name.split(" ")[0].toLowerCase()}@example.com`,
  phone: "0400 000 000",
  address: null,
  role,
  status: "active",
  photoUrl: null,
  hideEmail: false,
  hidePhone: false,
  hideAddress: false,
  mustChangePassword: false,
  lastLoginAt: null,
  createdAt: "2026-12-16T12:00:00.000Z",
  updatedAt: "2026-12-16T12:00:00.000Z",
  ...extra,
});

const mockUsers: UserView[] = [
  person("s1", "Sam Carter", "staff"),
  person("s2", "Priya Nair", "staff", { mustChangePassword: true }),
  person("c1", "Jordan Lee", "client", { hidePhone: true, phone: null }),
  person("c2", "Alex Wong", "client"),
];
const mockProfile: UserView = person("me", "Cheling", "admin", { email: "admin@builtan.com.au" });

const mock = {
  async list(role: "staff" | "client", q: string) {
    await mockDelay();
    const needle = q.trim().toLowerCase();
    return clone(mockUsers.filter((u) => u.role === role && (!needle || `${u.name} ${u.email}`.toLowerCase().includes(needle))));
  },
  async create(input: CreateStaffInput) {
    await mockDelay();
    const user = person(`s${mockUsers.length + 1}`, input.name, "staff", { email: input.email, phone: input.phone ?? null, mustChangePassword: true });
    mockUsers.push(user);
    return { user: clone(user), emailSent: true };
  },
  async update(id: string, input: UpdateStaffInput & { status?: UserStatus }) {
    await mockDelay();
    const user = mockUsers.find((u) => u.id === id);
    if (!user) throw new ApiError("That user wasn’t found.", 404);
    if (user.role === "client" && !("status" in input)) throw new ApiError("Client details can’t be edited. Clients manage their own profile.", 403);
    Object.assign(user, input, { updatedAt: now() });
    return clone(user);
  },
};
