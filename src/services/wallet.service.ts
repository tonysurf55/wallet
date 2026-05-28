import prisma from "../utils/prisma";
import { NotFoundError } from "../errors/AppError";
import type {
  CreateWalletInput,
  UpdateWalletStatusInput,
} from "../validators/schemas";

export async function createWallet(data: CreateWalletInput) {
  return prisma.wallet.create({
    data: {
      ownerName: data.ownerName,
      currency: data.currency.toUpperCase(),
      balance: BigInt(data.initialBalance),
    },
  });
}

export async function getWalletById(id: string) {
  const wallet = await prisma.wallet.findUnique({ where: { id } });
  if (!wallet) throw new NotFoundError("Wallet", id);
  return wallet;
}

export async function listWallets() {
  return prisma.wallet.findMany({ orderBy: { createdAt: "desc" } });
}

export async function updateWalletStatus(
  id: string,
  data: UpdateWalletStatusInput,
) {
  await getWalletById(id); // throws if not found
  return prisma.wallet.update({
    where: { id },
    data: { status: data.status },
  });
}
