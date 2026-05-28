import { Request, Response, NextFunction } from "express";
import * as txService from "../services/transaction.service";
import { ChargeSchema, RefundSchema } from "../validators/schemas";

function serializeTx(tx: { amount: bigint; [key: string]: unknown }) {
  return { ...tx, amount: tx.amount.toString() };
}

export async function charge(req: Request, res: Response, next: NextFunction) {
  try {
    const data = ChargeSchema.parse(req.body);
    const tx = await txService.processCharge(data);
    res.status(201).json(serializeTx(tx));
  } catch (err) {
    next(err);
  }
}

export async function refund(req: Request, res: Response, next: NextFunction) {
  try {
    const data = RefundSchema.parse(req.body);
    const tx = await txService.processRefund(data);
    res.status(201).json(serializeTx(tx));
  } catch (err) {
    next(err);
  }
}

export async function getTransaction(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const tx = await txService.getTransactionById(req.params.id);
    res.json(serializeTx(tx));
  } catch (err) {
    next(err);
  }
}

export async function listTransactions(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const { walletId, merchantId } = req.query as {
      walletId?: string;
      merchantId?: string;
    };
    const txs = await txService.listTransactions(walletId, merchantId);
    res.json(txs.map(serializeTx));
  } catch (err) {
    next(err);
  }
}
