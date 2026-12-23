import { useMutation, useQueryClient } from "@tanstack/react-query";
import { changePassword } from "../api/auth";
import type { ChangePasswordInput } from "../types/auth";
import { sessionKey } from "./useSession";

export function useChangePassword() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => changePassword(input),
    // The session now says mustChangePassword = false; fetch it again.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: sessionKey }),
  });
}
