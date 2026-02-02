import { db } from '../config/config.db.js';

export const getAuditoria = async (req, res) => {
  try {
    const { uid, accion, desde, hasta } = req.query;

    let where = [];
    let params = [];

    if (uid) {
      params.push(uid);
      where.push(`uid = $${params.length}`);
    }

    if (accion) {
      params.push(accion);
      where.push(`accion = $${params.length}`);
    }

    if (desde && hasta) {
      params.push(desde, hasta);
      where.push(`fecha_hora BETWEEN $${params.length - 1} AND $${params.length}`);
    }

    const whereClause = where.length ? 'WHERE ' + where.join(' AND ') : '';

    const result = await db.query(
      `SELECT a.*, u.nombre FROM auditoria a LEFT JOIN usuarios u ON a.uid = u.uid ${whereClause} ORDER BY a.fecha_hora DESC`,
      params
    );

    res.json(result.rows);
  } catch (error) {
    console.error('Error en getAuditoria:', error);
    res.status(500).json({ error: 'Error al obtener auditoría' });
  }
};

