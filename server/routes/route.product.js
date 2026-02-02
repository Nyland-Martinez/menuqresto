import { Router } from "express"
import { ProductController } from "../controllers/product.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/products/
router.get('/',ProductController.getAllProducts);
// GET /api/products/:pid
router.get('/:pid', verifyAdmin, ProductController.getProductById)
// GET /api/products/stock_min
router.get('/stock_min', verifyAdmin, ProductController.productosStockBajo);
// POST /api/products/add_product
//Crear un nuevo producto
router.post('/add_product', verifyAdmin, ProductController.createProduct)
// PATCH /api/products/:pid/anull
router.patch("/:pid/anull", verifyAdmin, ProductController.annul);
// PUT /api/products/update_product/:pid
router.put('/update_product/:pid', verifyAdmin, ProductController.updateProductById)

export default router;