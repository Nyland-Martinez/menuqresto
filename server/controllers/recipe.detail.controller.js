import { RecipeDetailModel } from "../models/recipe.detail.model.js";
import { RecipeModel } from "../models/recipe.model.js"

// Obtener todos los ingredientes de una receta
const getAllIngredients = async (req, res) => {
  try {
    const { receta_id } = req.params;
    const recipes = await RecipeModel.findOneById(receta_id);

    if (recipes.length === 0) {
      return res.status(404).json({ msg: "Receta no encontrada" });
    }

    const recipe = recipes[0];
    const details = await RecipeDetailModel.findAllRecipeDetailById(receta_id);

    if (details.length === 0) {
      return res.status(404).json({ msg: "No se encontraron detalles para esta receta" });
    }

    // Unir los detalles a las recetas correspondientes
    const recipeDetail = { ...recipe, details };

    res.json(recipeDetail);
  } catch (error) {
    res.status(500).json({ ok: false, msg: "Error al obtener ingredientes" });
  }
};

export const RecipeDetailController = {
  getAllIngredients
}
