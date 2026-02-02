import { db } from '../config/config.db.js'
import { ProductModel } from '../models/product.model.js';

export const registrarAuditoria = async ({uid, tabla_afectada, id_registro_afectado, accion, valores_anteriores, valores_nuevos}, client = null) => {
    const bd = client ?? db
    await bd.query(
        `
        INSERT INTO auditoria
        (uid, tabla_afectada, id_registro_afectado, accion, valores_anteriores, valores_nuevos)
        VALUES ($1, $2, $3, $4, $5, $6)
        `,
        [
            uid,
            tabla_afectada,
            id_registro_afectado,
            accion,
            valores_anteriores ?? null,
            valores_nuevos
        ]
    );
};

export const aumentarStockAuditado = async ({
    uid,
    accion,
    pid,
    cantidad,
    referencia  
}, client = db) => {
    // Obtener stock antes
    const stockAntes = await ProductModel.obtenerStock(pid, client);

    // Aumentar stock
    await ProductModel.aumentarStock(pid, cantidad, client);

    // Obtener stock después
    const stockDespues = await ProductModel.obtenerStock(pid, client);

    // Registrar auditoría
    await client.query(
    `
    INSERT INTO auditoria
      (uid, accion, tabla_afectada, id_registro_afectado, valores_anteriores, valores_nuevos)
    VALUES ($1, $2, 'producto', $3, $4, $5)
    `,
        [
            uid,
            accion,
            pid,
            JSON.stringify({ stock_actual: stockAntes }),
            JSON.stringify({
                stock_actual: stockDespues,
                cantidad,
                referencia
            })
        ]
    );
};

export const reducirStockAuditado = async ({
    uid,
    accion,
    pid,
    cantidad,
    referencia
}, client = db) => {
    // Obtener stock antes
    const stockAntes = await ProductModel.obtenerStock(pid, client);

    // Reducir stock
    await ProductModel.reducirStock(pid, cantidad, client);

    // Obtener stock después
    const stockDespues = await ProductModel.obtenerStock(pid, client);

    // Registrar auditoría
    await client.query(
    `
    INSERT INTO auditoria
      (uid, accion, tabla_afectada, id_registro_afectado, valores_anteriores, valores_nuevos)
    VALUES ($1, $2, 'producto', $3, $4, $5)
    `,
        [
            uid,
            accion,
            pid,
            JSON.stringify({ stock_actual: stockAntes }),
            JSON.stringify({
                stock_actual: stockDespues,
                cantidad,
                referencia
            })
        ]
    );
};

export const auditarInventario = async ({
    uid,
    accion,
    pid,
    stockAntes,
    stockDespues,
    cantidad,
    referencia
}, client = db) => {
    await client.query(
    `
    INSERT INTO auditoria
    (uid, accion, tabla_afectada, id_registro_afectado, valores_anteriores, valores_nuevos)
    VALUES ($1, $2, 'producto', $3, $4, $5)
    `,
        [
            uid,
            accion,
            pid,
            JSON.stringify({ stock_actual: stockAntes }),
            JSON.stringify({
                stock_actual: stockDespues,
                cantidad,
                referencia
            })
        ]
    );
};

