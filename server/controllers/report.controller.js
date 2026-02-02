import { ReportModel } from "../models/report.model.js"

// Obtener Reporte de Ventas por Período
const getSalesByPeriod = async (req, res) => {
  try {
    const sales = await ReportModel.findSalesByPeriod();
    res.status(200).json(sales);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte', details: error });
  }
};

// Obtener Reporte de Ventas por Producto
const getSalesByProduct = async (req, res) => {
  try {
    const sales = await ReportModel.findSalesByProduct();
    res.status(200).json(sales);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte', details: error });
  }
};

// Obtener Reporte de Compras por Proveedor
const getPurchasesBySupplier = async (req, res) => {
  try {
    const purchases = await ReportModel.findPurchasesBySupplier();
    res.status(200).json(purchases);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte', details: error });
  }
};

// Obtener Reporte de Stock Actual y Stock Crítico
const getStockByProduct = async (req, res) => {
  try {
    const stock = await ReportModel.findStockByProduct();
    res.status(200).json(stock);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte', details: error });
  }
};

// Obtener Reporte de Mejores Clientes
const getTopCustomers = async (req, res) => {
  try {
    const customers = await ReportModel.findTopCustomers();
    res.status(200).json(customers);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener reporte', details: error });
  }
};

export const ReportController = {
  getSalesByPeriod,
  getSalesByProduct,
  getPurchasesBySupplier,
  getStockByProduct,
  getTopCustomers
}