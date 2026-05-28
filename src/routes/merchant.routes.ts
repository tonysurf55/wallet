import { Router } from "express";
import * as merchantController from "../controllers/merchant.controller";

const router = Router();

router.post("/", merchantController.createMerchant);
router.get("/", merchantController.listMerchants);
router.get("/:id", merchantController.getMerchant);
router.patch("/:id/status", merchantController.updateMerchantStatus);

export default router;
