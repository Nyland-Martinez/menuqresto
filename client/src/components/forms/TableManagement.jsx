import { useState, useEffect } from 'react';
import { getTables } from '../../app/api/route';
import { QrCode, X } from 'lucide-react';

const API_URL = "http://localhost:3000/api";

const TableManagement = () => {
  const [showForm, setShowForm] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [mesas, setMesas] = useState([]);
  const [estados, setEstados] = useState([]);
  const [mostrarQRMesa, setMostrarQRMesa] = useState(false);
  const [formData, setFormData] = useState({
    numero: '',
    capacidad: '',
    estado_mesa_id: ''
  });

  const getQRCodeURL = (mesa) => {
    // Generar URL con datos de la mesa
    const currentUrl = window.location.origin + window.location.pathname;
    const qrData = `${currentUrl}?mesa=${mesa.mid}&numero=${mesa.numero}`;

    // Usar servicio de generación de QR
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrData)}`;
  };

  // Cargar datos desde el backend
  useEffect(() => {
    cargarMesas();
    fetch(`${API_URL}/table_status`)
      .then(res => res.json())
      .then(data => setEstados(data))
      .catch(err => console.error('Error al cargar estados de mesa:', err));
  }, []);

  const cargarMesas = async () => {
    try {

      const res = await getTables();

      setMesas(res);
    } catch (err) {
      console.error('Error al cargar mesas:', err);
      alert('Error al cargar mesas');
    }
    
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevaMesa = {
      numero: formData.numero,
      capacidad: parseInt(formData.capacidad),
      estado_mesa_id: parseInt(formData.estado_mesa_id)
    };
    try {
      if (isEditing && selectedId) {
        const response = await fetch(`${API_URL}/tables/update_table/${selectedId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nuevaMesa),
          credentials: 'include',
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Error:", data.error);
          alert(data.error || "Error al actualizar");
          return;
        } else {
          alert("Mesa actualizada correctamente")
        }
      } else {
        const response = await fetch(`${API_URL}/tables/add_table`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(nuevaMesa),
          credentials: 'include',
        });
        const data = await response.json();
        if (!response.ok) {
          console.error("Error:", data.error);
          alert(data.error || "Error al actualizar");
          return;
        } else {
          alert("Mesa creada correctamenet")
        }
      }

      // Actualizar lista
      cargarMesas();

      // Resetear formulario
      setFormData({ numero: '', capacidad: '', estado_mesa_id: '' });
      setShowForm(false);
      setIsEditing(false);
      setSelectedId(null);
    } catch (error) {
      console.error('Error al guardar mesa:', error);
      alert('Error al guardar mesa')
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'disponible':
        return 'bg-green-100 text-green-700 border-green-200';
      case 'ocupada':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'reservada':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'disponible':
        return '✅';
      case 'ocupada':
        return '🟥';
      case 'reservada':
        return '🟨';
      default:
        return '❓';
    }
  };

  // Editar mesa
  const handleEdit = (m) => {
    setFormData({
      numero: m.numero,
      capacidad: m.capacidad,
      estado_mesa_id: m.estado_mesa_id
    });
    setIsEditing(true);
    setSelectedId(m.mid);
    setShowForm(true);
  };

  // Eliminar mesa
  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar esta mesa?")) return;

    try {
      const res = await fetch(`${API_URL}/tables/${id}/anull`, {
        method: "PATCH",
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        alert("Mesa eliminada correctamente");
        cargarMesas();
      } else {
        alert(data.msg || data.error);
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión al eliminar mesa:");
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
                Gestión de Mesas
              </h1>
              <p className="text-slate-600 text-sm">Administra las mesas de tu restaurante</p>
            </div>
            <button
              onClick={() => {
                setShowForm(true)
                setIsEditing(false);
                setFormData({ numero: '', capacidad: '', estado_mesa_id: '' });
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group"
            >
              <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Crear Mesa
            </button>
          </div>
        </div>

        {/* Grid de Mesas - Optimizado para mejor uso de espacio */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-2">
          {mesas.map((table) => {
            const estadoNombre = estados.find(e => e.e_m_id === table.estado_mesa_id)?.nombre || 'desconocido';
            return (
              <div
                key={table.mid}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 border border-amber-200 overflow-hidden group hover:-translate-y-0.5"
              >
                <div className="p-2">
                  {/* Header compacto */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className="relative">
                        <div className="w-8 h-8 bg-gradient-to-br from-amber-100 to-amber-50 rounded-lg flex items-center justify-center border border-amber-200">
                          <span className="text-lg">🪑</span>
                        </div>
                        {/* Estado indicador */}
                        <div className={`absolute -top-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${estadoNombre === 'disponible' ? 'bg-green-500' : estadoNombre === 'ocupada' ? 'bg-red-500' : 'bg-yellow-500'}`} />
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-bold text-slate-800 text-sm group-hover:text-amber-700 transition-colors">
                          #{table.numero}
                        </h3>
                        <div className="flex items-center gap-1 mt-0.5">
                          <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13 0a4 4 0 110 5.292" />
                          </svg>
                          <span className="text-xs text-slate-600">{table.capacidad}</span>
                        </div>
                      </div>
                    </div>
                    {/* Botón QR */}
                    <button
                      onClick={() => {
                        setMostrarQRMesa(true);
                        setSelectedId(table.mid);
                      }}
                      className="p-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors flex-shrink-0"
                      title="Generar QR"
                    >
                      <QrCode className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Estado y badges */}
                  <div className="flex items-center justify-between mb-2">
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-semibold ${getStatusColor(estadoNombre)}`}>
                      {getStatusIcon(estadoNombre)}
                      {estadoNombre.charAt(0).toUpperCase() + estadoNombre.slice(1)}
                    </span>

                    {/* Orden asociada si existe */}
                    {table.pedido_actual && (
                      <span className="text-[10px] px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded border border-purple-200 font-medium">
                        Orden #{table.pedido_actual}
                      </span>
                    )}
                  </div>

                  {/* Información rápida en grid */}
                  <div className="grid grid-cols-2 gap-1 mb-2">
                    <div className="bg-amber-50 rounded p-1.5 text-center">
                      <div className="text-xs font-medium text-slate-700">Capacidad</div>
                      <div className="text-sm font-bold text-amber-600">{table.capacidad}</div>
                    </div>
                    <div className="bg-blue-50 rounded p-1.5 text-center">
                      <div className="text-xs font-medium text-slate-700">Número</div>
                      <div className="text-sm font-bold text-blue-600">{table.numero}</div>
                    </div>
                  </div>

                  {/* Botones de acción compactos */}
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleEdit(table)}
                      className="flex-1 flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-white py-1.5 px-1 rounded text-xs font-medium transition-all duration-200 hover:shadow-sm group/btn"
                    >
                      <svg className="w-3 h-3 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                      </svg>
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(table.mid)}
                      className="flex-1 flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white py-1.5 px-1 rounded text-xs font-medium transition-all duration-200 hover:shadow-sm group/btn"
                    >
                      <svg className="w-3 h-3 group-hover/btn:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal para generar/ver QR de Mesa */}
        {mostrarQRMesa && selectedId && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900">QR de la Mesa</h3>
                    <p className="text-gray-600 text-sm">Mesa {selectedId.numero}</p>
                  </div>
                  <button
                    onClick={() => setMostrarQRMesa(false)}
                    className="text-gray-500 hover:text-gray-700 transition-colors p-1 hover:bg-gray-200 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="text-center">
                  <div className="mb-3">
                    <img
                      src={getQRCodeURL(selectedId)}
                      alt={`QR Mesa ${selectedId.numero}`}
                      className="w-40 h-40 mx-auto border-2 border-white shadow rounded-lg"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        const qrLink = getQRCodeURL(selectedId);
                        navigator.clipboard.writeText(qrLink);
                        alert('Enlace copiado al portapapeles');
                      }}
                      className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg font-medium hover:bg-gray-300 transition-colors text-sm"
                    >
                      Copiar Enlace
                    </button>
                    <button
                      onClick={() => setMostrarQRMesa(false)}
                      className="flex-1 bg-red-500 text-white py-2 rounded-lg font-medium hover:bg-red-600 transition-colors text-sm"
                    >
                      Cerrar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Estado vacío */}
        {mesas.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-4xl">🪑</span>
            </div>
            <p className="text-lg font-medium text-slate-600 mb-2">No hay mesas registradas</p>
            <p className="text-slate-500 text-sm">Comienza creando tu primera mesa</p>
          </div>
        )}
      </div>

      {/* Modal de Formulario Elegante */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-amber-200">
            <div className="p-6 border-b border-amber-200 bg-gradient-to-r from-amber-50 to-white">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-slate-800">
                  {isEditing ? 'Editar Mesa' : 'Nueva Mesa'}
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
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Número de Mesa</label>
                  <input
                    type="number"
                    name="numero"
                    value={formData.numero}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    placeholder="Número"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">Capacidad</label>
                  <input
                    type="number"
                    name="capacidad"
                    value={formData.capacidad}
                    onChange={handleInputChange}
                    className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                    placeholder="Personas"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">Estado</label>
                <select
                  name="estado_mesa_id"
                  value={formData.estado_mesa_id}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all duration-200 bg-white text-sm"
                  required
                >
                  <option value="">Seleccionar estado</option>
                  {estados.map(e => (
                    <option key={e.e_m_id} value={e.e_m_id}>{e.nombre}</option>
                  ))}
                </select>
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

export default TableManagement;