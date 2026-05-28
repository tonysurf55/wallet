import { Request, Response, NextFunction } from "express";
import * as ledgerService from "../services/ledger.service";

function serializeEntry(entry: { amount: bigint; [key: string]: unknown }) {
  return { ...entry, amount: entry.amount.toString() };
}

export async function getWalletLedger(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const entries = await ledgerService.getLedgerEntriesByWallet(req.params.id);
    res.json(entries.map(serializeEntry));
  } catch (err) {
    next(err);
  }
}

export async function getTransactionLedger(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const entries = await ledgerService.getLedgerEntriesByTransaction(
      req.params.id,
    );
    res.json(entries.map(serializeEntry));
  } catch (err) {
    next(err);
  }
}
