import { Router } from "express"
import { AuxiliarController } from "../controllers/auxiliar.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/pay_methods
router.get('/pay_methods', AuxiliarController.getAllPayMethods);
// PUT /api/tables/:mid/status
router.put('/tables/:mid/status', AuxiliarController.updateTableStatus);
// GET /api/categories
router.get('/categories', AuxiliarController.getAllCategories);
// GET /api/units
router.get('/units', AuxiliarController.getAllUnits);
// GET /api/table_status
router.get('/table_status', AuxiliarController.getAllTableStatus);
// GET /api/status
router.get('/status', AuxiliarController.getAllStatus);
// GET /api/roles
router.get('/roles', AuxiliarController.getAllRoles);

export default router;