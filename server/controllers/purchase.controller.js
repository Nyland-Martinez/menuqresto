import { PurchaseModel } from "../models/purchase.model.js"
import { PurchaseDetailModel } from "../models/purchase.detail,model.js"
import { registrarAuditoria, aumentarStockAuditado, reducirStockAuditado } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { db } from "../config/config.db.js";

// Crear una nueva compra
const createPurchase = async (req, res) => {
  const client = await db.connect(); 
  try {
    await client.query('BEGIN');

    const { proveedor_id, usuario_id, fecha_compra, nro_factura, total, detalles } = req.body;

    if (!proveedor_id || !usuario_id || !fecha_compra || !nro_factura || !total) {
      return res.status(400).json({ error: "Datos obligatorios faltantes" });
    }

    if (!detalles || detalles.length === 0) {
      return res.status(400).json({ error: "Debe agregar detalles" });
    }

    // Crear compra principal
    const compra = await PurchaseModel.create({
      proveedor_id,
      usuario_id,
      fecha_compra,
      nro_factura,
      total
    }, client);

    console.log("Compra creada:", compra);

    // Crear detalles de compra + aumentar stock
    const detallesGuardados = [];
    for (const d of detalles) {
      const detalle = await PurchaseDetailModel.create({
        compra_id: compra.compra_id,
        producto_id: d.producto_id,
        cantidad: d.cantidad,
        precio_compra: d.precio_compra
      }, client);
      detallesGuardados.push(detalle);

      // AUMENTAR STOCK del producto
      await aumentarStockAuditado({
        uid: req.user.uid,
        accion: ACCIONES.INVENTARIO_ENTRADA,
        pid: d.producto_id,
        cantidad: d.cantidad,
        referencia: compra.compra_id
      }, client);
    }

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'compra',
      id_registro_afectado: compra.compra_id,
      valores_nuevos: { compra, detalles: detallesGuardados },
      accion: ACCIONES.CREATE
    }, client);

    await client.query('COMMIT');

    return res.status(201).json({
      message: "Compra registrada y stock actualizado",
      compra,
      detalles: detallesGuardados
    });

  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

// Obtener todas las compras
const getAllPurchases = async (req, res) => {
  try {
    const purchases = await PurchaseModel.findAllPurchases();
    res.status(200).json(purchases);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener compras', details: error });
  }
};

// Obtener una compra por id
const getPurchaseById = async (req, res) => {
  try {
    const { compra_id } = req.params;
    const purchase = await PurchaseModel.findOneById(compra_id);
    if (!purchase) {
      return res.status(404).json({ error: 'Compra no encontrada' });
    }

    console.log('Compra encontrada:', purchase);
    res.status(200).json(purchase);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener compra', details: error });
  }
}

const annulPurchase = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { compra_id } = req.params;

    const compra = await PurchaseModel.findOneById(compra_id);

    if (!compra) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Compra no encontrada" });
    }

    if (compra.anulado === 1) {
      return res.status(400).json({ error: 'La compra ya está anulada' });
    }

    const detalles = await PurchaseDetailModel.findAllPurchaseDetailsById(compra_id);

    // Revertir stock
    for (const item of detalles) {
      await reducirStockAuditado({
        uid: req.user.uid,
        accion: ACCIONES.INVENTARIO_REVERSO,
        pid: item.producto_id,
        cantidad: item.cantidad,
        referencia: compra_id
      });
    }

    const result = await PurchaseModel.annul(compra_id);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'compra',
      id_registro_afectado: compra_id,
      valores_anteriores: compra,
      valores_nuevos: { ...result },
      accion: ACCIONES.ANULAR
    });

    await client.query('COMMIT');

    res.json({ msg: "Compra anulada correctamente", data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error("Error al anular compra:", error);
    res.status(500).json({ error: "Error al anular compra" });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};


export const PurchaseController = {
  createPurchase,
  getPurchaseById,
  getAllPurchases,
  annulPurchase
}
