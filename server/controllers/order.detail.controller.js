import { OrderDetailModel } from "../models/orders.details.model.js";
import { OrderModel } from "../models/orders.models.js"

// Obtener todos los productos de un pedido
const getAllProducts = async (req, res) => {
  try {
    const { pedido_id } = req.params;
    const order = await OrderModel.findOneById(pedido_id);

    if (order.length === 0) {
      return res.status(404).json({ msg: "Pedido no encontrado" });
    }

    const details = await OrderDetailModel.findAllDetailById(pedido_id);

    if (details.length === 0) {
      return res.status(404).json({ msg: "No se encontraron detalles para este pedido" });
    }

    const orderDetail = { ...order[0], detalle_pedido: details };
    res.json(orderDetail);
  } catch (error) {
    res.status(500).json({ ok: false, msg: "Error al obtener productos" });
  }
};


export const OrderDetailController = {
  getAllProducts
}
