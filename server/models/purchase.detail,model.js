import { db } from '../config/config.db.js'

const create = async ({ compra_id, producto_id, cantidad, precio_compra }, client = null) => {
    const cnx = client ?? db;
    const subtotal = (parseFloat(cantidad) || 0) * (parseFloat(precio_compra) || 0);
    const { rows } = await cnx.query( `
        INSERT INTO compra_detalle (compra_id, producto_id, cantidad, precio_compra, subtotal)
        VALUES ($1 ,$2 ,$3, $4, $5)
        RETURNING *
        `,
        [compra_id, producto_id, cantidad, precio_compra, subtotal]
  )
  return rows[0];
}

const findAllPurchaseDetailsById = async (compra_id, client = null) => {
    const bd = client ?? db
    const query = {
        text: `
            SELECT d.producto_id, p.descripcion AS descripcion, d.cantidad, d.precio_compra,
                subtotal AS subtotal
            FROM compra_detalle d
            JOIN producto p ON d.producto_id = p.pid
            WHERE d.compra_id = $1`,
        values: [compra_id]
    }

    const { rows } = await bd.query(query)
    return rows
}

export const PurchaseDetailModel = {
    create,
    findAllPurchaseDetailsById
}