import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createStaff,
  getAuditLogs,
  getProfile,
  getStaffClients,
  getUsers,
  resetStaffPassword,
  setUserStatus,
  updateProfile,
  updateStaff,
} from "../api/users";
import type { CreateStaffInput, UpdateProfileInput, UpdateStaffInput, UserStatus } from "../types/users";
import { useSessionRefresh } from "@/features/auth/hooks/useSessionRefresh";

export const userKeys = {
  list: (role: "staff" | "client", q: string) => ["users", role, q] as const,
  all: ["users"] as const,
  clients: (q: string) => ["staff-clients", q] as const,
  profile: ["profile"] as const,
  audit: (page: number, action: string) => ["audit", page, action] as const,
};

export function useUsers(role: "staff" | "client", q: string) {
  const { data, isPending, error, refetch } = useQuery({ queryKey: userKeys.list(role, q), queryFn: () => getUsers(role, q) });
  return { users: data ?? [], isPending, error, refetch };
}

export function useStaffClients(q: string) {
  const { data, isPending, error, refetch } = useQuery({ queryKey: userKeys.clients(q), queryFn: () => getStaffClients(q) });
  return { users: data ?? [], isPending, error, refetch };
}

export function useCreateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateStaffInput) => createStaff(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useUpdateStaff() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateStaffInput }) => updateStaff(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useSetUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: UserStatus }) => setUserStatus(id, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useResetStaffPassword() {
  return useMutation({ mutationFn: (id: string) => resetStaffPassword(id) });
}

export function useProfile() {
  const { data, isPending, error, refetch } = useQuery({ queryKey: userKeys.profile, queryFn: getProfile });
  return { profile: data, isPending, error, refetch };
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();
  const refreshSession = useSessionRefresh();
  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (profile) => {
      queryClient.setQueryData(userKeys.profile, profile);
      refreshSession(); // the name and photo in the sidebar
    },
  });
}

export function useAuditLogs(page: number, action: string) {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: userKeys.audit(page, action),
    queryFn: () => getAuditLogs({ page, action: action || undefined }),
  });
  return { result: data, isPending, error, refetch };
}
