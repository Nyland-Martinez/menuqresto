import { db } from '../config/config.db.js'

const create = async ({ nombre, ruc, telefono, email, direccion }, client = null) => {
  const cnx = client ?? db;
  const { rows } = await cnx.query(`
      INSERT INTO proveedor (nombre, ruc, telefono, email, direccion) 
      VALUES ($1, $2, $3, $4, $5)
      RETURNING proveedor_id, nombre, ruc, telefono, email, direccion
    `,
    [nombre, ruc, telefono, email, direccion]
  )
  return rows[0];
}

const findAllSupplier = async () => {
  const query = {
    text: `
        SELECT * FROM proveedor WHERE estado = 0`
  }

  const { rows } = await db.query(query)
  return rows
}

const findById = async (proveedor_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      SELECT * FROM proveedor WHERE estado = 0 AND proveedor_id = $1`,
    values: [proveedor_id]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const updateById = async (proveedor_id, updates, client = null) => {
  const cnx = client ?? db;
  // Extraer las claves y valores del objeto updates
  const fields = Object.keys(updates)
  const values = Object.values(updates)

  // Construir dinámicamente el SET: campo1 = $2, campo2 = $3, ...
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')

  const query = {
    text: `
      UPDATE proveedor
      SET ${setClause}
      WHERE proveedor_id = $1
      RETURNING proveedor_id, nombre, ruc, telefono, email, direccion
    `,
    values: [proveedor_id, ...values]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const annul = async (proveedor_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE proveedor 
      SET estado = 1 
      WHERE proveedor_id = $1 
      RETURNING *;
    `,
    values: [proveedor_id],
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};

export const SupplierModel = {
  create,
  findAllSupplier,
  updateById,
  annul,
  findById
}