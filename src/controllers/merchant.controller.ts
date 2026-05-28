import { Request, Response, NextFunction } from "express";
import * as merchantService from "../services/merchant.service";
import {
  CreateMerchantSchema,
  UpdateMerchantStatusSchema,
} from "../validators/schemas";

export async function createMerchant(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = CreateMerchantSchema.parse(req.body);
    const merchant = await merchantService.createMerchant(data);
    res.status(201).json(merchant);
  } catch (err) {
    next(err);
  }
}

export async function getMerchant(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const merchant = await merchantService.getMerchantById(req.params.id);
    res.json(merchant);
  } catch (err) {
    next(err);
  }
}

export async function listMerchants(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const merchants = await merchantService.listMerchants();
    res.json(merchants);
  } catch (err) {
    next(err);
  }
}

export async function updateMerchantStatus(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  try {
    const data = UpdateMerchantStatusSchema.parse(req.body);
    const merchant = await merchantService.updateMerchantStatus(
      req.params.id,
      data,
    );
    res.json(merchant);
  } catch (err) {
    next(err);
  }
}
