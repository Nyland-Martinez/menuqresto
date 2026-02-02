import { Router } from "express"
import { TableController } from "../controllers/table.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/tables/
router.get('/', TableController.getAllTables);
// GET /api/tables/:mid
router.get('/:mid', TableController.getTableById);

// POST /api/tables/add_table
//Crear una nueva mesa
router.post('/add_table', TableController.createTable);
// PUT /api/tables/update_table/:mid
router.put('/update_table/:mid', TableController.updateTableById);
//PUT /api/tables/:mid/status
router.put('/:mid/status', TableController.updateTableStatus);

// GET /api/tables/search/:numero 
// Buscar mesa por número
router.get('/search/:numero', TableController.searchTableByNumber);
// PATCH /api/tables/:mid/anull
router.patch("/:mid/anull", TableController.annul);

export default router;