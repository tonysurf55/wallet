import prisma from "../utils/prisma";
import { NotFoundError } from "../errors/AppError";

export async function getLedgerEntriesByWallet(walletId: string) {
  const wallet = await prisma.wallet.findUnique({ where: { id: walletId } });
  if (!wallet) throw new NotFoundError("Wallet", walletId);

  return prisma.ledgerEntry.findMany({
    where: { walletId },
    orderBy: { createdAt: "desc" },
  });
}

export async function getLedgerEntriesByTransaction(transactionId: string) {
  const tx = await prisma.transaction.findUnique({
    where: { id: transactionId },
  });
  if (!tx) throw new NotFoundError("Transaction", transactionId);

  return prisma.ledgerEntry.findMany({
    where: { transactionId },
    orderBy: { createdAt: "desc" },
  });
}
