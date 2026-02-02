import { TableModel } from "../models/table.model.js"

// Crear una nueva mesa
const createTable = async (req, res) => {
  try {
    const { numero, capacidad, estado_mesa_id } = req.body
    const table = await TableModel.create({ numero, capacidad, estado_mesa_id });
    res.status(201).json(table);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear mesa', details: error });
  }
};
// Obtener todos las mesas
const getAllTables = async (req, res) => {
  try {
    const tables = await TableModel.findAllTables();
    res.status(200).json(tables);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener mesas', details: error });
  }
};

// Obtener una mesa por id
const getTableById = async (req, res) => {
  try {
    const { mid } = req.params;
    const table = await TableModel.findOneById(mid);
    if (!table) {
      return res.status(404).json({ error: 'Mesa no encontrada' });
    }

    console.log('Mesa encontrado:', table);
    res.status(200).json(table);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener mesa', details: error });
  }
}

const searchTableByNumber = async (req, res) => {
  try {
    const { numero } = req.params;
    const table = await TableModel.findOneByNumber(numero);
    if (!table) {
      return res.status(404).json({ error: 'Mesa no encontrada' });
    }

    console.log('Mesa encontrado:', table);
    res.status(200).json(table);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener mesa', details: error });
  }
}

// Actualizar una mesa por id
const updateTableById = async (req, res) => {
  try {
    const { mid } = req.params
    const updates = req.body

    // Validación 
    if (!mid || Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Debe proporcionar el mid y al menos un campo para actualizar.' })
    }

    const updatedTable = await TableModel.updateById(mid, updates)

    if (!updatedTable) {
      return res.status(404).json({ error: 'Mesa no encontrada.' })
    }

    res.status(200).json(updatedTable)
  } catch (error) {
    console.error('Error al actualizar mesa:', error)
    res.status(500).json({ error: 'Error interno del servidor.' })
  }
}

// Eliminar una mesa por id
const annul = async (req, res) => {
  const { mid } = req.params;
  try {
    const result = await TableModel.annul(mid);

    if (!result) {
      return res.status(404).json({ msg: "Mesa no encontrada" });
    }

    res.json({ msg: "Mesa eliminada correctamente", data: result });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar mesa" });
  }
};

const updateTableStatus = async (req, res) => {
  try {
    const { mid } = req.params;
    const { estado, pedido_id } = req.body;   
    const updatedTable = await TableModel.updateStatus(estado, pedido_id, mid);
    if (!updatedTable) {
      return res.status(404).json({ error: 'Mesa no encontrada.' });
    }   
    res.status(200).json(updatedTable);
  } catch (error) {
    console.error('Error al actualizar estado de la mesa:', error);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
};

export const TableController = {
  createTable,
  getAllTables,
  getTableById,
  updateTableById,
  annul,
  updateTableStatus, 
  searchTableByNumber
}