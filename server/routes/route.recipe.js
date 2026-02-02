import { Router } from "express"
import { RecipeController } from "../controllers/recipe.controller.js"
import { verifyAdmin} from "../middleware/middleware.js"

const router = Router()

//Solo Admin
// GET /api/recipes
router.get('/', RecipeController.getAllRecipes);
// GET /api/recipes/:receta_id
router.get('/:receta_id', RecipeController.getRecipeById);

// POST /api/recipes/add_recipe
//Crear una nueva receta
router.post('/add_recipe', RecipeController.createRecipe);

// PATCH /api/recipes/:receta_id/anull
router.patch("/:receta_id/anull", RecipeController.annul);
// PUT /api/recipes/:receta_id
router.put('/update_recipe/:receta_id', RecipeController.updateRecipe);

export default router;