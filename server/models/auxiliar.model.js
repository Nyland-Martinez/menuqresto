import { db } from '../config/config.db.js'

const findAllCategories = async () => {
    const query = {
        text: `
        SELECT * FROM categoria`
    }

    const { rows } = await db.query(query)
    return rows
}

const findAllUnits = async () => {
    const query = {
        text: `
        SELECT * FROM unidades_medida`
    }

    const { rows } = await db.query(query)
    return rows
}

const findAllPayMethods = async () => {
    const query = {
        text: `
        SELECT * FROM metodos_pago`
    }

    const { rows } = await db.query(query)
    return rows
}

const findAllTableStatus = async () => {
    const query = {
        text: `
        SELECT * FROM estado_mesa WHERE e_m_id <> 8`
    }

    const { rows } = await db.query(query)
    return rows
}

const findAllStatus = async () => {
    const query = {
        text: `
        SELECT * FROM estado WHERE eid <> 7`
    }

    const { rows } = await db.query(query)
    return rows
}

const update_table_status = async (mid) => {
    const query = {
    text: `
      UPDATE mesas
      SET estado_mesa_id = 5
      WHERE mid = $1 
      RETURNING *;
    `,
    values: [mid],
  };

  const { rows } = await db.query(query);
  return rows[0];
}

const findAllRoles = async () => {
    const query = {
        text: `
        SELECT * FROM roles`
    }

    const { rows } = await db.query(query)
    return rows
}

export const AuxiliarModel = {
    findAllCategories,
    findAllUnits,
    findAllPayMethods,
    findAllStatus,
    update_table_status,
    findAllTableStatus,
    findAllRoles
}