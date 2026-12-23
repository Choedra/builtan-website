import { useQueryClient } from "@tanstack/react-query";
import { sessionKey } from "@/features/auth/hooks/useSession";

export function useSessionRefresh() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: sessionKey });
}
