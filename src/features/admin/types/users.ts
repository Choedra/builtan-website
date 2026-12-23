export type UserRole = "admin" | "staff" | "client";
export type UserStatus = "active" | "disabled";

/** A user as another person sees them. Contact fields a client chose to hide arrive as null. */
export interface UserView {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  role: UserRole;
  status: UserStatus;
  photoUrl: string | null;
  hideEmail: boolean;
  hidePhone: boolean;
  hideAddress: boolean;
  mustChangePassword: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateStaffInput {
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

export type UpdateStaffInput = Partial<CreateStaffInput>;

export interface UpdateProfileInput {
  name?: string;
  phone?: string;
  address?: string;
  /** "" removes the photo. */
  photoUrl?: string;
  hideEmail?: boolean;
  hidePhone?: boolean;
  hideAddress?: boolean;
}

export interface AuditEntry {
  id: number;
  occurredAt: string;
  userId: number | null;
  userEmail: string | null;
  userRole: UserRole | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  outcome: "SUCCESS" | "FAILED" | "DENIED";
  details: string | null;
  method: string | null;
  path: string | null;
  status: number | null;
  ipAddress: string | null;
  location: string | null;
  userAgent: string | null;
}

export interface AuditPage {
  data: AuditEntry[];
  page: number;
  totalPages: number;
  total: number;
}
