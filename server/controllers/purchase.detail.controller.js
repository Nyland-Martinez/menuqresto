import { PurchaseDetailModel } from "../models/purchase.detail,model.js"
import { PurchaseModel } from "../models/purchase.model.js";

// Obtener un detalle de compra por id
const getPurchaseDetail = async (req, res) => {
    try {
      const { compra_id } = req.params;
      const purchases = await PurchaseModel.findOneById(compra_id);

      if (purchases.length === 0) {
        return res.status(404).json({ message: "Compra no encontrada" });
      }

      const purchase = purchases[0];
      const details = await PurchaseDetailModel.findAllPurchaseDetailsById(compra_id);
   
      if (details.length === 0) {
        return res.status(404).json({ msg: "No se encontraron detalles para esta compra" });
      }

      // Unir los detalles a las compras correspondientes
      const purchaseDetail = { ...purchase, details };

      res.json(purchaseDetail);
    } catch (error) {
      console.error("Error al obtener detalles por id:", error);
      res.status(500).json({ msg: "Error del servidor" });
    }
}

export const DetailPurchaseController = {
    getPurchaseDetail,
}