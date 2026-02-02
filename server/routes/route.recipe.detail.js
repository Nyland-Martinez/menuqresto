import { Router } from "express"
import { RecipeDetailController } from "../controllers/recipe.detail.controller.js"
import { verifyAdmin } from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/recipes/:receta_id/details
router.get('/:receta_id/details', RecipeDetailController.getAllIngredients);

export default router;