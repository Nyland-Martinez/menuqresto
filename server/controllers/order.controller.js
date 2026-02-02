import { OrderDetailModel } from "../models/orders.details.model.js";
import { OrderModel } from "../models/orders.models.js";
import { registrarAuditoria } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { ProductModel } from "../models/product.model.js";
import { db } from "../config/config.db.js";

const createOrder = async (req, res) => {
  const client = await db.connect(); // Conexión transaccional
  try {
    await client.query('BEGIN');

    const { productos, mid, pago_id, eid, cliente_id, total, pagado } = req.body;
    const uid = req.user?.uid ?? 0;
    const clientId = cliente_id ?? 9999;

    // 🔹 Verificar stock antes de crear el pedido
    const resultado = await ProductModel.verificarStock(productos, client);

    if (!resultado.ok) {
      // Lanzamos un error controlado con mensaje claro
      throw new Error(
        `Stock insuficiente: ${resultado.producto} (Disponible: ${resultado.disponible}, Solicitado: ${resultado.solicitado})`
      );
    }

    // 🔹 Crear pedido
    const order = await OrderModel.create(
      { mid, pago_id, eid, cliente_id: clientId, total, pagado },
      client
    );

    // 🔹 Crear detalles del pedido
    for (const item of productos) {
      await OrderDetailModel.create(
        {
          pedido_id: order.pedido_id,
          peid: item.peid,
          cantidad: item.cantidad,
          precio_unitario: item.precio_unitario
        },
        client
      );
    }

    // 🔹 Descontar stock
    await ProductModel.descontarStock(productos, uid, order.pedido_id, client);

    // 🔹 Auditoría
    await registrarAuditoria(
      {
        uid,
        tabla_afectada: 'pedido',
        id_registro_afectado: order.pedido_id,
        accion: ACCIONES.CREATE,
        valores_anteriores: null,
        valores_nuevos: order
      },
      client
    );

    // 🔹 Confirmar transacción
    await client.query('COMMIT');

    res.status(201).json({
      message: "Pedido creado exitosamente",
      order
    });

  } catch (error) {
    // 🔹 Revertir cambios si falla algo
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error('Error al hacer ROLLBACK:', rollbackError);
    }

    console.error('Error en createOrder:', error);

    // 🔹 Devolver error consistente al frontend
    res.status(400).json({
      error: error.message || 'Error al crear pedido'
    });

  } finally {
    client.release(); // Liberar conexión siempre
  }
};


const updatePayment = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    
    const { pedido_id } = req.params; 
    const pedidoId = Number(pedido_id); // casteo a número por seguridad
    const { pago_id } = req.body;

    const pedido = await OrderModel.findOneById(pedidoId, client);

    if (!pedido) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    const order = await OrderModel.updatePayment(
      { pago_id },
      pedidoId,
      client
    );

    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'pedido',
      id_registro_afectado: pedidoId,
      accion: ACCIONES.UPDATE,
      valores_anteriores: pedido,
      valores_nuevos: order
    }, client);

    await client.query('COMMIT');

    res.json({
      message: 'Pago actualizado correctamente',
      order
    });

  } catch (error) {
    await client.query('ROLLBACK');
    console.error(error);
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

// Obtener todas las pedidos
const getAllOrders = async (req, res) => {
  try {
    const orders = await OrderModel.findAllOrders();
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener pedidos', details: error });
  }
};

const getOrderByTable = async (req, res) => {
  const { mid } = req.params;

  try {
    const order = await OrderModel.findByTable(mid);

    if (!order) {
      return res.status(404).json({ message: "No se encontró pedido pendiente para esta mesa" });
    }
    console.log("Pedido encontrado:", order);
    return res.json(order);
  } catch (error) {
    console.error("Error en getOrderByTable:", error.message);
    return res.status(500).json({ error: "Cannot fetch order by table" });
  }
};

const getMesasEstado = async (req, res) => {
  try {
    const status = await OrderModel.getMesasEstado();

    if (!status) {
      return res.status(404).json({ message: "No se estado para este pedido" });
    }
    console.log("Estado de mesa encontrado:", status);
    return res.json(status);
  } catch (error) {
    return res.status(500).json({ error: "Cannot fetch status by table" });
  }
};

const getOrderById = async (req, res) => {
  const { pedido_id } = req.params;

  try {
    const order = await OrderModel.findOneById(pedido_id);

    if (!order) {
      return res.status(404).json({ message: "No se encontró pedido" });
    }
    console.log("Pedido encontrado:", order);
    return res.json(order);
  } catch (error) {
    console.error("Error en getOrderByTable:", error.message);
    return res.status(500).json({ error: "Cannot fetch order by id" });
  }
}

const updateStatus = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    
    const { pedido_id } = req.params;
    const pedidoId = Number(pedido_id);
    const { eid } = req.body;

    const pedido = await OrderModel.findOneById(pedidoId, client)

    if (!pedido) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Pedido no encontrado.' });
    }

    const order = await OrderModel.updateStatus(
      { eid }, pedidoId,
      client
    );

    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'pedido',
      id_registro_afectado: pedido_id,
      accion: ACCIONES.UPDATE,
      valores_anteriores: pedido,
      valores_nuevos: order
    }, client);

    await client.query('COMMIT');

    res.json({
      message: 'Estado del pedido actualizado',
      order
    });

  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
}

export const OrderController = {
  createOrder,
  getAllOrders,
  updatePayment,
  getOrderByTable,
  getMesasEstado,
  getOrderById,
  updateStatus
}