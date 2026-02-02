import { AuxiliarModel } from "../models/auxiliar.model.js"

// Obtener todos los roles 
const getAllRoles = async (req, res) => {
  try {
    const roles = await AuxiliarModel.findAllRoles();
    res.status(200).json(roles);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener roles', details: error });
  }
};

// Obtener todos las categorías
const getAllCategories = async (req, res) => {
  try {
    const categories = await AuxiliarModel.findAllCategories();
    res.status(200).json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener categorías', details: error });
  }
};

// Obtener todas las unidades de medida
const getAllUnits = async (req, res) => {
  try {
    const units = await AuxiliarModel.findAllUnits();
    res.status(200).json(units);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener unidades de medida', details: error });
  }
};

// Obtener todas los métodos de pago
const getAllPayMethods = async (req, res) => {
  try {
    const method = await AuxiliarModel.findAllPayMethods();
    res.status(200).json(method);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener métodos de pago', details: error });
  }
};
// Obtener todas los estados de mesa
const getAllTableStatus = async (req, res) => {
  try {
    const status = await AuxiliarModel.findAllTableStatus();
    res.status(200).json(status);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener estados de mesa', details: error });
  }
};

// Obtener todas los estados 
const getAllStatus = async (req, res) => {
  try {
    const status = await AuxiliarModel.findAllStatus();
    res.status(200).json(status);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener estados', details: error });
  }
};

const updateTableStatus = async (req, res) => {
  const { mid } = req.params;
    try {
      const result = await AuxiliarModel.update_table_status(mid);
  
      if (!result) {
        return res.status(404).json({ msg: "Mesa no encontrada" });
      }
  
      res.json({ msg: "Estado de la mesa actualizada correctamente", data: result });
    } catch (error) {
      res.status(500).json({ error: "Error al actualizar mesa" });
    }
}
export const AuxiliarController = {
    getAllCategories,
    getAllUnits,
    getAllPayMethods,
    getAllTableStatus,
    getAllStatus,
    updateTableStatus,
    getAllRoles
}