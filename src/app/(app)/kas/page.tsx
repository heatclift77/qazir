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
import { formatDateTime, formatRupiah } from "@/lib/format";

export default function KasPage() {
  const current = useCurrentSession();
  const registers = useRegisters();
  const sessions = useSessions();
  const openSession = useOpenSession();
  const addMovement = useAddMovement();
  const closeSession = useCloseSession();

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
        <h1 className="text-xl font-bold text-gray-900 sm:text-2xl">Kas &amp; Sesi</h1>
        <p className="text-sm text-gray-500">
          Kelola laci kas: buka/tutup sesi, catat uang masuk-keluar, dan cetak X/Z-report.
        </p>
      </div>

      {!session ? (
        <Card className="mx-auto max-w-md">
          <CardHeader title="Buka Sesi Kas" />
          <CardContent>
            <form onSubmit={handleOpen} className="space-y-3">
              <div>
                <Label htmlFor="register">Register</Label>
                <Select
                  id="register"
                  value={registerId}
                  onChange={(e) => setRegisterId(e.target.value)}
                  required
                >
                  <option value="">Pilih register…</option>
                  {(registers.data ?? []).map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="float">Saldo Awal Laci (Rp)</Label>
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
                {openSession.isPending ? "Membuka…" : "Buka Sesi"}
              </Button>
            </form>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Kartu ringkasan sesi aktif */}
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Saldo Awal" value={formatRupiah(report!.openingFloat)} />
            <StatCard
              label="Penjualan Tunai"
              value={formatRupiah(report!.cashSales)}
              sub={`${report!.transactions} transaksi`}
            />
            <StatCard label="Uang Masuk" value={formatRupiah(report!.movementIn)} tone="success" />
            <StatCard label="Uang Keluar" value={formatRupiah(report!.movementOut)} tone="danger" />
          </div>

          <Card className="border-blue-200">
            <CardHeader
              title={`Sesi #${session.id} — ${session.registerName}`}
              action={<Badge variant="success">Aktif</Badge>}
            />
            <CardContent>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-gray-500">Kas harus ada di laci saat ini</p>
                  <p className="text-3xl font-bold text-gray-900">
                    {formatRupiah(report!.expectedCash)}
                  </p>
                  <p className="mt-1 text-xs text-gray-400">
                    Dibuka {formatDateTime(session.openedAt)} oleh {session.cashierName}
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
                    + Uang Masuk
                  </Button>
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setMovementType("out");
                      setActionError(null);
                    }}
                  >
                    − Uang Keluar
                  </Button>
                  <Button variant="secondary" onClick={() => setXReport(report!)}>
                    X-Report
                  </Button>
                  <Button variant="danger" onClick={() => { setCloseOpen(true); setActionError(null); }}>
                    Tutup Sesi (Z)
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Riwayat sesi */}
      <Card>
        <CardHeader title="Riwayat Sesi" />
        <CardContent className="p-0">
          {sessions.isLoading ? (
            <div className="flex justify-center py-8">
              <Spinner />
            </div>
          ) : (sessions.data?.data.length ?? 0) === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-gray-500">Belum ada riwayat sesi</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase text-gray-400">
                  <tr>
                    <th className="px-5 py-2.5 font-semibold">Sesi</th>
                    <th className="px-5 py-2.5 font-semibold">Register</th>
                    <th className="px-5 py-2.5 font-semibold">Kasir</th>
                    <th className="px-5 py-2.5 font-semibold">Status</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Total Penjualan</th>
                    <th className="px-5 py-2.5 text-right font-semibold">Selisih</th>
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
                          <Badge variant="success">Aktif</Badge>
                        ) : (
                          <Badge>Ditutup</Badge>
                        )}
                      </td>
                      <td className="px-5 py-3 text-right font-semibold">
                        {formatRupiah(s.report.netSales)}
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
                        {s.variance === null ? "-" : formatRupiah(s.variance)}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <Button
                          variant="secondary"
                          className="min-h-0 px-2.5 py-1 text-xs"
                          onClick={() =>
                            setPrintNode({ kind: s.status === "open" ? "x" : "z", report: s.report })
                          }
                        >
                          Cetak {s.status === "open" ? "X" : "Z"}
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
        title={movementType === "in" ? "Uang Masuk ke Laci" : "Uang Keluar dari Laci"}
        size="sm"
      >
        <form onSubmit={handleMovement} className="space-y-3">
          <div>
            <Label htmlFor="m-amount">Nominal (Rp)</Label>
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
            <Label htmlFor="m-note">Keterangan</Label>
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
            Simpan
          </Button>
        </form>
      </Modal>

      {/* Modal tutup sesi */}
      <Modal
        open={closeOpen && !!session}
        onClose={() => setCloseOpen(false)}
        title="Tutup Sesi Kas"
        size="sm"
      >
        {report && (
          <form onSubmit={handleClose} className="space-y-3">
            <p className="rounded-lg bg-blue-50 px-3 py-2 text-sm text-blue-800">
              Kas harus ada: <strong>{formatRupiah(report.expectedCash)}</strong>. Hitung uang
              fisik di laci lalu masukkan jumlahnya.
            </p>
            <div>
              <Label htmlFor="c-cash">Uang Dihitung Fisik (Rp)</Label>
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
              <Label htmlFor="c-note">Catatan Penutupan</Label>
              <Input
                id="c-note"
                value={closeNote}
                onChange={(e) => setCloseNote(e.target.value)}
                placeholder="Opsional"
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
              Tutup &amp; Buat Z-Report
            </Button>
          </form>
        )}
      </Modal>

      {/* Hasil Z-report setelah tutup sesi */}
      <Modal open={zReport !== null} onClose={() => setZReport(null)} title="Z-Report — Sesi Ditutup">
        {zReport && (
          <>
            <div
              className={`rounded-lg px-4 py-3 text-sm font-semibold ${
                (zReport.variance ?? 0) === 0
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              Selisih kas: {(zReport.variance ?? 0) >= 0 ? "+" : ""}
              {formatRupiah(zReport.variance ?? 0)}
            </div>
            <div className="mt-3 rounded-xl border border-gray-200 bg-gray-50 py-4">
              <ReportView report={zReport} kind="z" />
            </div>
            <Button
              variant="primary"
              className="mt-4 w-full"
              onClick={() => setPrintNode({ kind: "z", report: zReport })}
            >
              Cetak Z-Report
            </Button>
          </>
        )}
      </Modal>

      {/* Pratinjau X-report */}
      <Modal open={xReport !== null} onClose={() => setXReport(null)} title="X-Report (Sesi Berjalan)">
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
              Cetak X-Report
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
