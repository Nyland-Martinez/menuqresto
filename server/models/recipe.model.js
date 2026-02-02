import { db } from '../config/config.db.js'

const create = async ({ peid, descripcion }) => {
  const query = {
    text: `
            INSERT INTO receta (peid, descripcion) 
            VALUES ($1, $2)
            RETURNING receta_id, peid, descripcion
        `,
    values: [peid, descripcion]
  }

  try {
    const { rows } = await db.query(query)
    return rows[0]
  } catch (error) {
    console.error("Error en RecipeModel.create:", error.message)
    throw new Error("Cannot create recipe")
  }
}

const findAllRecipes = async () => {
  const query = {
    text: `
        SELECT * FROM receta WHERE anulado = 0`
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneById = async (receta_id) => {

  const query = {
    text: `
        SELECT * FROM receta
        WHERE receta_id = $1
        `,
    values: [receta_id]
  }

  const { rows } = await db.query(query)
  return rows
}

const updateById = async (receta_id, { peid, descripcion }) => {
  const query = {
    text: `
      UPDATE receta
      SET peid = $2, descripcion = $3
      WHERE receta_id = $1
      RETURNING receta_id, peid, descripcion
    `,
    values: [receta_id, peid, descripcion]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const annul = async (receta_id) => {
  const query = {
    text: `
      UPDATE receta 
      SET anulado = 1 
      WHERE receta_id = $1 
      RETURNING *;
    `,
    values: [receta_id],
  };

  const { rows } = await db.query(query);
  return rows[0];
};

export const RecipeModel = {
  create,
  findAllRecipes,
  findOneById,
  updateById,
  annul
}
