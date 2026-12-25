import type { AuditEntry } from "../types/users";

/** Plain-English names for audit actions. Unknown actions fall back to a tidied version of the code. */
const labels: Record<string, string> = {
  LOGIN_SUCCESS: "Signed in",
  LOGIN_FAILED: "Sign-in failed",
  ACCOUNT_LOCKED: "Account locked",
  LOGOUT: "Signed out",
  REGISTER: "Created an account",
  PASSWORD_CHANGED: "Changed password",
  STAFF_CREATED: "Added a staff member",
  USER_UPDATED: "Updated a user",
  USER_STATUS_CHANGED: "Turned a user on or off",
  PASSWORD_RESET: "Reset a password",
  PROFILE_UPDATED: "Updated their profile",
  CONTENT_UPDATED: "Edited website content",
  PROJECT_CREATED: "Added a project",
  PROJECT_UPDATED: "Edited a project",
  PROJECT_DELETED: "Deleted a project",
  PHOTO_UPLOADED: "Uploaded a photo",
  ACCESS_DENIED: "Was refused access",
  HTTP_REQUEST: "Made a request",
};

export function actionLabel(action: string) {
  return labels[action] ?? action.charAt(0) + action.slice(1).toLowerCase().replaceAll("_", " ");
}

export const outcomeText: Record<AuditEntry["outcome"], string> = { SUCCESS: "Success", FAILED: "Failed", DENIED: "Denied" };
export const outcomeTone: Record<AuditEntry["outcome"], "ok" | "bad" | "warn"> = { SUCCESS: "ok", FAILED: "bad", DENIED: "warn" };
