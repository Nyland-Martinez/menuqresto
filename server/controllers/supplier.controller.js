import { SupplierModel } from "../models/supplier.model.js"
import { registrarAuditoria } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { db } from "../config/config.db.js";

// Crear un nuevo proveedor
const createSupplier = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { nombre, ruc, telefono, email, direccion } = req.body
    const supplier = await SupplierModel.create({ nombre, ruc, telefono, email, direccion }, client);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'proveedor',
      id_registro_afectado: supplier.proveedor_id,
      valores_nuevos: { supplier },
      accion: ACCIONES.CREATE
    }, client);

    await client.query('COMMIT');

    res.status(201).json(supplier);
  } catch (error) {
    await client.query('ROLLBACK'); // falla algo → deshace todo
    res.status(500).json({ error: error.message });
  } finally {
    client.release(); // libera el cliente
  }
};
// Obtener todos los proveedores
const getAllSupplieres = async (req, res) => {
  try {
    const supplieres = await SupplierModel.findAllSupplier();
    res.status(200).json(supplieres);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener proveedores', details: error });
  }
};

// Actualizar un proveedor por id
const updateById = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { proveedor_id } = req.params
    const updates = req.body

    // Validación 
    if (!proveedor_id || Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Debe proporcionar el id y al menos un campo para actualizar.' })
    }

    const supplier = await SupplierModel.findById(proveedor_id, client)

    if (!supplier) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Proveedor no encontrado.' });
    }

    const updatedSupplier = await SupplierModel.updateById(proveedor_id, updates, client)

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'proveedor',
      id_registro_afectado: proveedor_id,
      valores_anteriores: supplier,
      valores_nuevos: { ...updatedSupplier, ...updates },
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT');

    res.status(200).json(updatedSupplier)
  } catch (error) {
    await client.query('ROLLBACK'); // error → se deshace todo
    console.error('Error al actualizar proveedor:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  } finally {
    client.release(); // SIEMPRE liberar
  }
}

// Eliminar proveedor
const annul = async (req, res) => {
  const client = await db.connect();
  
  try {
    await client.query('BEGIN');
    const { proveedor_id } = req.params;

    const supplier = await SupplierModel.findById(proveedor_id);

    if (!supplier) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Proveedor no encontrado" });
    }

    const result = await SupplierModel.annul(proveedor_id);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'proveedor',
      id_registro_afectado: proveedor_id,
      valores_anteriores: supplier,
      valores_nuevos: { ...result, estado: 1 },
      accion: ACCIONES.ANULAR
    });

    await client.query('COMMIT');

    res.json({ msg: "Proveedor eliminado correctamente", data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: "Error al eliminar proveedor" });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};

export const SupplierController = {
  createSupplier,
  getAllSupplieres,
  updateById,
  annul
}
