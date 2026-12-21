import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signOut } from "../api/auth";
import { sessionKey } from "./useSession";

export function useSignOut() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // Forget everything the signed-in user loaded, then mark them signed out.
      queryClient.clear();
      queryClient.setQueryData(sessionKey, null);
    },
  });
}
