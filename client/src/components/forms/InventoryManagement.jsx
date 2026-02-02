import { useState, useEffect } from 'react';
import { getProducts } from '../../app/api/route';

const API_URL = "http://localhost:3000/api";

const InventoryManagement = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [filtroNombre, setFiltroNombre] = useState("");
  const [notificaciones, setNotificaciones] = useState([]);
  const [filtroStockBajo, setFiltroStockBajo] = useState(false);
  const [mostrarNotificaciones, setMostrarNotificaciones] = useState(false);
  const [formData, setFormData] = useState({
    descripcion: '',
    cat_id: '',
    costo_unitario: '',
    stock_min: '',
    unidades_id: ''
  });

  // Cargar datos desde el backend
  useEffect(() => {
    cargarProductos();
    fetch(`${API_URL}/categories`)
      .then(res => res.json())
      .then(res => res.filter(r => r.cat_id === 1 || r.cat_id === 2))
      .then(data => setCategorias(data))
      .catch(err => console.error('Error al cargar categorías:', err));

    fetch(`${API_URL}/units`)
      .then(res => res.json())
      .then(data => setUnidades(data))
      .catch(err => console.error('Error al cargar unidades:', err));
  }, []);

  const cargarProductos = async () => {
    try {
      const res = await getProducts();
      const activos = res.filter((p) => p.estado === 0);
      setProductos(activos);

      // Detectar stock bajo
      const bajos = activos.filter(p => Number(p.stock_actual) <= Number(p.stock_min));
      setNotificaciones(bajos);
    } catch (err) {
      console.error('Error al cargar productos:', err);
      alert('Error al cargar productos');
    }
  };

  // Control de formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Formatear a 2 decimales
  const formatToTwoDecimals = (value) => {
    return parseFloat(value).toFixed(2);
  };

  // Filtrado por nombre
  const filteredItems = productos.filter(item => {
    const matchesName = !filtroNombre || item.descripcion.toLowerCase().includes(filtroNombre.toLowerCase());
    const matchesStock = !filtroStockBajo || Number(item.stock_actual) <= Number(item.stock_min);
    return matchesName && matchesStock;
  });

  // Guardar o actualizar producto
  const handleSubmit = async (e) => {
    e.preventDefault();
    const productoData = {
      descripcion: formData.descripcion,
      cat_id: parseInt(formData.cat_id),
      costo_unitario: parseFloat(formData.costo_unitario),
      stock_min: parseFloat(formData.stock_min),
      unidades_id: parseFloat(formData.unidades_id)
    }
    try {
      if (isEditing && selectedId) {
        const response = await fetch(`${API_URL}/products/update_product/${selectedId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productoData),
          credentials: 'include',
        });

        const data = await response.json();

        if (!response.ok) {
          console.error("Error:", data.error || data.error.message);
          alert(data.error || data.error.message);
          return;
        } else {
          alert("Producto actualizado exitosamente!")
        }
      } else {
        const response = await fetch(`${API_URL}/products/add_product`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productoData),
          credentials: 'include',
        });
        const data = await response.json();

        if (!response.ok) {
          console.error("Error:", data.error || data.error.message);
          alert(data.error || data.error.message);
          return;
        } else {
          alert("Producto creado exitosamente!")
        }
      }

      // Actualizar lista
      cargarProductos();

      // Resetear formulario
      setFormData({ descripcion: '', cat_id: '', costo_unitario: '', stock_min: '', unidades_id: '' });
      setShowForm(false);
      setIsEditing(false);
      setSelectedId(null);
    } catch (error) {
      console.error('Error al guardar producto:', error);
      alert('Error al guardar producto')
    }
  };

  // Editar producto
  const handleEdit = (p) => {
    setFormData({
      descripcion: p.descripcion,
      cat_id: p.cat_id,
      costo_unitario: p.costo_unitario,
      stock_min: p.stock_min,
      unidades_id: p.unidades_id
    });
    setIsEditing(true);
    setSelectedId(p.pid);
    setShowForm(true);
  };

  // Eliminar producto
  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este producto?")) return;

    try {
      const res = await fetch(`${API_URL}/products/${id}/anull`, {
        method: "PATCH",
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        alert("Producto eliminado correctamente");
        cargarProductos();
      } else {
        alert(data.error || data.msg);
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión al eliminar producto");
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
                Gestión de Inventario
              </h1>
              <p className="text-slate-600 text-sm">Administra los productos del inventario</p>
            </div>
            {/* Filtro por nombre */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-700">Filtrar por nombre:</span>
              <input
                type="text"
                value={filtroNombre}
                onChange={(e) => setFiltroNombre(e.target.value)}
                className="px-3 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition duration-200 text-sm"
                placeholder="Nombre del producto"
              />
              {filtroNombre && (
                <button
                  onClick={() => setFiltroNombre("")}
                  className="px-2 py-1 text-red-600 hover:text-red-700 text-sm font-medium transition-colors"
                >
                  × Limpiar
                </button>
              )}
            </div>
            <button
              onClick={() => setFiltroStockBajo(!filtroStockBajo)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors shadow-md text-sm
                ${filtroStockBajo
                  ? "bg-red-500 text-white hover:bg-red-600"
                  : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
            >
              {filtroStockBajo ? "Mostrar todos" : "Stock bajo"}
            </button>
            <button
              onClick={() => {
                setShowForm(true)
                setIsEditing(false);
                setFormData({ descripcion: '', cat_id: '', costo_unitario: '', stock_min: '', unidades_id: '' })
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group"
            >
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Agregar Producto
            </button>
          </div>
        </div>

        {/* Botón flotante con contador */}
        {notificaciones.length > 0 && (
          <div className="fixed bottom-6 right-6 z-50">
            {/* Botón principal */}
            <button
              onClick={() => setMostrarNotificaciones(!mostrarNotificaciones)}
              className="relative bg-orange-500 hover:bg-orange-600 text-white rounded-full p-3 shadow-lg transition-all hover:scale-105"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.404 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>

              {/* Contador */}
              <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                {notificaciones.length}
              </div>
            </button>

            {/* Dropdown de notificaciones */}
            {mostrarNotificaciones && (
              <div className="absolute bottom-14 right-0 w-72 bg-white rounded-lg shadow-xl border border-gray-200 animate-scale-in">
                {/* Header */}
                <div className="px-4 py-3 bg-gradient-to-r from-orange-50 to-amber-50 border-b border-gray-200 rounded-t-lg">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-gray-800">Stock Bajo</h3>
                    <span className="text-xs bg-orange-500 text-white px-2 py-1 rounded-full">
                      {notificaciones.length} alertas
                    </span>
                  </div>
                </div>

                {/* Lista de notificaciones */}
                <div className="max-h-64 overflow-y-auto">
                  {notificaciones.map(p => (
                    <div
                      key={p.pid}
                      className="px-4 py-3 border-b border-gray-100 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-start space-x-3">
                        <div className={`flex-shrink-0 mt-0.5 ${p.stock_actual <= p.stock_min ? 'text-red-500' : 'text-orange-500'
                          }`}>
                          <div className="h-2 w-2 rounded-full bg-current"></div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {p.descripcion}
                          </p>
                          <div className="flex items-center justify-between mt-1">
                            <span className="text-xs text-gray-500">ID: {p.pid}</span>
                            <div className="flex items-center space-x-2">
                              <span className="text-xs text-gray-500">Stock:</span>
                              <span className={`text-xs font-bold ${p.stock_actual <= p.stock_min ? 'text-red-600' : 'text-orange-600'
                                }`}>
                                {p.stock_actual}/{p.stock_min}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <style>{`
          @keyframes scale-in {
            from {
              opacity: 0;
              transform: scale(0.95) translateY(10px);
            }
            to {
              opacity: 1;
              transform: scale(1) translateY(0);
            }
          }
          .animate-scale-in {
            animation: scale-in 0.2s ease-out forwards;
          }
        `}</style>

        {/* Tabla Compacta */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-amber-200">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-amber-100">
              <thead className="bg-amber-50">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Producto</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Categoría</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Costo</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Stock Mín</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Stock Act</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Unidad</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Estado</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider">Acciones</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-amber-100">
                {filteredItems.map(p => (
                  <tr key={p.pid} className="hover:bg-amber-50/50 transition-all duration-200 group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-800 text-sm group-hover:text-amber-700 transition-colors truncate max-w-xs">
                          {p.descripcion}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {categorias.find(cat => cat.cat_id === p.cat_id)?.nombre || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-green-600 text-sm bg-green-50 px-2 py-1 rounded-full border border-green-200">
                        {formatToTwoDecimals(p.costo_unitario)} ₲
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700 text-sm">{Math.round(p.stock_min)}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-semibold text-blue-600 text-sm bg-blue-50 px-2 py-1 rounded-full border border-blue-200">
                        {p.stock_actual}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-slate-600 text-sm font-medium">
                        {unidades.find(unit => unit.unidades_id === p.unidades_id)?.descripcion || 'N/A'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border transition-all duration-200 ${Number(p.stock_actual) === 0
                          ? 'bg-red-100 text-red-700 border-red-200'
                          : Number(p.stock_actual) <= Number(p.stock_min)
                            ? 'bg-orange-100 text-orange-700 border-orange-200'
                            : 'bg-green-100 text-green-700 border-green-200'
                          }`}
                      >
                        {Number(p.stock_actual) === 0
                          ? '❌ Sin Stock'
                          : Number(p.stock_actual) <= Number(p.stock_min)
                            ? '⚠️ Bajo Stock'
                            : '✅ Ok'
                        }
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(p)}
                          className="flex items-center gap-1 px-3 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-xs font-medium transition-all duration-200 hover:shadow-md group"
                        >
                          <svg className="w-3 h-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                          Editar
                        </button>
                        <button
                          onClick={() => handleDelete(p.pid)}
                          className="flex items-center gap-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-all duration-200 hover:shadow-md group"
                        >
                          <svg className="w-3 h-3 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredItems.length === 0 && (
              <div className="text-center py-12 text-slate-500">
                <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                  <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <p className="text-base font-medium text-slate-600 mb-1">No hay productos registrados</p>
                <p className="text-slate-500 text-sm">Comienza agregando tu primer producto</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal de Formulario Compacto */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-amber-200">
            <div className="p-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-white">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-800">
                  {isEditing ? 'Editar Producto' : 'Nuevo Producto'}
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
                <label className="block text-sm font-semibold text-slate-700 mb-2">Descripción</label>
                <input
                  type="text"
                  name="descripcion"
                  value={formData.descripcion}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                  placeholder="Descripción del producto"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Categoría</label>
                  <select
                    name="cat_id"
                    value={formData.cat_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categorias.map(cat => (
                      <option key={cat.cat_id} value={cat.cat_id}>{cat.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Unidad de medida</label>
                  <select
                    name="unidades_id"
                    value={formData.unidades_id}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    required
                  >
                    <option value="">Seleccionar unidad</option>
                    {unidades.map(unit => (
                      <option key={unit.unidades_id} value={unit.unidades_id}>{unit.descripcion}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Costo Unitario (₲)</label>
                  <input
                    type="number"
                    step="0.001"
                    name="costo_unitario"
                    value={formData.costo_unitario}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    placeholder="0.000"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Stock Mínimo</label>
                  <input
                    type="number"
                    name="stock_min"
                    value={formData.stock_min}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-amber-200">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 text-slate-700 border border-slate-300 rounded-lg hover:bg-slate-50 transition-all duration-200 text-sm font-medium"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition-all duration-200 hover:shadow-md flex items-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {isEditing ? 'Actualizar' : 'Guardar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryManagement;