import { MenuModel } from "../models/menu.model.js"

// Crear un nuevo menu
const createMenu = async (req, res) => {
  try {
    const { nombre, descripcion, cat_id, precio_unitario, imagen_url, porciones, tiempo_preparacion, tipo } = req.body
    const menu = await MenuModel.create( {nombre, descripcion, cat_id, precio_unitario, imagen_url, porciones, tiempo_preparacion, tipo });
    res.status(201).json(menu);
  } catch (error) {
    res.status(500).json({ error: 'Error al crear menú', details: error });
  }
};

// Obtener todos los menús
const getAllMenu = async (req, res) => {
  try {
    const menus = await MenuModel.findAllMenus();
    res.status(200).json(menus);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener menús', details: error });
  }
};

// Obtener un menu por id
const getMenuById = async (req, res) => {
  try {
    const { peid } = req.params;
    const menu = await MenuModel.findOneById(peid);
    if (!menu) {
      return res.status(404).json({ error: 'Menú no encontrado' });
    }

    console.log('Menú encontrado:', menu);
    res.status(200).json(menu);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener menú', details: error });
  }
}

// Actualizar un menú por id
const updateMenuById = async (req, res) => {
  try {
    const { peid } = req.params
    const updates = req.body
    // Validación básica
    if (!peid || Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Debe proporcionar el peid y al menos un campo para actualizar.' })
    }

    const updatedMenu = await MenuModel.updateById(peid, updates)

    if (!updatedMenu) {
      return res.status(404).json({ error: 'Menú no encontrado.' })
    }

    res.status(200).json(updatedMenu)
  } catch (error) {
    console.error('Error al actualizar menú:', error)
    res.status(500).json({ error: 'Error interno del servidor.' })
  }
}

// Eliminar un menú por id
const annul = async (req, res) => {
  const { peid } = req.params;
  try {
    const result = await MenuModel.annul(peid);

    if (!result) {
      return res.status(404).json({ msg: "Menú no encontrado" });
    }

    res.json({ msg: "Menú eliminado correctamente", data: result });
  } catch (error) {
    res.status(500).json({ error: "Error al eliminar menú" });
  }
};

export const MenuController = {
  createMenu,
  getAllMenu,
  getMenuById,
  updateMenuById,
  annul
}