/**
 * The one place the dashboard talks to the backend.
 *
 * NEXT_PUBLIC_BACKEND_URL unset  → every api/ function returns mock data (design preview).
 * NEXT_PUBLIC_BACKEND_URL set    → every api/ function calls the real backend with cookies.
 *
 * See INTEGRATION.md for the endpoints each function expects.
 */
export const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL?.replace(/\/$/, "");

export const USE_MOCK = !BACKEND_URL;

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
};

export async function request<T>(path: string, { method = "GET", body }: RequestOptions = {}): Promise<T> {
  const res = await fetch(`${BACKEND_URL}${path}`, {
    method,
    credentials: "include",
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (res.status === 204) return undefined as T;

  const result = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(result?.message || "Something went wrong. Please try again.", res.status);
  }
  return result as T;
}

/** Mock data only: a short wait, so loading and saving states show in the preview. */
export const mockDelay = (ms = 450) => new Promise((resolve) => setTimeout(resolve, ms));
