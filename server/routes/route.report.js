import { Router } from "express"
import { ReportController } from "../controllers/report.controller.js"
import { verifyAdmin, verifyCajero} from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/reports/sales
router.get('/sales', verifyCajero, ReportController.getSalesByPeriod);
// GET /api/reports/products
router.get('/products', verifyCajero, ReportController.getSalesByProduct);   
// GET /api/reports/stock
router.get('/stock', verifyAdmin, ReportController.getStockByProduct);
// GET /api/reports/purchases
router.get('/purchases', verifyAdmin, ReportController.getPurchasesBySupplier);
// GET /api/reports/top-customers
router.get('/top-customers', verifyCajero, ReportController.getTopCustomers);

export default router;