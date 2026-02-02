import { Router } from "express"
import { DetailPurchaseController } from "../controllers/purchase.detail.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/purchases/:compra_id/details
router.get('/:compra_id/details', DetailPurchaseController.getPurchaseDetail);

export default router;