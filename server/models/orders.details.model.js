import { db } from '../config/config.db.js'

const create = async ({ pedido_id, peid, cantidad, precio_unitario }, client = null) => {
    const bd = client ?? db
    const subtotal = (parseFloat(cantidad) || 0) * (parseFloat(precio_unitario) || 0);

    const { rows } = await bd.query(`
        INSERT INTO pedido_detalle (pedido_id, peid, cantidad, precio_unitario, subtotal)
        VALUES ($1,$2,$3,$4,$5)
        RETURNING *
        `,
        [ pedido_id, peid, cantidad, precio_unitario, subtotal ]
    );

    return rows[0];
};


const findAllDetailById = async (pedido_id, client = null) => {
    const bd = client ?? db
    const query = {
        text: `
        SELECT pd.peid, p.nombre AS menu, p.tipo, pd.cantidad, pd.precio_unitario, pd.subtotal
        FROM pedido_detalle pd
        JOIN producto_elaborado p ON pd.peid = p.peid
        WHERE pd.pedido_id = $1
        `,
        values: [pedido_id]
    }

    const { rows } = await bd.query(query)
    return rows
}

const detail = async ({ pedido_id, peid }) => {
    const query = {
        text: `
        SELECT * FROM pedido_detalle WHERE pedido_id = $1 AND peid = $2`,
        values: [pedido_id, peid]
    };

    const { rows } = await db.query(query);
    return rows;
}

const deleteOrderDetail = async (pedido_id, nuevosIds) => {
    const query = {
        text: `
        DELETE FROM pedido_detalle 
        WHERE pedido_id = $1
        AND peid NOT IN (
            SELECT UNNEST($2::int[])
        )`,
        values: [pedido_id, nuevosIds]
    };
    const { rows } = await db.query(query);
    return rows[0];
};

export const OrderDetailModel = {
    create,
    findAllDetailById,
    detail,
    deleteOrderDetail
}