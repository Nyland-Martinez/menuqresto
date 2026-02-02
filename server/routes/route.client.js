import { Router } from "express"
import { ClientController } from "../controllers/client.controller.js"
import { verifyAdmin, verifyCajero } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/clients
router.get('/', ClientController.getAllClient);
// Buscar cliente por documento
//GET /api/clients/search/:documento
router.get('/search/:documento', verifyCajero, ClientController.findOneClient);
// POST /api/clients/add_client
//Crear un nuevo cliente
router.post('/add_client', verifyAdmin, ClientController.createClient)

// PATCH /api/clients/:cid/anull
router.patch("/:cid/anull", verifyAdmin, ClientController.annul);
// PUT /api/clients/update_client/:cid
router.put('/update_client/:cid', verifyAdmin, ClientController.updateClientById)

export default router;