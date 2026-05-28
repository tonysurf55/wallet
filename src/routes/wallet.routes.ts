import { Router } from "express";
import * as walletController from "../controllers/wallet.controller";
import * as ledgerController from "../controllers/ledger.controller";

const router = Router();

router.post("/", walletController.createWallet);
router.get("/", walletController.listWallets);
router.get("/:id", walletController.getWallet);
router.patch("/:id/status", walletController.updateWalletStatus);
router.get("/:id/ledger-entries", ledgerController.getWalletLedger);

export default router;
