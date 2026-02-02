import { Router } from "express"
import { UserController } from "../controllers/user.controller.js"
import { verifyAdmin, verifyToken, verifyAdminOrSelf} from "../middleware/middleware.js"

const router = Router()

// GET / api/users/
router.get('/', UserController.findAllUsers)
router.get('/current', verifyToken, UserController.getCurrentUser)
// POST /api/users/register
// Registro de usuario nuevo
router.post('/register', UserController.register)
// POST /api/users/session
// Login de usuario
router.post('/session', UserController.login)

// Cerrar sesión
router.delete('/session', UserController.logoutUser)

router.put('/update_user/:uid', verifyToken, verifyAdminOrSelf, UserController.updateUserById);

router.post('/create_user', verifyAdmin, UserController.createUser);

// Actualizar contraseña
router.put('/update_password/:uid', verifyToken, UserController.updatePasswordById)
//Recuperar contrsaseña a traves de gmail
router.post('/send_recovery_email', UserController.sendEmail);
router.post('/verify_otp', UserController.verifyOtp);
router.post('/reset_password', UserController.resetPassword);

//Eliminar usuario
router.patch('/delete_user/:uid', verifyAdmin, UserController.annul);
export default router;
