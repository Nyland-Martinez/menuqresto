import { ProductModel } from "../models/product.model.js";
import { RecipeDetailModel } from "../models/recipe.detail.model.js";
import { registrarAuditoria } from '../utils/auditoria.js';
import { ACCIONES } from '../constants/auditoria.js';
import { db } from "../config/config.db.js";

// Crear un nuevo producto
const createProduct = async (req, res) => {
  const client = await db.connect();

  try {
    await client.query('BEGIN');

    const product = await ProductModel.create(req.body, client);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'producto',
      id_registro_afectado: product.pid,
      valores_nuevos: { product },
      accion: ACCIONES.CREATE
    }, client);

    await client.query('COMMIT');

    res.status(201).json(product);
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
};

// Obtener todos los productos
const getAllProducts = async (req, res) => {
  console.log(req.cookies);
  try {
    const products = await ProductModel.findAllProducts();
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener productos', details: error });
  }
};

// Obtener un producto por id
const getProductById = async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await ProductModel.findOneById(pid);
    if (!product) {
      return res.status(404).json({ error: 'Producto no encontrado' });
    }

    console.log('Producto encontrado:', product);
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener producto', details: error });
  }
}

// Actualizar un producto por id
const updateProductById = async (req, res) => {
  const client = await db.connect(); 
  try {
    await client.query('BEGIN');

    const { pid } = req.params
    const updates = req.body

    // Validación básica
    if (!pid || Object.keys(updates).length === 0) {
      return res.status(400).json({ error: 'Debe proporcionar el pid y al menos un campo para actualizar.' })
    }

    const product = await ProductModel.findOneById(pid, client)
    
    if (!product) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    const updatedProduct = await ProductModel.updateById(pid, updates, client)

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'producto',
      id_registro_afectado: pid,
      valores_anteriores: product,
      valores_nuevos: { ...updatedProduct },
      accion: ACCIONES.UPDATE
    }, client);

    await client.query('COMMIT');

    res.status(200).json(updatedProduct)
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(400).json({ error: error.message });
  } finally {
    client.release();
  }
}


// Eliminar un producto por id
const annul = async (req, res) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const { pid } = req.params;

    const product = await ProductModel.findOneById(pid);

    if (!product) {
      await client.query('ROLLBACK');
      return res.status(404).json({ msg: "Producto no encontrado" });
    }
    const result = await ProductModel.annul(pid);

    // Auditoría
    await registrarAuditoria({
      uid: req.user.uid,
      tabla_afectada: 'producto',
      id_registro_afectado: pid,
      valores_anteriores: product,
      valores_nuevos: { ...result },
      accion: ACCIONES.ANULAR
    });

    await client.query('COMMIT');

    res.json({ msg: "Producto eliminado correctamente", data: result });
  } catch (error) {
    await client.query('ROLLBACK');
    res.status(500).json({ error: "Error al eliminar producto" });
  } finally {
    client.release(); // SIEMPRE liberar
  }
};

const productosStockBajo = async (req, res) => {
  try {
    const productos = await ProductModel.getStockBajo();
    res.json(productos);
  } catch (error) {
    console.error('Error obteniendo stock bajo:', error);
    res.status(500).json({ error: 'Error obteniendo stock bajo' });
  }
};

export const ProductController = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProductById,
  annul,
  productosStockBajo
}
