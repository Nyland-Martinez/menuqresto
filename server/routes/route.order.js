import { Router } from "express"
import { OrderController } from "../controllers/order.controller.js"
import { optionalAuth, verifyCajero, verifyAdmin} from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/orders
router.get('/', OrderController.getAllOrders);
//GET /api/orders/:pedido_id
router.get('/:pedido_id', OrderController.getOrderById)
// GET /api/orders/tables/status
router.get('/tables/status', OrderController.getMesasEstado);
// GET /orders/by_table/:mid
router.get('/by_table/:mid', OrderController.getOrderByTable);
// POST /api/orders/add_order
//Crear un nuevo pedido
router.post('/add_order', optionalAuth, OrderController.createOrder);
// UPDATE /api/orders/update_payment/:pedido_id
router.put('/update_payment/:pedido_id', verifyAdmin, OrderController.updatePayment);
//  UPDATE /api/orders/:pedido_id/status
router.put("/:pedido_id/status", verifyAdmin, OrderController.updateStatus);

export default router;