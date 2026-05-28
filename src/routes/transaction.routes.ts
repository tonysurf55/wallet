import { Router } from "express";
import * as txController from "../controllers/transaction.controller";
import * as ledgerController from "../controllers/ledger.controller";

const router = Router();

router.post("/charge", txController.charge);
router.post("/refund", txController.refund);
router.get("/", txController.listTransactions);
router.get("/:id", txController.getTransaction);
router.get("/:id/ledger-entries", ledgerController.getTransactionLedger);

export default router;
