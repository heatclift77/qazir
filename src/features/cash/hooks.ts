import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiGet, apiPost } from "@/lib/api-client";

export interface SessionReport {
  sessionId: number;
  registerName: string;
  cashierName: string;
  status: string;
  openedAt: string | null;
  closedAt: string | null;
  openingFloat: number;
  transactions: number;
  itemsSold: number;
  grossSales: number;
  discountTotal: number;
  taxTotal: number;
  netSales: number;
  cashSales: number;
  qrisSales: number;
  cardSales: number;
  movementIn: number;
  movementOut: number;
  expectedCash: number;
  countedCash: number | null;
  variance: number | null;
}

export interface CashSession {
  id: number;
  registerId: number;
  registerName: string;
  cashierName: string;
  openingFloat: number;
  status: string;
  openedAt: string | null;
  closedAt: string | null;
  countedCash: number | null;
  variance: number | null;
  closingNote: string;
  report: SessionReport;
}

export interface CashRegister {
  id: number;
  name: string;
}

export interface SessionListResponse {
  data: CashSession[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

const cashKeys = {
  all: ["cash"] as const,
  current: ["cash", "current"] as const,
  sessions: (page: number) => ["cash", "sessions", page] as const,
};

export function useRegisters() {
  return useQuery({
    queryKey: [...cashKeys.all, "registers"],
    queryFn: () => apiGet<{ data: CashRegister[] }>("/api/cash/registers"),
    select: (res) => res.data,
  });
}

export function useCurrentSession() {
  return useQuery({
    queryKey: cashKeys.current,
    queryFn: () => apiGet<{ session: CashSession | null }>("/api/cash/sessions/current"),
    select: (res) => res.session,
  });
}

export function useSessions(page = 1) {
  return useQuery({
    queryKey: cashKeys.sessions(page),
    queryFn: () => apiGet<SessionListResponse>(`/api/cash/sessions?page=${page}`),
  });
}

function useInvalidateCash() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: cashKeys.all });
    void queryClient.invalidateQueries({ queryKey: ["reports"] });
  };
}

export function useOpenSession() {
  const invalidate = useInvalidateCash();
  return useMutation({
    mutationFn: (input: { registerId: number; openingFloat: number }) =>
      apiPost<CashSession>("/api/cash/sessions", input),
    onSuccess: invalidate,
  });
}

export function useAddMovement() {
  const invalidate = useInvalidateCash();
  return useMutation({
    mutationFn: (input: { sessionId: number; type: "in" | "out"; amount: number; note: string }) =>
      apiPost<void>("/api/cash/movements", input),
    onSuccess: invalidate,
  });
}

export function useCloseSession() {
  const invalidate = useInvalidateCash();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: { countedCash: number; note: string } }) =>
      apiPost<SessionReport>(`/api/cash/sessions/${id}/close`, input),
    onSuccess: invalidate,
  });
}
