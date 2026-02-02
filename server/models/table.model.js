import { db } from '../config/config.db.js'

const create = async ({ numero, estado_mesa_id, capacidad }) => {
  const query = {
    text: `
            INSERT INTO mesas (numero, estado_mesa_id, capacidad) 
            VALUES ($1, $2, $3)
            RETURNING mid, numero, estado_mesa_id, capacidad
        `,
    values: [numero, estado_mesa_id, capacidad]
  }

  try {
    const { rows } = await db.query(query)
    return rows[0]
  } catch (error) {
    console.error("Error en TableModel.create:", error.message)
    throw new Error("Cannot create table")
  }
}

const findAllTables = async () => {
  const query = {
    text: `
        SELECT * FROM mesas WHERE estado_mesa_id <> 7 AND  estado_mesa_id <> 8 `
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneById = async (mid) => {

  const query = {
    text: `
        SELECT mid, numero, estado_mesa_id, pedido_id FROM mesas
        WHERE mid = $1
        `,
    values: [mid]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const findOneByNumber = async (numero) => {
  const query = {
    text: `
        SELECT mid, numero, estado_mesa_id FROM mesas
        WHERE numero = $1
        `,
    values: [numero]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const updateById = async (mid, updates) => {
  // Extraer las claves y valores del objeto updates
  const fields = Object.keys(updates)
  const values = Object.values(updates)

  // Construir dinámicamente el SET: campo1 = $2, campo2 = $3, ...
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')

  const query = {
    text: `
      UPDATE mesas
      SET ${setClause}
      WHERE mid = $1
      RETURNING mid, numero, estado_mesa_id, capacidad
    `,
    values: [mid, ...values]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const annul = async (mid) => {
  const query = {
    text: `
      UPDATE mesas
      SET estado_mesa_id = 8 
      WHERE mid = $1 
      RETURNING *
    `,
    values: [mid],
  };

  const { rows } = await db.query(query);
  return rows[0];
};

const updateStatus = async (estado, pedido_id, mid) => {
  const query = {
    text: ` 
      UPDATE mesas
      SET estado_mesa_id = (SELECT e_m_id FROM estado_mesa WHERE nombre = $1),
          pedido_id = $2
      WHERE mid = $3
    `,
    values: [estado, pedido_id, mid],
  };

  try {
    const { rows } = await db.query(query); 
    return rows[0];
  } catch (error) {
    console.error("Error en TableModel.updateStatus:", error.message);
    throw new Error("Cannot update table status");
  } 
};
export const TableModel = {
  create,
  findAllTables,
  findOneById,
  updateById,
  annul, 
  updateStatus,
  findOneByNumber
}