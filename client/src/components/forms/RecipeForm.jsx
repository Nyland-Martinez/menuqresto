import { useState, useEffect } from "react";
import { getRecipes } from "../../app/api/route";
import { ChevronDown } from 'lucide-react';

const API_URL = "http://localhost:3000/api";

const RecipeForm = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [productos, setProductos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [menus, setMenus] = useState([]);
  const [recetas, setRecetas] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [showDetalles, setShowDetalles] = useState(false);
  const [filtroNombre, setFiltroNombre] = useState("");

  const [isProductOpen, setIsProductOpen] = useState(false);
  const [isUnitOpen, setIsUnitOpen] = useState(false);
  const [productSearch, setProductSearch] = useState('');
  const [unitSearch, setUnitSearch] = useState('');

  const [formData, setFormData] = useState({
    peid: "",
    descripcion: "",
  });

  const [detalleTemp, setDetalleTemp] = useState({
    producto_id: "",
    cantidad_requerida: "",
    unidades_id: "",
  });

  // Cargar datos iniciales
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [resProds, resMenus, resUnits] = await Promise.all([
          fetch(`${API_URL}/products`, { credentials: "include" }).then((r) => r.json()),
          fetch(`${API_URL}/menus`, { credentials: "include" }).then((r) => r.json()),
          fetch(`${API_URL}/units`, { credentials: "include" }).then((r) => r.json()),
        ]);

        const mfiltados = resMenus.filter((menu) => menu.tipo === 'ELABORADO');

        setProductos(resProds);
        setMenus(mfiltados);
        setUnidades(resUnits);
      } catch (error) {
        console.error("Error cargando productos/menus/unidades:", error);
      }
    };

    fetchData();
    cargarRecetas();
  }, []);

  const cargarRecetas = async () => {
    try {
      const res = await getRecipes();
      setRecetas(res);
    } catch (error) {
      console.error("Error al cargar recetas:", error);
      alert('Error al cargar recetas');
    }
  };

  // Manejo de inputs del formulario
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // handleAddDetalle - VERSIÓN MEJORADA
  const handleAddDetalle = () => {
    const { producto_id, cantidad_requerida, unidades_id } = detalleTemp;

    console.log("Agregando ingrediente:", detalleTemp);

    // Validación más estricta
    if (
      !producto_id ||
      !cantidad_requerida ||
      Number(cantidad_requerida) <= 0 ||
      !unidades_id
    ) {
      alert("Completa todos los campos del ingrediente.");
      return;
    }

    const prod = productos.find((p) => p.pid === parseInt(producto_id, 10));

    const nuevoIngrediente = {
      producto_id: Number(producto_id),
      cantidad_requerida: Number(cantidad_requerida),
      unidades_id: Number(unidades_id),
    };

    console.log("Nuevo ingrediente creado:", nuevoIngrediente);

    setIngredientes((prev) => [...prev, nuevoIngrediente]);

    // Resetear
    setDetalleTemp({
      producto_id: "",
      cantidad_requerida: "",
      unidades_id: ""
    });
  };

  // Enviar formulario (crear o editar)
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (ingredientes.length === 0) {
      alert("Agrega al menos un ingrediente.");
      return;
    }

    const payload = {
      peid: Number(formData.peid),
      descripcion: formData.descripcion,
      ingredientes: ingredientes.map(i => {
        if (!i.unidades_id) {
          throw new Error("Ingrediente sin unidad de medida");
        }
        return {
          producto_id: i.producto_id,
          cantidad_requerida: i.cantidad_requerida,
          unidades_id: i.unidades_id
        };
      })
    };

    try {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing
        ? `${API_URL}/recipes/update_recipe/${selectedRecipe}`
        : `${API_URL}/recipes/add_recipe`;

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Error en la petición");
      }

      alert(isEditing ? "Receta actualizada" : "Receta creada");
      cargarRecetas();
      closeFormModal();
    } catch (error) {
      console.error("Error guardando receta:", error);
      alert("Hubo un error al guardar la receta");
    }
  };

  // Abrir edición
  const handleEdit = async (r) => {
    try {
      const res = await fetch(`${API_URL}/recipes/${r.receta_id}/details`, {
        credentials: "include",
      });
      const data = await res.json();

      setIngredientes(data.details || []);
      setFormData({
        peid: r.peid,
        descripcion: r.descripcion,
      });

      setSelectedRecipe(r.receta_id);
      setIsEditing(true);
      setShowForm(true);
    } catch (error) {
      console.error("Error al cargar detalle para editar:", error);
      alert("Error al cargar detalle para editar")
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Anular esta receta?")) return;

    try {
      const res = await fetch(`${API_URL}/recipes/${id}/anull`, {
        method: "PATCH",
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.msg || "No se pudo anular");
      alert("Receta anulada");
      cargarRecetas();
    } catch (error) {
      console.error("Error al anular receta:", error);
      alert("Error al anular receta")
    }
  };

  const removeIngredient = (index) => {
    setIngredientes((prev) => prev.filter((_, i) => i !== index));
  };

  const [detalleReceta, setDetalleReceta] = useState({
    receta_id: null,
    detalles: []
  });

  // Modifica la función verDetalles:
  const verDetalles = async (receta_id) => {
    try {
      const res = await fetch(`${API_URL}/recipes/${receta_id}/details`, {
        credentials: "include",
      });
      const data = await res.json();
      setDetalleReceta({
        receta_id: receta_id,
        detalles: data.details || []
      });
      setShowDetalles(true);
    } catch (error) {
      console.error("Error obteniendo detalles:", error);
      alert("Error obteniendo detalles:", error)
    }
  };

  // Filtrado por nombre
  const recetasFiltradas = filtroNombre
    ? recetas.filter((r) => {
      const menu = menus.find((m) => m.peid === r.peid);
      const nombre = menu?.nombre?.toLowerCase() || "";
      return nombre.includes(filtroNombre.toLowerCase());
    })
    : recetas;

  // Cerrar modal de formulario
  const closeFormModal = () => {
    setShowForm(false);
    setIsEditing(false);
    setSelectedRecipe(null);
    setFormData({ peid: "", descripcion: "" });
    setIngredientes([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
      <div className="max-w-7xl mx-auto p-4">
        {/* Header Principal */}
        <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold text-slate-800 mb-2">Gestión de Recetas</h1>
              <p className="text-slate-600 text-sm">Administra las recetas</p>
            </div>
            {/* Filtro por nombre */}
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-slate-700">Filtrar por nombre:</span>
              <input
                type="text"
                value={filtroNombre}
                onChange={(e) => setFiltroNombre(e.target.value)}
                className="px-3 py-2 border border-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition duration-200 text-sm"
                placeholder="Nombre del menú"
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
              onClick={() => {
                closeFormModal();
                setShowForm(true);
              }}
              className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Crear Receta
            </button>
          </div>
        </div>

        {/* Lista de recetas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {recetasFiltradas.map((recipe) => {
            const menuItem = menus.find((m) => m.peid === recipe.peid);

            return (
              <div
                key={recipe.receta_id}
                className="flex flex-col bg-white rounded-xl border border-amber-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-200"
              >
                {/* Contenido */}
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-100 border border-amber-200 flex items-center justify-center shrink-0">
                      <svg
                        className="w-4 h-4 text-amber-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v13m0-13V6a2 2 0 112 2h-2m-2 0V5.5A2.5 2.5 0 109.5 8H12M5 12h14"
                        />
                      </svg>
                    </div>

                    <div className="min-w-0">
                      <h3 className="text-sm font-semibold text-slate-800 truncate">
                        {menuItem?.nombre || "Sin nombre"}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 line-clamp-2">
                        {recipe.descripcion}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Acciones - siempre abajo */}
                <div className="mt-auto border-t border-slate-100 px-3 py-3">
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => handleEdit(recipe)}
                      className="flex items-center justify-center gap-1 rounded-md bg-amber-500 hover:bg-amber-600 text-white text-xs font-medium py-1.5 transition"
                    >
                      ✏️ Editar
                    </button>

                    <button
                      onClick={() => handleDelete(recipe.receta_id)}
                      className="flex items-center justify-center gap-1 rounded-md bg-red-500 hover:bg-red-600 text-white text-xs font-medium py-1.5 transition"
                    >
                      🗑 Anular
                    </button>

                    <button
                      onClick={() => verDetalles(recipe.receta_id)}
                      className="flex items-center justify-center gap-1 rounded-md bg-blue-500 hover:bg-blue-600 text-white text-xs font-medium py-1.5 transition"
                    >
                      👁 Ver
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal para crear / editar receta */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto border border-amber-200">
              <div className="p-4 border-b border-amber-200">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold text-slate-800">
                    {isEditing ? "Editar Receta" : "Nueva Receta"}
                  </h2>
                  <button onClick={closeFormModal} className="text-gray-600 hover:text-gray-800">
                    ✕
                  </button>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="p-4 space-y-4">
                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Menú / Nombre</label>
                    <select
                      name="peid"
                      value={formData.peid}
                      onChange={handleInputChange}
                      className="w-full px-2 py-1.5 border border-amber-200 rounded-lg focus:ring-1 focus:ring-amber-500 transition duration-200 text-xs"
                      required
                    >
                      <option value="">Seleccione un menú</option>
                      {menus.map(menu => (
                        <option key={menu.peid} value={menu.peid}>
                          {menu.nombre}
                        </option>
                      ))}
                    </select>
                  </div>

                  <textarea
                    name="descripcion"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full px-2 py-1.5 border border-amber-200 rounded-lg focus:ring-1 focus:ring-amber-500 transition duration-200 text-xs"
                    placeholder="Descripción de la receta"
                    required
                  />
                </div>

                {/* Ingredientes */}
                <div className="space-y-2">
                  {ingredientes.map((ing, idx) => {
                    const prod = productos.find((p) => p.pid === ing.producto_id);
                    const uni = unidades.find((u) => u.unidades_id === ing.unidades_id);

                    return (
                      <div key={idx} className="grid grid-cols-12 gap-2 items-center p-2 bg-slate-50 rounded border border-slate-200 text-xs">
                        <div className="col-span-5">
                          <span>{prod?.descripcion || "Producto"}</span>
                        </div>
                        <div className="col-span-3">
                          <span>{ing.cantidad_requerida}</span>
                        </div>
                        <div className="col-span-3">
                          <span>{uni?.descripcion}</span>
                        </div>
                        <div className="col-span-1">
                          <button type="button" onClick={() => removeIngredient(idx)} className="text-red-600 hover:text-red-800">
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Agregar ingredient */}
                  {/* Select de Producto Mejorado */}
                  <div className="relative">
                    <div
                      onClick={() => setIsProductOpen(!isProductOpen)}
                      className="flex items-center justify-between px-3 py-2 border rounded cursor-pointer"
                    >
                      <span className="text-sm">
                        {detalleTemp.producto_id
                          ? productos.find(p => p.pid === detalleTemp.producto_id)?.descripcion
                          : "Producto"}
                      </span>
                      <span>▼</span>
                    </div>

                    {isProductOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow max-h-40 overflow-auto">
                        <input
                          type="text"
                          placeholder="Buscar..."
                          className="w-full p-2 border-b text-sm"
                          onChange={(e) => setProductSearch(e.target.value)}
                          autoFocus
                        />
                        {productos
                          .filter(p => p.descripcion.toLowerCase().includes(productSearch.toLowerCase()))
                          .map(p => (
                            <div
                              key={p.pid}
                              onClick={() => {
                                setDetalleTemp(prev => ({ ...prev, producto_id: p.pid }));
                                setIsProductOpen(false);
                              }}
                              className="p-2 text-sm hover:bg-gray-100 cursor-pointer"
                            >
                              {p.descripcion}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Input Cantidad */}
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Cantidad"
                    value={detalleTemp.cantidad_requerida}
                    onChange={(e) => setDetalleTemp(prev => ({ ...prev, cantidad_requerida: e.target.value }))}
                    className="px-3 py-2 border rounded text-sm w-full"
                  />

                  {/* Select Unidad con búsqueda */}
                  <div className="relative">
                    <div
                      onClick={() => setIsUnitOpen(!isUnitOpen)}
                      className="flex items-center justify-between px-3 py-2 border rounded cursor-pointer"
                    >
                      <span className="text-sm">
                        {detalleTemp.unidades_id
                          ? unidades.find(u => u.unidades_id === detalleTemp.unidades_id)?.descripcion
                          : "Unidad"}
                      </span>
                      <span>▼</span>
                    </div>

                    {isUnitOpen && (
                      <div className="absolute z-10 w-full mt-1 bg-white border rounded shadow max-h-40 overflow-auto">
                        <input
                          type="text"
                          placeholder="Buscar..."
                          className="w-full p-2 border-b text-sm"
                          onChange={(e) => setUnitSearch(e.target.value)}
                          autoFocus
                        />
                        {unidades
                          .filter(u => u.descripcion.toLowerCase().includes(unitSearch.toLowerCase()))
                          .map(u => (
                            <div
                              key={u.unidades_id}
                              onClick={() => {
                                setDetalleTemp(prev => ({ ...prev, unidades_id: u.unidades_id }));
                                setIsUnitOpen(false);
                              }}
                              className="p-2 text-sm hover:bg-gray-100 cursor-pointer"
                            >
                              {u.descripcion}
                            </div>
                          ))}
                      </div>
                    )}
                  </div>

                  {/* Botón Agregar */}
                  <button
                    type="button"
                    onClick={handleAddDetalle}
                    disabled={!detalleTemp.producto_id || !detalleTemp.cantidad_requerida || !detalleTemp.unidades_id}
                    className="bg-amber-500 text-white px-3 py-2 rounded text-sm hover:bg-amber-600 disabled:opacity-50"
                  >
                    + Agregar
                  </button>
                </div>

                {/* Botones */}
                <div className="flex justify-end gap-2 pt-3 border-t border-amber-200">
                  <button type="button" onClick={closeFormModal} className="px-3 py-1.5 border border-slate-300 rounded text-xs font-medium hover:bg-slate-50">
                    Cancelar
                  </button>
                  <button type="submit" className="px-3 py-1.5 bg-amber-500 text-white rounded text-xs font-medium hover:bg-amber-600 transition duration-200">
                    {isEditing ? "Actualizar" : "Guardar"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal para ver detalles de receta */}
        {showDetalles && detalleReceta.receta_id && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-amber-200">
              <div className="p-4">
                {/* Encabezado del modal */}
                <div className="flex justify-between items-center mb-4">
                  <h2 className="text-lg font-semibold text-slate-800">
                    Ingredientes de la Receta
                  </h2>
                  <button
                    onClick={() => {
                      setShowDetalles(false);
                      setDetalleReceta({ receta_id: null, detalles: [] });
                    }}
                    className="text-gray-500 hover:text-gray-700 transition-colors"
                  >
                    ✕
                  </button>
                </div>

                {/* Buscar la receta activa */}
                {(() => {
                  const recetaActiva = recetas.find(r => r.receta_id === detalleReceta.receta_id);

                  if (!recetaActiva) {
                    return (
                      <div className="text-center py-8">
                        <p className="text-slate-500">No se encontró información de la receta</p>
                      </div>
                    );
                  }

                  const menu = menus.find(m => m.peid === recetaActiva.peid);

                  return (
                    <>
                      {/* Información de la receta */}
                      <div className="bg-amber-50 rounded-xl p-3 mb-4 border border-amber-200">
                        <h3 className="font-bold text-slate-800 mb-1">{menu?.nombre || "Sin nombre"}</h3>
                        <p className="text-slate-600 text-sm">{recetaActiva.descripcion}</p>
                      </div>

                      {/* Lista de ingredientes */}
                      {detalleReceta.detalles.length > 0 ? (
                        <div className="space-y-2">
                          <div className="grid grid-cols-12 gap-2 text-xs font-semibold text-slate-700 mb-2 px-2">
                            <div className="col-span-7">Ingrediente</div>
                            <div className="col-span-3 text-right">Cantidad</div>
                            <div className="col-span-2 text-right">Unidad</div>
                          </div>

                          {detalleReceta.detalles.map((d, i) => {
                            const prod = productos.find(p => p.pid === d.producto_id);
                            const uni = unidades.find(u => u.unidades_id === d.unidades_id);

                            return (
                              <div
                                key={i}
                                className="grid grid-cols-12 gap-2 items-center p-2 hover:bg-slate-50 rounded-lg border border-slate-100 text-sm"
                              >
                                <div className="col-span-7">
                                  <span className="font-medium text-slate-800">
                                    {prod?.descripcion || "Producto"}
                                  </span>
                                </div>
                                <div className="col-span-3 text-right">
                                  <span className="text-slate-700 font-medium">
                                    {d.cantidad_requerida}
                                  </span>
                                </div>
                                <div className="col-span-2 text-right">
                                  <span className="text-slate-600">
                                    {uni?.descripcion || "-"}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-slate-500">No hay ingredientes para esta receta.</p>
                        </div>
                      )}
                    </>
                  );
                })()}

                {/* Botón de cierre */}
                <div className="mt-6 pt-4 border-t border-slate-200">
                  <button
                    onClick={() => {
                      setShowDetalles(false);
                      setDetalleReceta({ receta_id: null, detalles: [] });
                    }}
                    className="w-full px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-colors"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default RecipeForm;