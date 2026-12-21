import { useQuery } from "@tanstack/react-query";
import { getSession } from "../api/auth";

export const sessionKey = ["session"] as const;

export function useSession() {
  const { data, isPending, error } = useQuery({
    queryKey: sessionKey,
    queryFn: getSession,
    staleTime: 5 * 60_000,
  });

  return { session: data ?? null, user: data?.user ?? null, isPending, error };
}
