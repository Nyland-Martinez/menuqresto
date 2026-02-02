import { RecipeDetailModel } from "../models/recipe.detail.model.js";
import { RecipeModel } from "../models/recipe.model.js";

// Crear una nueva receta
const createRecipe = async (req, res) => {
  try {
    const { peid, descripcion, ingredientes } = req.body

    if (!ingredientes || ingredientes.length === 0) {
      return res.status(400).json({ error: "Debe agregar al menos un ingrediente" });
    }
    const recipe = await RecipeModel.create({ peid, descripcion });

    // Crear detalles de receta
    const detallesGuardados = [];
    for (const i of ingredientes) {
      const ingrediente = await RecipeDetailModel.create({
        receta_id: recipe.receta_id,
        producto_id: i.producto_id,
        cantidad_requerida: i.cantidad_requerida,
        unidades_id: i.unidades_id
      });
      detallesGuardados.push(ingrediente);
    }
    res.status(201).json({ recipe, ingredientes: detallesGuardados });
  } catch (error) {
    res.status(500).json({ error: 'Error al crear receta', ingredientes: error.msg });
  }
};

// Obtener todas las recetas
const getAllRecipes = async (req, res) => {
  try {
    const recipes = await RecipeModel.findAllRecipes();
    res.status(200).json(recipes);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener recetas', details: error });
  }
};

// Obtener una receta por id
const getRecipeById = async (req, res) => {
  try {
    const { receta_id } = req.params;
    const recipe = await RecipeModel.findOneById(receta_id);
    if (!recipe) {
      return res.status(404).json({ error: 'Receta no encontrada' });
    }

    console.log('Receta encontrada:', recipe);
    res.status(200).json(recipe);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener receta', details: error });
  }
}

// Actualizar una receta por id
const updateRecipe = async (req, res) => {
  const receta_id = parseInt(req.params.receta_id, 10);
  const { peid, descripcion, ingredientes } = req.body;

  try {
    const receta = await RecipeModel.findOneById(receta_id);

    if (!receta) return res.status(404).json({ error: 'Receta no encontrada' });
    // 1. Actualizar datos principales
    await RecipeModel.updateById(receta_id, { peid, descripcion });

    // 2. Obtener los productos enviados desde el front
    const nuevosIds = ingredientes.map(i => i.producto_id);
    
    // 3. Borrar solo los detalles que ya no están en la lista  
    if (nuevosIds.length > 0) {
      await RecipeDetailModel.deleteIngredient(receta_id, nuevosIds);
    }

    // 4. Crear o actualizar cada ingrediente
    for (const ing of ingredientes) {
      const existing = await RecipeDetailModel.detail({
        receta_id,
        producto_id: ing.producto_id
      });

      if (existing.length > 0) {
        await RecipeDetailModel.updateById(
          {
            cantidad_requerida: ing.cantidad_requerida,
            unidades_id: ing.unidades_id
          },
          receta_id,
          ing.producto_id
        );
      } else {
        await RecipeDetailModel.create({
          receta_id,
          producto_id: ing.producto_id,
          cantidad_requerida: ing.cantidad_requerida,
          unidades_id: ing.unidades_id
        });
      }
    }

    return res.json({ msg: "Receta actualizada correctamente" });

  } catch (error) {
    console.error("Error actualizando receta:", error);
    res.status(500).json({ error: "Error actualizando receta" });
  }
};


// Eliminar una receta
const annul = async (req, res) => {
  const { receta_id } = req.params;
  try {
    const result = await RecipeModel.annul(receta_id);

    if (!result) {
      return res.status(404).json({ msg: "Receta no encontrada" });
    }

    res.json({ msg: "Receta eliminada correctamente", data: result });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar receta" });
  }
};

export const RecipeController = {
  createRecipe,
  getAllRecipes,
  getRecipeById,
  updateRecipe,
  annul
}