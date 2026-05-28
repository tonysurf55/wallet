import { Request, Response, NextFunction } from "express";
import * as walletService from "../services/wallet.service";
import {
  CreateWalletSchema,
  UpdateWalletStatusSchema,
} from "../validators/schemas";

function serializeWallet(wallet: { balance: bigint; [key: string]: unknown }) {
  return { ...wallet, balance: wallet.balance.toString() };
}

export async function createWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = CreateWalletSchema.parse(req.body);
    const wallet = await walletService.createWallet(data);
    res.status(201).json(serializeWallet(wallet));
  } catch (err) {
    next(err);
  }
}

export async function getWallet(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const wallet = await walletService.getWalletById(req.params.id);
    res.json(serializeWallet(wallet));
  } catch (err) {
    next(err);
  }
}

export async function listWallets(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const wallets = await walletService.listWallets();
    res.json(wallets.map(serializeWallet));
  } catch (err) {
    next(err);
  }
}

export async function updateWalletStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = UpdateWalletStatusSchema.parse(req.body);
    const wallet = await walletService.updateWalletStatus(req.params.id, data);
    res.json(serializeWallet(wallet));
  } catch (err) {
    next(err);
  }
}
