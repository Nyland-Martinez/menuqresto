import { db } from '../config/config.db.js'

const findSalesByPeriod = async () => {
    const query = {
        text: `
        SELECT 
            DATE(fecha_hora) AS fecha_pedido,
            COUNT(*) AS total_pedidos,
            SUM(total) AS total_ventas
        FROM pedido
        GROUP BY fecha_pedido
        ORDER BY fecha_pedido
        `
    }

    const { rows } = await db.query(query)
    return rows
}

const findSalesByProduct = async () => {
    const query = {
        text: `
        SELECT 
            p.nombre,
            DATE(pe.fecha_hora) AS fecha_hora,
            SUM(pd.cantidad) AS total_vendido,
            SUM(pd.subtotal) AS total_ingreso
        FROM pedido_detalle pd
        JOIN producto_elaborado p ON pd.peid = p.peid
        JOIN pedido pe ON pd.pedido_id = pe.pedido_id
        GROUP BY p.nombre, DATE(pe.fecha_hora)
        ORDER BY total_vendido DESC
        `
    }

    const { rows } = await db.query(query)
    return rows
}

const findPurchasesBySupplier = async () => {
    const query = {
        text: `
        SELECT 
            pr.nombre,
            c.fecha_compra,
            COUNT(c.compra_id) AS total_compras,
            SUM(c.total) AS total_gastado
        FROM compra c
        JOIN proveedor pr ON c.proveedor_id = pr.proveedor_id
        WHERE c.anulado = 0
        GROUP BY c.fecha_compra, pr.nombre
        ORDER BY pr.nombre, c.fecha_compra
        `
    }

    const { rows } = await db.query(query)
    return rows
}

const findStockByProduct = async () => {
    const query = {
        text: `
        SELECT 
            descripcion,
            stock_actual,
            stock_min,
            CASE 
                WHEN stock_actual <= stock_min THEN 'CRÍTICO'
                ELSE 'OK'
            END AS estado
        FROM producto
        WHERE estado = 0
        `
    }

    const { rows } = await db.query(query)
    return rows
}

const findTopCustomers = async () => {
    const query = {
        text: `
        SELECT 
            c.cid,
            c.nombre,
            COUNT(p.pedido_id) AS total_pedidos,
            SUM(p.total) AS total_gastado,
            ROUND(AVG(p.total), 2) AS promedio_compra,
            MAX(p.fecha_hora) AS ultima_compra
        FROM cliente c
        JOIN pedido p ON p.cliente_id = c.cid
        WHERE c.cid <> 9999
        GROUP BY c.cid, c.nombre
        ORDER BY total_gastado DESC
        `
    }

    const { rows } = await db.query(query)
    return rows
}

export const ReportModel = {
    findSalesByPeriod,
    findSalesByProduct,
    findPurchasesBySupplier,
    findStockByProduct,
    findTopCustomers
}