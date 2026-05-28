import prisma from "../utils/prisma";
import { NotFoundError } from "../errors/AppError";
import type {
  CreateMerchantInput,
  UpdateMerchantStatusInput,
} from "../validators/schemas";

export async function createMerchant(data: CreateMerchantInput) {
  return prisma.merchant.create({
    data: { name: data.name },
  });
}

export async function getMerchantById(id: string) {
  const merchant = await prisma.merchant.findUnique({ where: { id } });
  if (!merchant) throw new NotFoundError("Merchant", id);
  return merchant;
}

export async function listMerchants() {
  return prisma.merchant.findMany({ orderBy: { createdAt: "desc" } });
}

export async function updateMerchantStatus(
  id: string,
  data: UpdateMerchantStatusInput,
) {
  await getMerchantById(id); // throws if not found
  return prisma.merchant.update({
    where: { id },
    data: { status: data.status },
  });
}
