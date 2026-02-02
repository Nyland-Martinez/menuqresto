import { db } from '../config/config.db.js'

const create = async (data, client = null) => {
  const cnx = client ?? db;
  const { rows } = await cnx.query(`
    INSERT INTO cliente (nombre, apellido, telefono, documento, direccion, ruc) 
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING *`,
    [
      data.nombre,
      data.apellido,
      data.telefono,
      data.documento,
      data.direccion,
      data.ruc
    ]
  );

  return rows[0];
}

const findAll = async () => {
  const query = {
    text: `
      SELECT * FROM cliente WHERE activo = true`
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneByDocument = async (documento) => {
  const query = {
    text: `
        SELECT * FROM cliente
        WHERE documento = $1 AND activo = true
        `,
    values: [documento]
  }

  const { rows } = await db.query(query)
  return rows[0]
}

const findById = async (cid, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
        SELECT * FROM cliente
        WHERE cid = $1 AND activo = true
        `,
    values: [cid]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const updateById = async (cid, updates, client = null) => {
  const cnx = client ?? db;
  // Extraer las claves y valores del objeto updates
  const fields = Object.keys(updates)
  const values = Object.values(updates)

  // Construir dinámicamente el SET: campo1 = $2, campo2 = $3, ...
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')

  const query = {
    text: `
      UPDATE cliente
      SET ${setClause}
      WHERE cid = $1
      RETURNING *
    `,
    values: [cid, ...values]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const annul = async (cid, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE cliente 
      SET activo = false
      WHERE cid = $1 
      RETURNING *;
    `,
    values: [cid],
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};

export const ClientModel = {
  findAll,
  findOneByDocument,
  create,
  updateById,
  annul,
  findById
}