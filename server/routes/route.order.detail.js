import { Router } from "express"
import { OrderDetailController } from "../controllers/order.detail.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/orders/:pedido_id/details
router.get('/:pedido_id/details', OrderDetailController.getAllProducts);

export default router;