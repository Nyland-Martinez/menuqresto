import { ClientModel } from "../models/client.model.js"
import { registrarAuditoria } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { db } from "../config/config.db.js";

// Crear un nuevo cliente
const createClient = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const newClient = await ClientModel.create(req.body, client);

    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'cliente',
      id_registro_afectado: newClient.cid,
      accion: ACCIONES.CREATE,
      valores_nuevos: newClient
    }, client);

    await client.query('COMMIT'); // todo OK, confirma cambios
    res.status(201).json(newClient);
  } catch (error) {
    await client.query('ROLLBACK'); // falla algo → deshace todo
    res.status(500).json({ error: error.message });
  } finally {
    client.release(); // libera el cliente
  }
};

// Obtener todos los clientes
const getAllClient = async (req, res) => {
  try {
    const clients = await ClientModel.findAll();
    res.status(200).json(clients);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener clientes', details: error });
  }
};

// Obtener un cliente por nro_documento
const findOneClient = async (req, res) => {
  try {
    const { documento } = req.params;
    const client = await ClientModel.findOneByDocument(documento);

    if (!client) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.status(200).json(client);
  } catch (error) {
    console.error("Error al obtener cliente:", error);
    res.status(500).json({ error: 'Error al obtener cliente' });
  }
};

// Actualizar un cliente por id
const updateClientById = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');

    const { cid } = req.params;
    const updates = req.body;

    // Validación básica
    if (!cid || Object.keys(updates).length === 0) {
      return res.status(400).json({
        error: 'Debe proporcionar el cid y al menos un campo para actualizar.'
      });
    }

    const clienteAnterior = await ClientModel.findById(cid, client);

    if (!clienteAnterior) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Cliente no encontrado.' });
    }

    const actualizado = await ClientModel.updateById(cid, updates, client);

    // Auditoría dentro de la misma transacción
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'cliente',
      id_registro_afectado: cid,
      valores_anteriores: clienteAnterior,
      valores_nuevos: actualizado,
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT'); // todo OK
    res.status(200).json(actualizado);

  } catch (error) {
    await client.query('ROLLBACK'); // error → se deshace todo
    console.error('Error al actualizar cliente:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};

// Eliminar un cliente por id
const annul = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { cid } = req.params;

    const cliente = await ClientModel.findById(cid);

    if (!cliente) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Cliente no encontrado" });
    }
    const result = await ClientModel.annul(cid);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'cliente',
      id_registro_afectado: cid,
      valores_anteriores: cliente,
      valores_nuevos: { ...result },
      accion: ACCIONES.ANULAR
    });

    await client.query('COMMIT');

    res.json({ msg: "Cliente eliminado correctamente", data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: "Error al eliminar Cliente" });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};

export const ClientController = {
  createClient,
  getAllClient,
  findOneClient,
  updateClientById,
  annul
}