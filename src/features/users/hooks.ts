import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiDelete, apiGet, apiPatch, apiPost } from "@/lib/api-client";
import type { UserRole } from "@/server/lib/session-types";

export interface ManagedUser {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
  createdAt: string | null;
}

const userKeys = {
  all: ["users"] as const,
};

export function useUsers() {
  return useQuery({
    queryKey: userKeys.all,
    queryFn: () => apiGet<{ data: ManagedUser[] }>("/api/users"),
    select: (res) => res.data,
  });
}

export function useCreateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: { username: string; name: string; role: UserRole; password: string }) =>
      apiPost<ManagedUser>("/api/users", input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      id,
      input,
    }: {
      id: number;
      input: { name?: string; role?: UserRole; password?: string; isActive?: boolean };
    }) => apiPatch<ManagedUser>(`/api/users/${id}`, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}

export function useDeleteUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => apiDelete(`/api/users/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: userKeys.all }),
  });
}
