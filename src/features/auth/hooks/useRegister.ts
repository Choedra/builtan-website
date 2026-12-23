import { useMutation, useQueryClient } from "@tanstack/react-query";
import { register } from "../api/auth";
import type { RegisterInput } from "../types/auth";
import { sessionKey } from "./useSession";

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: RegisterInput) => register(input),
    onSuccess: (session) => queryClient.setQueryData(sessionKey, session),
  });
}
