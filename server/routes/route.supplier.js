import { Router } from "express"
import { SupplierController } from "../controllers/supplier.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/suppliers
router.get('/', SupplierController.getAllSupplieres);

// POST /api/suppliers/add_supplier
//Crear un nuevo proveedor
router.post('/add_supplier', verifyAdmin, SupplierController.createSupplier)
// PUT /api/suppliers/update_supplier/:proveedor_id
router.put('/update_supplier/:proveedor_id', verifyAdmin, SupplierController.updateById);
// PATCH /api/suppliers/:proveedor_id/anull
router.patch("/:proveedor_id/anull", verifyAdmin, SupplierController.annul);

export default router;