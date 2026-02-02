import { Router } from "express"
import { MenuController } from "../controllers/menu.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/menus/
router.get('/', MenuController.getAllMenu);
// GET /api/menus/:peid
router.get('/:peid', MenuController.getMenuById)

// POST /api/menus/add_menu
//Crear un nuevo menú
router.post('/add_menu', MenuController.createMenu)

// PATCH /api/menus/:peid/anull
router.patch("/:peid/anull", MenuController.annul);
// PUT /api/menus/update_menu/:peid
router.put('/update_menu/:peid', MenuController.updateMenuById)

export default router;