import { z } from "zod";

export const openSessionSchema = z.object({
  registerId: z.coerce.number().int().positive("Register wajib dipilih"),
  openingFloat: z.coerce
    .number()
    .int("Saldo awal harus bilangan bulat")
    .min(0, "Saldo awal tidak boleh negatif"),
});

export const movementSchema = z.object({
  sessionId: z.coerce.number().int().positive(),
  type: z.enum(["in", "out"]),
  amount: z.coerce.number().int("Nominal harus bilangan bulat").positive("Nominal harus lebih dari 0"),
  note: z.string().trim().min(1, "Keterangan wajib diisi").max(200),
});

export const closeSessionSchema = z.object({
  countedCash: z.coerce.number().int("Uang dihitung harus bilangan bulat").min(0),
  note: z.string().trim().max(200).default(""),
});

export const createRegisterSchema = z.object({
  name: z.string().trim().min(1, "Nama register wajib diisi").max(60),
});

export type OpenSessionInput = z.infer<typeof openSessionSchema>;
export type MovementInput = z.infer<typeof movementSchema>;
export type CloseSessionInput = z.infer<typeof closeSessionSchema>;
