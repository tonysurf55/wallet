import { Prisma } from "@prisma/client";
import prisma from "../utils/prisma";
import {
  NotFoundError,
  InsufficientFundsError,
  InactiveWalletError,
  InactiveMerchantError,
  DuplicateRequestError,
  RefundNotEligibleError,
} from "../errors/AppError";
import type { ChargeInput, RefundInput } from "../validators/schemas";

// ─── Charge ───────────────────────────────────────────────────────────────

export async function processCharge(data: ChargeInput) {
  // 1. Idempotency check
  const existing = await prisma.transaction.findUnique({
    where: { clientRequestId: data.clientRequestId },
  });
  if (existing) throw new DuplicateRequestError(data.clientRequestId);

  const amount = BigInt(data.amount);

  return prisma.$transaction(async (tx) => {
    // 2. Lock wallet row (SELECT FOR UPDATE)
    const wallets = await tx.$queryRaw<
      Array<{
        id: string;
        balance: bigint;
        status: string;
        currency: string;
      }>
    >`
      SELECT id, balance, status, currency
      FROM wallets
      WHERE id = ${data.walletId}
      FOR UPDATE
    `;

    if (wallets.length === 0) throw new NotFoundError("Wallet", data.walletId);
    const wallet = wallets[0];

    // 3. Validate wallet status
    if (wallet.status !== "ACTIVE") {
      await tx.transaction.create({
        data: {
          walletId: data.walletId,
          merchantId: data.merchantId,
          type: "CHARGE",
          amount,
          currency: data.currency.toUpperCase(),
          status: "DECLINED",
          failureReason: "Wallet is inactive",
          clientRequestId: data.clientRequestId,
        },
      });
      throw new InactiveWalletError(data.walletId);
    }

    // 4. Validate merchant status
    const merchant = await tx.merchant.findUnique({
      where: { id: data.merchantId },
    });
    if (!merchant) throw new NotFoundError("Merchant", data.merchantId);
    if (merchant.status !== "ACTIVE") {
      await tx.transaction.create({
        data: {
          walletId: data.walletId,
          merchantId: data.merchantId,
          type: "CHARGE",
          amount,
          currency: data.currency.toUpperCase(),
          status: "DECLINED",
          failureReason: "Merchant is inactive",
          clientRequestId: data.clientRequestId,
        },
      });
      throw new InactiveMerchantError(data.merchantId);
    }

    // 5. Check sufficient balance
    if (wallet.balance < amount) {
      await tx.transaction.create({
        data: {
          walletId: data.walletId,
          merchantId: data.merchantId,
          type: "CHARGE",
          amount,
          currency: data.currency.toUpperCase(),
          status: "DECLINED",
          failureReason: "Insufficient funds",
          clientRequestId: data.clientRequestId,
        },
      });
      throw new InsufficientFundsError(data.walletId, wallet.balance, amount);
    }

    // 6. Deduct balance
    await tx.wallet.update({
      where: { id: data.walletId },
      data: { balance: { decrement: amount } },
    });

    // 7. Create transaction
    const transaction = await tx.transaction.create({
      data: {
        walletId: data.walletId,
        merchantId: data.merchantId,
        type: "CHARGE",
        amount,
        currency: data.currency.toUpperCase(),
        status: "SUCCESS",
        clientRequestId: data.clientRequestId,
      },
    });

    // 8. Create ledger entry
    await tx.ledgerEntry.create({
      data: {
        walletId: data.walletId,
        transactionId: transaction.id,
        type: "CHARGE",
        amount,
        currency: data.currency.toUpperCase(),
      },
    });

    return transaction;
  });
}

// ─── Refund ───────────────────────────────────────────────────────────────

export async function processRefund(data: RefundInput) {
  // 1. Idempotency check
  const existing = await prisma.transaction.findUnique({
    where: { clientRequestId: data.clientRequestId },
  });
  if (existing) throw new DuplicateRequestError(data.clientRequestId);

  // 2. Validate original transaction
  const original = await prisma.transaction.findUnique({
    where: { id: data.originalTransactionId },
  });
  if (!original)
    throw new NotFoundError("Transaction", data.originalTransactionId);

  if (original.type !== "CHARGE") {
    throw new RefundNotEligibleError(
      "Only CHARGE transactions can be refunded",
      {
        original_transaction_id: data.originalTransactionId,
        original_type: original.type,
      },
    );
  }

  if (original.status !== "SUCCESS") {
    throw new RefundNotEligibleError(
      "Only successful transactions can be refunded",
      {
        original_transaction_id: data.originalTransactionId,
        original_status: original.status,
      },
    );
  }

  const refundAmount = BigInt(data.amount);

  if (refundAmount > original.amount) {
    throw new RefundNotEligibleError(
      "Refund amount cannot exceed original charge amount",
      {
        original_transaction_id: data.originalTransactionId,
        original_amount: original.amount.toString(),
        requested_refund: refundAmount.toString(),
      },
    );
  }

  return prisma.$transaction(async (tx) => {
    // 3. Lock wallet row
    const wallets = await tx.$queryRaw<
      Array<{
        id: string;
        balance: bigint;
        status: string;
      }>
    >`
      SELECT id, balance, status
      FROM wallets
      WHERE id = ${original.walletId}
      FOR UPDATE
    `;

    if (wallets.length === 0)
      throw new NotFoundError("Wallet", original.walletId);

    // 4. Credit balance
    await tx.wallet.update({
      where: { id: original.walletId },
      data: { balance: { increment: refundAmount } },
    });

    // 5. Create refund transaction
    const refundTx = await tx.transaction.create({
      data: {
        walletId: original.walletId,
        merchantId: original.merchantId,
        type: "REFUND",
        amount: refundAmount,
        currency: original.currency,
        status: "SUCCESS",
        originalTransactionId: original.id,
        clientRequestId: data.clientRequestId,
      },
    });

    // 6. Create ledger entry
    await tx.ledgerEntry.create({
      data: {
        walletId: original.walletId,
        transactionId: refundTx.id,
        type: "REFUND",
        amount: refundAmount,
        currency: original.currency,
      },
    });

    return refundTx;
  });
}

// ─── Read ─────────────────────────────────────────────────────────────────

export async function getTransactionById(id: string) {
  const tx = await prisma.transaction.findUnique({ where: { id } });
  if (!tx) throw new NotFoundError("Transaction", id);
  return tx;
}

export async function listTransactions(walletId?: string, merchantId?: string) {
  return prisma.transaction.findMany({
    where: {
      ...(walletId ? { walletId } : {}),
      ...(merchantId ? { merchantId } : {}),
    },
    orderBy: { createdAt: "desc" },
  });
}
