import { db } from '../config/config.db.js'

const create = async ({ nombre, descripcion, cat_id, precio_unitario, imagen_url, porciones, tiempo_preparacion, tipo }) => {
  const query = {
    text: `
      INSERT INTO producto_elaborado (nombre, descripcion, cat_id, precio_unitario, imagen_url, porciones, tiempo_preparacion, tipo, producto_id)
      SELECT CAST($1 AS varchar), CAST($2 AS varchar), CAST($3 AS integer), CAST($4 AS numeric),
             CAST($5 AS varchar), CAST($6 AS integer), CAST($7 AS varchar), CAST($8 AS varchar), p.pid
      FROM producto p
      WHERE p.descripcion = $1
      RETURNING *
    `,
    values: [nombre, descripcion, cat_id, precio_unitario, imagen_url, porciones, tiempo_preparacion, tipo]
  }

  try {
    const { rows } = await db.query(query)
    return rows[0]
  } catch (error) {
    console.error("Error en MenuModel.create:", error.message)
    throw new Error("Cannot create menu item")
  }
}

const findAllMenus = async () => {
  const query = {
    text: `
      SELECT * FROM producto_elaborado WHERE estado = 0`
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneById = async (peid) => {

  const query = {
    text: `
      SELECT * FROM producto_elaborado
      WHERE peid = $1
      `,
    values: [peid]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const updateById = async (peid, updates) => {
  // Extraer las claves y valores del objeto updates
  const fields = Object.keys(updates)
  const values = Object.values(updates)

  // Construir dinámicamente el SET: campo1 = $2, campo2 = $3, ...
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')

  const query = {
    text: `
      UPDATE producto_elaborado
      SET ${setClause}
      WHERE peid = $1
      RETURNING *
    `,
    values: [peid, ...values]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const annul = async (peid) => {
  const query = {
    text: `
      UPDATE producto_elaborado 
      SET estado = 1 
      WHERE peid = $1 
      RETURNING *;
    `,
    values: [peid],
  };

  const { rows } = await db.query(query);
  return rows[0];
};

export const MenuModel = {
  create,
  findAllMenus,
  findOneById,
  updateById,
  annul
}