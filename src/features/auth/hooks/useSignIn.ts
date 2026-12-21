import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signIn } from "../api/auth";
import type { SignInInput } from "../types/auth";
import { sessionKey } from "./useSession";

export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: SignInInput) => signIn(input),
    onSuccess: (session) => {
      queryClient.setQueryData(sessionKey, session);
    },
  });
}
