import { db } from '../config/config.db.js'

const create = async ({ mid, pago_id, eid, cliente_id, total, pagado }, client = null) => {
  const cnx = client ?? db;
  const { rows } = await cnx.query(
    `INSERT INTO pedido (mid, pago_id, eid, cliente_id, total, pagado)
     VALUES ($1,$2,$3,$4,$5,$6)
     RETURNING *`,
    [
      mid, pago_id, eid, cliente_id, total, pagado
    ]
  );

  return rows[0];
};

const findAllOrders = async () => {
  const query = {
    text: `
        SELECT 
          p.*,
          c.nombre as cliente_nombre,
          c.apellido as cliente_apellido,
          c.documento,
          c.telefono as cliente_telefono
        FROM pedido p
        LEFT JOIN cliente c ON p.cliente_id = c.cid
        WHERE DATE(p.fecha_hora) = CURRENT_DATE AND p.eid <> 3 
        `
    /*WHERE DATE(p.fecha_hora) = CURRENT_DATE AND p.eid <> 3*/
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneById = async (pedido_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      SELECT * FROM pedido
      WHERE pedido_id = $1
    `,
    values: [pedido_id]
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};


const updatePayment = async ({ pago_id }, pedido_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE pedido
      SET pagado = true, pago_id = $1
      WHERE pedido_id = $2
      RETURNING *;
    `,
    values: [pago_id, pedido_id]
  };

  try {
    const { rows } = await cnx.query(query);
    return rows[0];
  } catch (error) {
    console.error("Error en OrderModel.updatePayment:", error.message);
    throw new Error("Cannot update order payment");
  }
};

const findByTable = async (mid) => {
  const query = {
    text: `
      SELECT * FROM pedido 
      WHERE mid = $1 AND pagado = false
      ORDER BY fecha_hora DESC
      LIMIT 1
    `,
    values: [mid]
  };

  const { rows } = await db.query(query);
  return rows[0];
};

const getMesasEstado = async () => {
  const query = {
    text: `
    SELECT DISTINCT ON (mesas.mid)
        mesas.mid AS id,
        mesas.numero,
        mesas.capacidad,
        estado_mesa.nombre AS estado_mesa,
        pedido.pedido_id AS order_id,
        cliente.nombre AS cliente,
        CASE 
          WHEN pedido.pedido_id IS NOT NULL THEN 'ocupada' 
          ELSE 'disponible'
        END AS estado_calculado
    FROM mesas
    LEFT JOIN pedido 
      ON pedido.mid = mesas.mid
      AND pedido.eid = 1 OR pedido.eid = 2
      AND DATE(pedido.fecha_hora) = CURRENT_DATE
    LEFT JOIN cliente 
      ON cliente.cid = pedido.cliente_id
    LEFT JOIN estado_mesa 
      ON estado_mesa.e_m_id = mesas.estado_mesa_id
    ORDER BY mesas.mid, pedido.fecha_hora DESC
    `,
  };
  const { rows } = await db.query(query);
  return rows;
};

const updateStatus = async ({ eid }, pedido_id, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE pedido
      SET eid = $1
      WHERE pedido_id = $2
      RETURNING *;
    `,
    values: [eid, pedido_id]
  };

  try {
    const { rows } = await cnx.query(query);
    return rows[0];
  } catch (error) {
    console.error("Error en OrderModel.updateStatus:", error.message);
    throw new Error("Cannot update order status");
  }
};

export const OrderModel = {
  create,
  getMesasEstado,
  findAllOrders,
  findOneById,
  updateStatus,
  updatePayment,
  findByTable
}
