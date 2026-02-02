import { Router } from "express"
import { getAuditoria } from "../controllers/auth.controller.js";
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/auth
router.get('/', verifyAdmin, getAuditoria);

export default router;