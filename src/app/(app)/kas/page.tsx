"use client";

import { useEffect, useState } from "react";
import {
  useAddMovement,
  useCloseSession,
  useCurrentSession,
  useOpenSession,
  useRegisters,
  useSessions,
  type SessionReport,
} from "@/features/cash/hooks";
import { Badge, Card, CardContent, CardHeader, Spinner } from "@/components/ui/card";
import { Button, Input, Label, Select } from "@/components/ui/form";
import { Modal } from "@/components/ui/modal";
import { ReportView } from "@/components/receipt/report-view";
import { useTranslation } from "@/features/settings/language-provider";
import { useCurrencyFormat } from "@/features/settings/currency-provider";

export default function KasPage() {
  const current = useCurrentSession();
  const registers = useRegisters();
  const sessions = useSessions();
  const openSession = useOpenSession();
  const addMovement = useAddMovement();
  const closeSession = useCloseSession();
  const { t } = useTranslation();
  const { format } = useCurrencyFormat();

  const [registerId, setRegisterId] = useState("");
  const [openingFloat, setOpeningFloat] = useState("0");
  const [actionError, setActionError] = useState<string | null>(null);

  const [movementType, setMovementType] = useState<"in" | "out" | null>(null);
  const [movementAmount, setMovementAmount] = useState("");
  const [movementNote, setMovementNote] = useState("");

  const [closeOpen, setCloseOpen] = useState(false);
  const [countedCash, setCountedCash] = useState("");
  const [closeNote, setCloseNote] = useState("");
  const [zReport, setZReport] = useState<SessionReport | null>(null);

  const [xReport, setXReport] = useState<SessionReport | null>(null);

  // Cetak: area struk hanya muncul saat window.print()
  const [printNode, setPrintNode] = useState<{ kind: "x" | "z"; report: SessionReport } | null>(
    null
  );
  useEffect(() => {
    if (!printNode) return;
    const timer = setTimeout(() => window.print(), 150);
    return () => clearTimeout(timer);
  }, [printNode]);

  function handleOpen(e: React.FormEvent) {
    e.preventDefault();
    setActionError(null);
    openSession.mutate(
      { registerId: Number(registerId), openingFloat: Number(openingFloat) || 0 },
      { onError: (err) => setActionError(err.message) }
    );
  }

  function handleMovement(e: React.FormEvent) {
    e.preventDefault();
    if (!current.data || !movementType) return;
    setActionError(null);
    addMovement.mutate(
      {
        sessionId: current.data.id,
        type: movementType,
        amount: Number(movementAmount),
        note: movementNote,
      },
      {
        onSuccess: () => {
          setMovementType(null);
          setMovementAmount("");
          setMovementNote("");
        },
        onError: (err) => setActionError(err.message),
      }
    );
  }

  function handleClose(e: React.FormEvent) {
    e.preventDefault();
    if (!current.data) return;
    setActionError(null);
    closeSession.mutate(
      {
        id: current.data.id,
        input: { countedCash: Number(countedCash) || 0, note: closeNote },
      },
      {
        onSuccess: (report) => {
          setZReport(report);
          setCountedCash("");
          setCloseNote("");
          setCloseOpen(false);
        },
        onError: (err) => setActionError(err.message),
      }
    );
  }

  if (current.isLoading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-8 w-8" />
      </div>
    );
  }

  const session = current.data;
  const report = session?.report;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">{t("cash.title")}</h1>
        <p className="text-sm text-gray-500">{t("cash.subtitle")}</p>
      </div>

      {!session ? (
          <Card className="mx-auto max-w-md">
            <CardHeader title={t("cash.openSession")} />
            <CardContent>
              <form onSubmit={handleOpen} className="space-y-3">
                <div>
                  <Label htmlFor="register">{t("cash.register")}</Label>
                  <Select
                    id="register"
                    value={registerId}
                    onChange={(e) => setRegisterId(e.target.value)}
                    required
                  >
                    <option value="">{t("cash.selectRegister")}</option>
                    {(registers.data ?? []).map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <Label htmlFor="float">{t("cash.openingFloat")}</Label>
                <Input
                  id="float"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  value={openingFloat}
                  onChange={(e) => setOpeningFloat(e.target.value)}
                  required
                />
              </div>
              {actionError && (
                <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                  {actionError}
                </p>
              )}
              <Button type="submit" className="w-full" disabled={openSession.isPending}>
                {openSession.isPending ? t("common.loading") : t("cash.openSession")}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Kartu ringkasan sesi aktif */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label={t("cash.openingFloat")} value={format(report!.openingFloat)} />
            <StatCard
              label={t("cash.cashier")}
              value={format(report!.cashSales)}
              sub={`${report!.transactions} ${t("cash.transactions")}`}
            />
            <StatCard label={t("cash.movementIn")} value={format(report!.movementIn)} tone="success" />
            <StatCard label={t("cash.movementOut")} value={format(report!.movementOut)} tone="danger" />
          </div>

          <Card className="border-blue-200">
            <CardHeader
              title={`${t("cash.sessionActive")} #${session.id} — ${session.registerName}`}
              action={<Badge variant="success">{t("cash.sessionActive")}</Badge>}
            />
            <CardContent>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">{t("cash.currentCash")}</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {format(report!.expectedCash)}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    {t("cash.openedBy", { name: session.cashierName })}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setMovementType("in");
                      setActionError(null);
                    }}
                  >
                    + {t("cash.addCashIn")}
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setMovementType("out");
                      setActionError(null);
                    }}
                  >
                    − {t("cash.addCashOut")}
                  </Button>
                  <Button variant="secondary" onClick={() => setXReport(report!)}>
                    {t("cash.xReport")}
                  </Button>
                  <Button variant="danger" onClick={() => { setCloseOpen(true); setActionError(null); }}>
                    {t("cash.closeSession")}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Riwayat sesi */}
      <Card>
        <CardHeader title={t("cash.history")} />
        <CardContent className="p-0">
          {sessions.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : (sessions.data?.data.length ?? 0) === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-gray-500">{t("cash.noHistory")}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">{t("cash.session")}</th>
                    <th className="px-5 py-2.5 font-semibold">{t("cash.register")}</th>
                    <th className="px-5 py-2.5 font-semibold">{t("cash.cashier")}</th>
                    <th className="px-5 py-2.5 font-semibold">{t("cash.status")}</th>
                    <th className="px-5 py-2.5 text-right font-semibold">{t("cash.total")}</th>
                    <th className="px-5 py-2.5 text-right font-semibold">{t("cash.variance")}</th>
                    <th className="px-5 py-2.5 font-semibold" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {(sessions.data?.data ?? []).map((s) => (
                    <tr key={s.id}>
                      <td className="px-5 py-3 font-medium text-gray-900">#{s.id}</td>
                      <td className="px-5 py-3">{s.registerName}</td>
                      <td className="px-5 py-3">{s.cashierName}</td>
                       <td className="px-5 py-3">
                        {s.status === "open" ? (
                          <Badge variant="success">{t("cash.sessionActive")}</Badge>
                        ) : (
                          <Badge>{t("cash.sessionClosed")}</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {format(s.report.netSales)}
                      </td>
                      <td
                        className={`px-5 py-3 text-right font-semibold ${
                          (s.variance ?? 0) === 0
                            ? "text-gray-500"
                            : (s.variance ?? 0) > 0
                              ? "text-emerald-600"
                              : "text-red-600"
                        }`}
                      >
                        {s.variance === null ? "-" : format(s.variance)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          variant="secondary"
                          className="min-h-0 px-2.5 py-1 text-xs"
                          onClick={() =>
                            setPrintNode({ kind: s.status === "open" ? "x" : "z", report: s.report })
                          }
                        >
                          {s.status === "open" ? t("cash.printX") : t("cash.printZ")}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal gerakan kas */}
      <Modal
        open={movementType !== null}
        onClose={() => setMovementType(null)}
        title={movementType === "in" ? t("cash.addCashIn") : t("cash.addCashOut")}
        size="sm"
      >
        <form onSubmit={handleMovement} className="space-y-3">
          <div>
            <Label htmlFor="m-amount">{t("cash.amount")}</Label>
            <Input
              id="m-amount"
              type="number"
              inputMode="numeric"
              min={1}
              value={movementAmount}
              onChange={(e) => setMovementAmount(e.target.value)}
              required
            />
          </div>
          <div>
            <Label htmlFor="m-note">{t("cash.note")}</Label>
            <Input
              id="m-note"
              value={movementNote}
              onChange={(e) => setMovementNote(e.target.value)}
              placeholder="Contoh: setor sebagian / tambah kembalian"
              required
            />
          </div>
          {actionError && (
            <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
              {actionError}
            </p>
          )}
          <Button type="submit" variant="primary" className="w-full" disabled={addMovement.isPending}>
            {t("cash.save")}
          </Button>
        </form>
      </Modal>

      {/* Modal tutup sesi */}
      <Modal
        open={closeOpen && !!session}
        onClose={() => setCloseOpen(false)}
        title={t("cash.closeSession")}
        size="sm"
      >
        {report && (
          <form onSubmit={handleClose} className="space-y-3">
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">
              {t("cash.expectedCash")}: <strong>{format(report.expectedCash)}</strong>.{" "}
              {t("cash.countedPhysical")}.
            </p>
            <div>
              <Label htmlFor="c-cash">{t("cash.countedPhysical")}</Label>
              <Input
                id="c-cash"
                type="number"
                inputMode="numeric"
                min={0}
                value={countedCash}
                onChange={(e) => setCountedCash(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="c-note">{t("cash.closingNote")}</Label>
              <Input
                id="c-note"
                value={closeNote}
                onChange={(e) => setCloseNote(e.target.value)}
                placeholder={t("cash.closingNotePh")}
              />
            </div>
            {actionError && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600">
                {actionError}
              </p>
            )}
            <Button
              type="submit"
              variant="danger"
              className="w-full"
              disabled={closeSession.isPending}
            >
              {t("cash.reconcile")}
            </Button>
          </form>
        )}
      </Modal>

      {/* Hasil Z-report setelah tutup sesi */}
      <Modal open={zReport !== null} onClose={() => setZReport(null)} title={t("cash.zReport")}>
        {zReport && (
          <>
            <div
              className={`rounded-lg px-4 py-3 text-sm font-semibold ${
                (zReport.variance ?? 0) === 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {t("cash.variance")}: {(zReport.variance ?? 0) >= 0 ? "+" : ""}
              {format(zReport.variance ?? 0)}
            </div>
            <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 py-4">
              <ReportView report={zReport} kind="z" />
            </div>
            <Button
              variant="primary"
              className="mt-4 w-full"
              onClick={() => setPrintNode({ kind: "z", report: zReport })}
            >
              {t("cash.printZ")}
            </Button>
          </>
        )}
      </Modal>

      {/* Pratinjau X-report */}
      <Modal open={xReport !== null} onClose={() => setXReport(null)} title={t("cash.xReport")}>
        {xReport && (
          <>
            <div className="rounded-xl border border-gray-200 bg-gray-50 py-4">
              <ReportView report={xReport} kind="x" />
            </div>
            <Button
              variant="primary"
              className="mt-4 w-full"
              onClick={() => setPrintNode({ kind: "x", report: xReport })}
            >
              {t("cash.printX")}
            </Button>
          </>
        )}
      </Modal>

      {/* Area cetak */}
      {printNode && (
        <div className="receipt-print">
          <ReportView report={printNode.report} kind={printNode.kind} />
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  tone,
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "success" | "danger";
}) {
  return (
    <Card>
      <CardContent>
        <p className="text-sm text-gray-500">{label}</p>
        <p
          className={`mt-1 truncate text-xl font-bold sm:text-2xl ${
            tone === "success"
              ? "text-emerald-600"
              : tone === "danger"
                ? "text-red-600"
                : "text-gray-900"
          }`}
        >
          {value}
        </p>
        {sub && <p className="text-xs text-gray-400">{sub}</p>}
      </CardContent>
    </Card>
  );
}
