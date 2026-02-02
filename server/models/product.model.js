import { db } from '../config/config.db.js'
import { ACCIONES } from '../constants/auditoria.js'
import { auditarInventario } from '../utils/auditoria.js'

const create = async (data, client = null) => {
  const cnx = client ?? db;
  const { rows } = await cnx.query(`
    INSERT INTO producto (descripcion, costo_unitario, stock_min, unidades_id, cat_id) 
    VALUES ($1, $2, $3, $4, $5)
    RETURNING pid, descripcion, cat_id, costo_unitario, stock_min, stock_actual, unidades_id
    `,
    [
      data.descripcion,
      data.costo_unitario,
      data.stock_min,
      data.unidades_id,
      data.cat_id
    ]
  )
  return rows[0];
}

const findAllProducts = async () => {
  const query = {
    text: `
        SELECT pid, descripcion, costo_unitario, stock_min, stock_actual, unidades_id, cat_id, estado FROM producto
        WHERE estado = 0`
  }

  const { rows } = await db.query(query)
  return rows
}

const findOneById = async (pid, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      SELECT descripcion, costo_unitario, stock_min, stock_actual, unidades_id, cat_id, estado FROM producto
      WHERE pid = $1
      `,
    values: [pid]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const updateById = async (pid, updates, client = null) => {
  const cnx = client ?? db;
  // Extraer las claves y valores del objeto updates
  const fields = Object.keys(updates)
  const values = Object.values(updates)

  // Construir dinámicamente el SET: campo1 = $2, campo2 = $3, ...
  const setClause = fields.map((field, index) => `${field} = $${index + 2}`).join(', ')

  const query = {
    text: `
      UPDATE producto
      SET ${setClause}
      WHERE pid = $1
      RETURNING pid, descripcion, costo_unitario, stock_min, stock_actual, unidades_id, cat_id
    `,
    values: [pid, ...values]
  }

  const { rows } = await cnx.query(query)
  return rows[0]
}

const annul = async (pid, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE producto 
      SET estado = 1 
      WHERE pid = $1 
      RETURNING *;
    `,
    values: [pid],
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};

const aumentarStock = async (pid, cantidad, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE producto
      SET stock_actual = stock_actual + $1
      WHERE pid = $2
      RETURNING pid, stock_actual;
    `,
    values: [cantidad, pid]
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};

const MAP_UNIDADES = {
  kg: { tipo: 'MEDIBLE', base: 'g', factor: 1000 },
  gm: { tipo: 'MEDIBLE', base: 'g', factor: 1 },

  ls: { tipo: 'MEDIBLE', base: 'ml', factor: 1000 },
  ml: { tipo: 'MEDIBLE', base: 'ml', factor: 1 },
  cc: { tipo: 'MEDIBLE', base: 'ml', factor: 1 },

  ud: { tipo: 'UNIDAD', base: 'ud', factor: 1 }
};

const validarCompatibilidad = (uReceta, uProducto) => {
  const r = MAP_UNIDADES[uReceta];
  const p = MAP_UNIDADES[uProducto];

  if (!r || !p) {
    throw new Error('Unidad desconocida');
  }

  // unidad vs medible
  if (r.tipo !== p.tipo) {
    throw new Error(
      `Unidad incompatible: ${uReceta} no es compatible con ${uProducto}`
    );
  }

  // medible pero distinta base (peso vs volumen) 
  if (
    r.tipo === 'MEDIBLE' &&
    r.base !== p.base
  ) {
    throw new Error(
      `No se puede convertir ${uReceta} a ${uProducto}`
    );
  }
};

const convertirUnidad = (cantidad, uReceta, uProducto) => {
  validarCompatibilidad(uReceta, uProducto);

  // unidad → unidad (no convierte)
  if (uReceta === 'ud') {
    return cantidad;
  }

  const r = MAP_UNIDADES[uReceta];
  const p = MAP_UNIDADES[uProducto];

  const enBase = cantidad * r.factor;
  return enBase / p.factor;
};

const descontarStock = async (productos, uid, referencia, client = null) => {
  const cnx = client ?? db;

  for (const item of productos) {

    // ============================
    // PRODUCTO SIMPLE
    // ============================
    if (item.tipo === 'SIMPLE') {

      const { rows } = await cnx.query({
        text: `
          SELECT p.pid, p.stock_actual, p.stock_min
          FROM producto p
          JOIN producto_elaborado pe ON pe.producto_id = p.pid
          WHERE pe.peid = $1
        `,
        values: [item.peid]
      });

      if (rows.length === 0)
        throw new Error(`Producto elaborado ${item.peid} no vinculado`);

      const producto = rows[0];

      const stockAntes = producto.stock_actual;
      const stockDespues = stockAntes - item.cantidad;

      if (stockDespues < 0)
        throw new Error(`Stock insuficiente producto ${producto.pid}`);

      await cnx.query({
        text: `
          UPDATE producto
          SET stock_actual = $1
          WHERE pid = $2
        `,
        values: [stockDespues, producto.pid]
      });

      await auditarInventario({
        uid,
        accion: ACCIONES.INVENTARIO_SALIDA,
        pid: producto.pid,
        stockAntes,
        stockDespues,
        cantidad: item.cantidad,
        referencia
      }, cnx);
    }

    // ============================
    // PRODUCTO ELABORADO
    // ============================
    if (item.tipo === 'ELABORADO') {

      const { rows: ingredientes } = await cnx.query({
        text: `
          SELECT 
            rd.producto_id,
            rd.cantidad_requerida,
            ur.parametro AS unidad_receta,
            p.stock_actual,
            p.stock_min,
            up.parametro AS unidad_producto
          FROM receta r
          JOIN receta_detalle rd ON r.receta_id = rd.receta_id
          JOIN producto p ON rd.producto_id = p.pid
          JOIN unidades_medida ur ON rd.unidades_id = ur.unidades_id
          JOIN unidades_medida up ON p.unidades_id = up.unidades_id
          WHERE r.peid = $1
            AND r.anulado = 0
        `,
        values: [item.peid]
      });

      for (const ing of ingredientes) {

        const cantidadConvertida = convertirUnidad(
          ing.cantidad_requerida,
          ing.unidad_receta,
          ing.unidad_producto
        );

        const total = cantidadConvertida * item.cantidad;

        if (ing.stock_actual - total < 0)
          throw new Error(`Stock insuficiente ingrediente ${ing.producto_id}`);

        const stockAntes = ing.stock_actual;
        const stockDespues = stockAntes - total;

        await cnx.query({
          text: `
            UPDATE producto
            SET stock_actual = $1
            WHERE pid = $2
          `,
          values: [stockDespues, ing.producto_id]
        });

        await auditarInventario({
          uid,
          accion: ACCIONES.INVENTARIO_SALIDA,
          pid: ing.producto_id,
          stockAntes,
          stockDespues,
          cantidad: total,
          referencia
        }, cnx);
      }
    }
  }

  return { success: true };
};

const reducirStock = async (pid, cantidad, client = null) => {
  const cnx = client ?? db;
  const query = {
    text: `
      UPDATE producto
      SET stock_actual = GREATEST(stock_actual - $1, 0)
      WHERE pid = $2
      RETURNING pid, stock_actual;
    `,
    values: [cantidad, pid]
  };

  const { rows } = await cnx.query(query);
  return rows[0];
};

const getStockBajo = async () => {
  const query = {
    text: `
      SELECT 
        pid,
        descripcion,
        stock_actual,
        stock_min
      FROM producto
      WHERE stock_actual <= stock_min
      ORDER BY stock_actual ASC;
    `
  };
  const { rows } = await db.query(query);
  return rows;
}

const obtenerStock = async (pid, client = null) => {
  const cnx = client ?? db;
  const { rows } = await cnx.query(
    'SELECT stock_actual FROM producto WHERE pid = $1',
    [pid]
  );
  return rows[0].stock_actual;
};

const verificarStock = async (productos, client = null) => {
  const cnx = client ?? db;
  for (const item of productos) {

    /* ============================
       PRODUCTO SIMPLE
    ============================ */
    if (item.tipo === 'SIMPLE') {

      const { rows } = await cnx.query(
        `
        SELECT p.pid, p.descripcion, p.stock_actual
        FROM producto p
        JOIN producto_elaborado pe ON pe.producto_id = p.pid
        WHERE pe.peid = $1
        `,
        [item.peid]
      );

      if (!rows.length) {
        throw new Error(`Producto simple ${item.peid} no vinculado`);
      }

      const producto = rows[0];

      if (producto.stock_actual < item.cantidad) {
        return {
          ok: false,
          tipo: 'SIMPLE',
          producto: producto.descripcion,
          disponible: producto.stock_actual,
          solicitado: item.cantidad
        };
      }
    }

    /* ============================
       PRODUCTO ELABORADO
    ============================ */
    if (item.tipo === 'ELABORADO') {

      const { rows: ingredientes } = await cnx.query(
        `
        SELECT 
          rd.producto_id,
          rd.cantidad_requerida,
          ur.parametro AS unidad_receta,
          p.stock_actual,
          up.parametro AS unidad_producto,
          p.descripcion
        FROM receta r
        JOIN receta_detalle rd ON r.receta_id = rd.receta_id
        JOIN producto p ON rd.producto_id = p.pid
        JOIN unidades_medida ur ON rd.unidades_id = ur.unidades_id
        JOIN unidades_medida up ON p.unidades_id = up.unidades_id
        WHERE r.peid = $1
          AND r.anulado = 0
        `,
        [item.peid]
      );

      if (!ingredientes.length) {
        throw new Error(`Receta no encontrada para peid ${item.peid}`);
      }

      for (const ing of ingredientes) {
        const cantidadConvertida = convertirUnidad(
          ing.cantidad_requerida,
          ing.unidad_receta,
          ing.unidad_producto
        );

        const totalNecesario = cantidadConvertida * item.cantidad;

        if (ing.stock_actual < totalNecesario) {
          return {
            ok: false,
            tipo: 'ELABORADO',
            producto: ing.descripcion,
            disponible: ing.stock_actual,
            solicitado: totalNecesario
          };
        }
      }
    }
  }

  return { ok: true };
};

export const ProductModel = {
  create,
  findAllProducts,
  findOneById,
  updateById,
  annul,
  aumentarStock,
  reducirStock,
  getStockBajo,
  descontarStock,
  obtenerStock,
  verificarStock
}