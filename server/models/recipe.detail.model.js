import { db } from '../config/config.db.js'

const create = async ({ receta_id, producto_id, cantidad_requerida, unidades_id }) => {
    const query = {
        text: `
            INSERT INTO receta_detalle (receta_id, producto_id, cantidad_requerida, unidades_id) 
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (receta_id, producto_id)
            DO UPDATE SET 
                cantidad_requerida = EXCLUDED.cantidad_requerida,
                unidades_id = EXCLUDED.unidades_id
            RETURNING *;
        `,
        values: [receta_id, producto_id, cantidad_requerida, unidades_id]
    }

    try {
        const { rows } = await db.query(query)
        return rows[0]
    } catch (error) {
        console.error("Error en RecipeDetailModel.create:", error.msg)
        throw new Error("Cannot create recipe detail")
    }
}

const getRecetaDetalle = async (peid) => {
  const query = `
    SELECT rd.producto_id, rd.cantidad_requerida, p.stock_actual
    FROM receta r
    JOIN receta_detalle rd ON r.receta_id = rd.receta_id
    JOIN producto p ON p.pid = rd.producto_id
    WHERE r.peid = $1 AND r.anulado = 0
  `;
  const { rows } = await db.query(query, [peid]);
  return rows;
};

const findAllRecipeDetailById = async (receta_id) => {
    const query = {
        text: `
        SELECT rd.producto_id, p.descripcion AS menu, rd.cantidad_requerida, rd.unidades_id
        FROM receta_detalle rd
        JOIN producto p ON rd.producto_id = p.pid
        WHERE rd.receta_id = $1
        `,
        values: [receta_id]
    }

    const { rows } = await db.query(query)
    return rows
}
const detail = async ({ receta_id, producto_id }) => {
    const query = {
        text: `
        SELECT * FROM receta_detalle WHERE receta_id = $1 AND producto_id = $2`,
        values: [receta_id, producto_id]
    };

    const { rows } = await db.query(query);
    return rows;
}

const updateById = async ({ cantidad_requerida, unidades_id }, receta_id, producto_id ) => {

    const query = {
        text: `
        UPDATE receta_detalle
        SET cantidad_requerida = $1, unidades_id = $2
        WHERE receta_id = $3 AND producto_id = $4
        `,
        values: [cantidad_requerida, unidades_id, receta_id, producto_id]
    };

    const { rows } = await db.query(query);
    return rows[0];
};

const deleteIngredient = async (receta_id, nuevosIds) => {
    const query = {
        text: `
        DELETE FROM receta_detalle 
        WHERE receta_id = $1
        AND producto_id NOT IN (
            SELECT UNNEST($2::int[])
        )`,
        values: [receta_id, nuevosIds]
    };
    const { rows } = await db.query(query);
    return rows[0];
};

export const RecipeDetailModel = {
    create,
    findAllRecipeDetailById,
    updateById,
    detail,
    deleteIngredient,
    getRecetaDetalle
}
