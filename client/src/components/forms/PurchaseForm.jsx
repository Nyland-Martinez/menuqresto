import { useState, useEffect } from 'react';
import PurchaseTable from "../PurchaseTable";
import { getPurchases } from '../../app/api/route';

const API_URL = "http://localhost:3000/api";

const PurchaseManagement = () => {
  const [comprasActivas, setComprasActivas] = useState([]);
  const [comprasAnuladas, setComprasAnuladas] = useState([]);
  const [proveedores, setProveedores] = useState([]);
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showDetalles, setShowDetalles] = useState(false);
  const [filtroFecha, setFiltroFecha] = useState('');
  const [formData, setFormData] = useState({
    proveedor_id: '',
    usuario_id: '',
    fecha_compra: '',
    nro_factura: ''
  });

  const [isProductOpen, setIsProductOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');

  const [detalleTemp, setDetalleTemp] = useState({
    producto_id: '',
    cantidad: '',
    precio_compra: ''
  });

  const [detalles, setDetalles] = useState([]);
  const [detalleCompra, setDetalleCompra] = useState([]);

  // Cargar datos desde el backend
  useEffect(() => {
    cargarDatos();
    cargarCompras();
  }, []);

  const cargarCompras = async () => {
    try {
      const res = await getPurchases();
      // Separar activas y anuladas
      const activas = res.filter((compra) => compra.anulado === 0);
      const anuladas = res.filter((compra) => compra.anulado === 1);

      setComprasActivas(activas);
      setComprasAnuladas(anuladas);

    } catch (err) {
      console.error('Error al cargar compras:', err);
      alert('Error al cargar compras', err)
    }

  };
  const cargarDatos = () => {
    fetch(`${API_URL}/suppliers`)
      .then(res => res.json())
      .then(data => setProveedores(data))
      .catch(err => console.error('Error al cargar proveedores:', err));

    fetch(`${API_URL}/products`)
      .then(res => res.json())
      .then(data => setProductos(data))
      .catch(err => console.error('Error al cargar productos:', err));

    fetch(`${API_URL}/users`)
      .then(res => res.json())
      .then(res => res.filter((u) => u.id_rol !== 3 && u.activo === 0))
      .then(data => setUsuarios(data))
      .catch(err => console.error('Error al cargar usuarios:', err));
  };

  const handleAddDetalle = () => {
    if (
      !detalleTemp.producto_id ||
      !detalleTemp.cantidad ||
      !detalleTemp.precio_compra
    ) {
      alert('Complete todos los campos del detalle');
      return;
    }

    const nuevoDetalle = {
      producto_id: Number(detalleTemp.producto_id),
      cantidad: Number(detalleTemp.cantidad),
      precio_compra: Number(detalleTemp.precio_compra),
      descripcion: productos.find(p => p.pid === Number(detalleTemp.producto_id))?.descripcion || ''
    };

    setDetalles(prev => [...prev, nuevoDetalle]);

    // Limpiar formulario detalle
    setDetalleTemp({
      producto_id: '',
      cantidad: '',
      precio_compra: '',
      descripcion: ''
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (detalles.length === 0) {
      alert('Agrega al menos un producto antes de guardar la compra.');
      return;
    }

    // Construir objeto final a enviar
    const nuevaCompra = {
      proveedor_id: parseInt(formData.proveedor_id),
      usuario_id: parseInt(formData.usuario_id),
      nro_factura: formData.nro_factura,
      fecha_compra: formData.fecha_compra,
      total: calcularTotal(),
      detalles: detalles.map(d => ({
        producto_id: Number(d.producto_id),
        cantidad: Number(d.cantidad),
        precio_compra: Number(d.precio_compra)
      }))
    };

    console.log('Compra a enviar:', nuevaCompra);

    try {
      const res = await fetch(`${API_URL}/purchases/add_purchase`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(nuevaCompra),
        credentials: 'include'
      });

      if (!res.ok) {
        const data = await res.json();
        console.error('Error backend:', data);
        alert(data.error || 'Error al guardar la compra');
        return;
      } else {
        alert("Compra guardada")
      }

      // Recargar datos y limpiar formulario
      cargarDatos();
      cargarCompras();
      setFormData({ nro_factura: '', proveedor_id: '', usuario_id: '', fecha_compra: '' });
      setDetalles([]);
      setShowForm(false);
    } catch (error) {
      console.error('Error al guardar compra:', error);
      alert('Error al guardar compra')
    }
  };

  const calcularTotal = () => {
    return detalles.reduce((total, item) => {
      const precio = item.precio_compra || 0;
      const cantidad = item.cantidad || 0;
      return total + (precio * cantidad);
    }, 0);
  };

  // Filtrar compras activas por fecha
  const filtradasActivas = comprasActivas.filter((c) =>
    filtroFecha ? c.fecha_compra.includes(filtroFecha) : true
  );

  // Eliminar un producto del detalle
  const handleDeleteDetalle = (index) => {
    setDetalles(detalles.filter((_, i) => i !== index));
  };


  // Ver detalle de compra
  const verDetalles = async (compra_id) => {
    try {
      const res = await fetch(`${API_URL}/purchases/${compra_id}/details`, {
        credentials: 'include'
      });
      const data = await res.json();
      console.log("Detalles de compra:", data);
      setDetalleCompra(data.details || []);
      setShowDetalles(true);
    } catch (error) {
      console.error("Error al obtener detalles:", error);
      alert("Error al obtener detalles")
    }
  };

  // Anular compra
  const handleAnular = async (id) => {
    if (!window.confirm("¿Seguro que deseas anular esta compra?")) return;

    try {
      const res = await fetch(`${API_URL}/purchases/${id}/anull`, {
        method: "PATCH",
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        alert("Compra anulada correctamente");
        cargarCompras();
      } else {
        alert(data.error || data.msg);
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión al anular compra");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header Principal */}
        <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                Gestión de Compras
              </h1>
              <p className="text-slate-600 text-sm">Administra las compras de inventario</p>
            </div>
            {/* Filtro por fecha */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-sm font-medium text-slate-700">Filtrar por fecha:</span>
              </div>
              <input
                type="date"
                value={filtroFecha}
                onChange={(e) => setFiltroFecha(e.target.value)}
                className="px-3 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 text-sm"
              />
              {filtroFecha && (
                <button
                  onClick={() => setFiltroFecha('')}
                  className="px-3 py-2 text-red-600 hover:text-red-700 text-sm font-medium transition-colors flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Limpiar filtro
                </button>
              )}
            </div>
            <button
              onClick={() => setShowForm(true)}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group"
            >
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Nueva Compra
            </button>
          </div>
        </div>
        <div className="space-y-10">
          {/* Compras activas */}
          {comprasActivas.length > 0 && (
            <PurchaseTable
              titulo="Compras Activas"
              comprasFiltradas={filtradasActivas}
              proveedores={proveedores}
              usuarios={usuarios}
              verDetalles={verDetalles}
              handleAnular={handleAnular}
            />
          )}

          {/* Compras anuladas */}
          {comprasAnuladas.length > 0 && (
            <PurchaseTable
              titulo="Compras Anuladas"
              comprasFiltradas={comprasAnuladas}
              proveedores={proveedores}
              usuarios={usuarios}
              verDetalles={verDetalles}
            />
          )}

          {/* Si no hay datos en ninguna tabla */}
          {comprasActivas.length === 0 && comprasAnuladas.length === 0 && (
            <div className="text-center text-slate-500 py-10">
              No hay compras registradas aún.
            </div>
          )}
        </div>
      </div>

      {/* Modal de Detalle de Compra */}
      {showDetalles && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-xl shadow-lg w-11/12 max-w-2xl">
            <div className="flex justify-between items-center border-b p-4">
              <h2 className="text-xl font-semibold">Detalles de la Compra</h2>
              <button
                onClick={() => setShowDetalles(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                ✕
              </button>
            </div>

            <div className="p-4 overflow-y-auto max-h-[70vh]">
              <table className="w-full text-sm border border-gray-200">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-2 border">Producto</th>
                    <th className="p-2 border">Cantidad</th>
                    <th className="p-2 border">Precio</th>
                    <th className="p-2 border">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {detalleCompra.length > 0 ? (
                    detalleCompra.map((item, index) => (
                      <tr key={index} className="text-center">
                        <td className="p-2 border">{item.descripcion}</td>
                        <td className="p-2 border">{Math.round(item.cantidad)}</td>
                        <td className="p-2 border">{Math.round(item.precio_compra)}</td>
                        <td className="p-2 border">{Math.round(item.subtotal)}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="4"
                        className="p-4 text-gray-500 italic text-center"
                      >
                        Sin detalles disponibles
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="p-4 flex justify-end">
              <button
                onClick={() => setShowDetalles(false)}
                className="bg-gray-300 hover:bg-gray-400 text-gray-700 px-4 py-2 rounded"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal de Formulario Elegante */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-amber-200">
            <div className="p-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-white">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-800">
                  Nueva Compra
                </h2>
                <button
                  onClick={() => setShowForm(false)}
                  className="w-8 h-8 bg-amber-100 hover:bg-amber-200 rounded-lg flex items-center justify-center transition-all duration-200 hover:shadow-md border border-amber-200"
                >
                  <svg className="w-4 h-4 text-amber-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Nro. Factura</label>
                <input
                  type="text"
                  placeholder="Nro. Fact."
                  value={formData.nro_factura}
                  onChange={(e) => setFormData({ ...formData, nro_factura: e.target.value })}
                  className="px-3 py-2 border border-amber-200 rounded-lg text-sm"
                />
              </div>
              {/* Comprador */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Cliente</label>
                <select
                  name="usuario_id"
                  value={formData.usuario_id}
                  onChange={(e) => setFormData({ ...formData, usuario_id: e.target.value })}
                  className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                  required
                >
                  <option value="">Seleccionar comprador</option>
                  {usuarios.map(u => (
                    <option key={u.uid} value={u.uid}>
                      {u.nombre + " " + u.apellido}
                    </option>
                  ))}
                </select>
              </div>
              {/* Proveedor */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Proveedor</label>
                <select
                  name="proveedor_id"
                  value={formData.proveedor_id}
                  onChange={(e) => setFormData({ ...formData, proveedor_id: e.target.value })}
                  className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                  required
                >
                  <option value="">Seleccionar proveedor</option>
                  {proveedores.map(p => (
                    <option key={p.proveedor_id} value={p.proveedor_id}>{p.nombre}</option>
                  ))}
                </select>
              </div>

              {/* Fecha */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Fecha de Compra</label>
                <input
                  type="date"
                  value={formData.fecha_compra}
                  onChange={(e) => setFormData({ ...formData, fecha_compra: e.target.value })}
                  className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                  required
                />
              </div>

              {/* Detalle temporal */}
              <div className="space-y-4">
                {/* Select de Producto con búsqueda */}
                <div className="relative">
                  <div
                    onClick={() => setIsProductOpen(!isProductOpen)}
                    className="flex items-center justify-between px-3 py-2 border border-amber-200 rounded-lg cursor-pointer hover:border-amber-300"
                  >
                    <span className="text-sm">
                      {detalleTemp.producto_id
                        ? productos.find(p => p.pid === detalleTemp.producto_id)?.descripcion
                        : "Seleccionar producto"}
                    </span>
                    <span className="text-gray-500 text-xs">▼</span>
                  </div>

                  {isProductOpen && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-amber-200 rounded-lg shadow-lg max-h-60 overflow-auto">
                      <input
                        type="text"
                        placeholder="Buscar producto..."
                        className="w-full p-2 border-b text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                        onChange={(e) => setProductSearch(e.target.value)}
                        autoFocus
                      />
                      <div className="max-h-48 overflow-y-auto">
                        {productos
                          .filter(p => p.descripcion.toLowerCase().includes(productSearch.toLowerCase()))
                          .map(p => (
                            <div
                              key={p.pid}
                              onClick={() => {
                                setDetalleTemp(prev => ({ ...prev, producto_id: p.pid }));
                                setIsProductOpen(false);
                              }}
                              className="p-2 text-sm hover:bg-amber-50 cursor-pointer border-b last:border-b-0"
                            >
                              {p.descripcion}
                            </div>
                          ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Grid para Cantidad y Precio */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      placeholder="Cantidad"
                      value={detalleTemp.cantidad}
                      onChange={(e) => setDetalleTemp(prev => ({ ...prev, cantidad: e.target.value }))}
                      className="w-full px-3 py-2 border border-amber-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <div className="relative">
                    <input
                      type="number"
                      step="100"
                      min="0"
                      placeholder="Precio ₲"
                      value={detalleTemp.precio_compra}
                      onChange={(e) => setDetalleTemp(prev => ({ ...prev, precio_compra: e.target.value }))}
                      className="w-full px-3 py-2 border border-amber-200 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-amber-500 pl-8"
                    />
                    <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 text-sm">₲</span>
                  </div>
                </div>

                {/* Botón Agregar */}
                <button
                  type="button"
                  onClick={handleAddDetalle}
                  disabled={!detalleTemp.producto_id || !detalleTemp.cantidad || !detalleTemp.precio_compra}
                  className="w-full px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg text-sm font-medium transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  + Agregar producto
                </button>
              </div>

              {/* Tabla de productos agregados */}
              {detalles.length > 0 && (
                <div className="mt-4">
                  <h4 className="font-medium text-slate-700 mb-2">Productos agregados</h4>
                  <table className="w-full text-sm border border-slate-200 rounded-lg">
                    <thead className="bg-slate-100 text-slate-700">
                      <tr>
                        <th className="px-3 py-2 text-left">Producto</th>
                        <th className="px-3 py-2">Cant.</th>
                        <th className="px-3 py-2">Precio</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {detalles.map((d, i) => (
                        <tr key={i} className="border-t border-slate-200">
                          <td className="px-3 py-2">{d.descripcion}</td>
                          <td className="text-center">{d.cantidad}</td>
                          <td className="text-center">{d.precio_compra} ₲</td>
                          <td className="text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteDetalle(i)}
                              className="flex items-center gap-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-small transition-all duration-200 hover:shadow-md group"
                            >
                              Eliminar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-4 border-t border-amber-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium text-sm"
                >
                  Guardar Compra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PurchaseManagement;