import { useQueryClient } from "@tanstack/react-query";
import { sessionKey } from "./useSession";

export function useSessionRefresh() {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: sessionKey });
}
