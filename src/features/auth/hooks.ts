import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiGet, apiPost } from "@/lib/api-client";
import type { UserRole } from "@/server/lib/session-types";

export interface AuthUser {
  id: number;
  username: string;
  name: string;
  role: UserRole;
  isActive: boolean;
}

export function useMe() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => apiGet<{ user: AuthUser }>("/api/auth/me"),
    select: (data) => data.user,
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: { username: string; password: string }) =>
      apiPost<{ user: AuthUser }>("/api/auth/login", input),
    onSuccess: async (data) => {
      queryClient.setQueryData(["auth", "me"], { user: data.user });
      await queryClient.invalidateQueries();
      router.replace("/");
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => apiPost<{ ok: boolean }>("/api/auth/logout"),
    onSuccess: () => {
      queryClient.clear();
      router.replace("/login");
    },
  });
}
