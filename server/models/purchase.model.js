import { db } from '../config/config.db.js'

const create = async (
  { proveedor_id, usuario_id, fecha_compra, nro_factura, total },
  client = null
) => {
  const cnx = client ?? db;

  const { rows } = await cnx.query(
    `
      INSERT INTO compra (proveedor_id, usuario_id, fecha_compra, nro_factura, total) 
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `,
    [proveedor_id, usuario_id, fecha_compra, nro_factura, total]
  );

  return rows[0];
};

const findAllPurchases = async () => {
    const query = {
        text: `SELECT * FROM compra`
    }

    const { rows } = await db.query(query)
    return rows
}

const findOneById = async (compra_id, client = null) => {
    const cnx = client ?? db;
    const query = {
        text: `
        SELECT c.*, p.nombre AS proveedor
        FROM compra c
        LEFT JOIN proveedor p ON c.proveedor_id = p.proveedor_id
        WHERE c.compra_id = $1
        `,
        values: [compra_id]
    }

    const { rows } = await cnx.query(query)
    return rows[0]
}

const annul = async (compra_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE compra 
      SET anulado = 1 
      WHERE compra_id = $1 
      RETURNING *
    `,
    values: [compra_id],
  };

    const { rows } = await cnx.query(query);
    return rows[0];
};

export const PurchaseModel = {
    create,
    findAllPurchases,
    findOneById,
    annul
}