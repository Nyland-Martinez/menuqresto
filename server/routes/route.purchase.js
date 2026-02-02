import { Router } from "express"
import { PurchaseController } from "../controllers/purchase.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/purchases/
router.get('/', verifyAdmin, PurchaseController.getAllPurchases);
// GET /api/purchases/:compra_id
router.get('/:compra_id', verifyAdmin, PurchaseController.getPurchaseById);

// POST /api/purchases/add_purchase
//Crear una nueva compra
router.post('/add_purchase', verifyAdmin, PurchaseController.createPurchase);

// PATCH /api/purchases/:compra_id/anull
router.patch("/:compra_id/anull", verifyAdmin, PurchaseController.annulPurchase);

export default router;