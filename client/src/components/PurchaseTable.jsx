
const PurchaseTable = ({
  titulo,
  comprasFiltradas,
  proveedores,
  usuarios,
  verDetalles,
  handleAnular,
}) => {
  // Formatear fecha
  const formatFecha = (fecha) => {
    return new Date(fecha).toLocaleDateString('es-PY', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };
  return (
    <>
      {comprasFiltradas.length === 0 ? (
        <div className="text-center py-12 text-slate-500">
          <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
            <svg className="w-8 h-8 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <p className="text-base font-medium text-slate-600 mb-1">No hay compras registradas para la fecha seleccionada</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden border border-amber-200">
          <p className="text-base font-medium text-slate-600 mb-1 text-center">{titulo}</p>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-amber-100">
              <thead className="bg-amber-50">
                <tr>
                  {["Nro. Fact", "Fecha Compra", "Proveedor", "Comprador", "Total", "Acciones"].map(
                    (titulo) => (
                      <th
                        key={titulo}
                        className="px-6 py-4 text-left text-xs font-semibold text-amber-900 uppercase tracking-wider"
                      >
                        {titulo}
                      </th>
                    )
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-amber-100">
                {comprasFiltradas.map((compra) => {
                  const proveedor = proveedores.find(
                    (p) => p.proveedor_id === compra.proveedor_id
                  );
                  const usuario = usuarios.find((u) => u.uid === compra.usuario_id);

                  return (
                    <tr
                      key={compra.compra_id}
                      className="hover:bg-amber-50/50 transition-all duration-200 group"
                    >
                      {/* Nro Factura */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <svg
                            className="w-4 h-4 text-amber-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                          <span className="text-sm font-medium text-slate-800">
                            {compra.nro_factura}
                          </span>
                        </div>
                      </td>

                      {/* Fecha */}
                      <td className="px-6 py-4">
                        <span className="text-sm font-medium text-slate-800 group-hover:text-amber-700 transition-colors">
                          {formatFecha(compra.fecha_compra)}
                        </span>
                      </td>

                      {/* Proveedor */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {proveedor?.nombre || "N/A"}
                        </span>
                      </td>

                      {/* Usuario */}
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                          {usuario?.nombre || "N/A"}
                        </span>
                      </td>

                      {/* Total */}
                      <td className="px-6 py-4">
                        <span className="text-sm font-semibold text-green-600">
                          {Math.round(compra.total)} ₲
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => verDetalles(compra.compra_id)}
                            className="flex items-center gap-1 px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg text-xs font-medium transition-all duration-200 hover:shadow-md group"
                          >
                            <svg
                              className="w-3 h-3 group-hover:scale-110 transition-transform"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                              />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                            Ver Detalle
                          </button>
                          { titulo !== 'Compras Anuladas' && (
                            <button
                              onClick={() => handleAnular(compra.compra_id)}
                              className="flex items-center gap-1 px-3 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-medium transition-all duration-200 hover:shadow-md group"
                            >
                              <svg
                                className="w-3 h-3 group-hover:scale-110 transition-transform"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                              Anular
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </>
  );
};

export default PurchaseTable;