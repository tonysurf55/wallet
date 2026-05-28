import { z } from "zod";

// ─── Wallet ────────────────────────────────────────────────────────────────

export const CreateWalletSchema = z.object({
  ownerName: z.string().min(1, "ownerName is required"),
  currency: z.string().length(3, "currency must be a 3-letter ISO code"),
  initialBalance: z
    .number()
    .int("initialBalance must be an integer (minor units)")
    .min(0, "initialBalance cannot be negative")
    .optional()
    .default(0),
});

export const UpdateWalletStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

// ─── Merchant ─────────────────────────────────────────────────────────────

export const CreateMerchantSchema = z.object({
  name: z.string().min(1, "name is required"),
});

export const UpdateMerchantStatusSchema = z.object({
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

// ─── Transaction ──────────────────────────────────────────────────────────

export const ChargeSchema = z.object({
  walletId: z.string().uuid("walletId must be a valid UUID"),
  merchantId: z.string().uuid("merchantId must be a valid UUID"),
  amount: z
    .number()
    .int("amount must be an integer (minor units)")
    .positive("amount must be positive"),
  currency: z.string().length(3, "currency must be a 3-letter ISO code"),
  clientRequestId: z.string().min(1, "clientRequestId is required"),
});

export const RefundSchema = z.object({
  originalTransactionId: z
    .string()
    .uuid("originalTransactionId must be a valid UUID"),
  amount: z
    .number()
    .int("amount must be an integer (minor units)")
    .positive("amount must be positive"),
  clientRequestId: z.string().min(1, "clientRequestId is required"),
});

export type CreateWalletInput = z.infer<typeof CreateWalletSchema>;
export type UpdateWalletStatusInput = z.infer<typeof UpdateWalletStatusSchema>;
export type CreateMerchantInput = z.infer<typeof CreateMerchantSchema>;
export type UpdateMerchantStatusInput = z.infer<
  typeof UpdateMerchantStatusSchema
>;
export type ChargeInput = z.infer<typeof ChargeSchema>;
export type RefundInput = z.infer<typeof RefundSchema>;
