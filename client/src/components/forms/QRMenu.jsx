import { useState, useEffect } from "react";
import { getCategories, getMenus } from "../../app/api/route";
import {
  Package, CreditCard, DollarSign, QrCode, Clock, MapPin,
  User, Phone, Mail, ChevronRight, X, CheckCircle, Building,
  AlertCircle, Table, Home, ShoppingCart, Plus, Minus, ChevronDown, ChevronUp
} from 'lucide-react';
import { loadStripe } from '@stripe/stripe-js';
import { useOrderPersistance } from '../../lib/hooks/useOrderPersistance';

const API_URL = "http://localhost:3000/api";

const HomePage = () => {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('todos');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [carritoAbierto, setCartAbierto] = useState(false);
  const [mostrarCheckout, setMostrarCheckout] = useState(false);
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodoPagoSeleccionado, setMetodoPagoSeleccionado] = useState(null);
  const [mesas, setMesas] = useState([]);
  const [selectorAbierto, setSelectorAbierto] = useState(false);
  const [procesandoPagoStripe, setProcesandoPagoStripe] = useState(false);
  const {
    cart: carrito,
    selectedTable: mesaSeleccionada,
    setCart,
    setSelectedTable,
    resetOrderSummary,
    resetCompleteOrder
  } = useOrderPersistance();

  // Estados para pedido
  const [procesandoPedido, setProcesandoPedido] = useState(false);
  const [pedidoCreado, setPedidoCreado] = useState(false);
  const [pedidoInfo, setPedidoInfo] = useState(null);

  useEffect(() => {
    cargarMenus();
    cargarCategorias();
    cargarMetodosPago();
    cargarMesas();

    // Verificar parámetros de URL
    const urlParams = new URLSearchParams(window.location.search);
    const mesaId = urlParams.get('mesa');
    const mesaNumero = urlParams.get('numero');
    const sessionId = urlParams.get('session_id');

    if (mesaId || mesaNumero) {
      buscarMesaDesdeQR(mesaId, mesaNumero);
    }

    // Verificar pedidos pendientes al cargar la página
    const pedidoPendiente = verificarPedidosPendientes();
    if (pedidoPendiente && !sessionId) {
      console.log('Hay pedido pendiente desde:', pedidoPendiente.fecha);
    }

    const recuperarPedido = sessionStorage.getItem('pedido_recuperar');

    if (recuperarPedido) {
      try {
        const { datos } = JSON.parse(recuperarPedido);

        if (window.confirm('¿Deseas recuperar tu pedido anterior?')) {
          setSelectedTable(datos.mesa);

          const carritoRecuperado = datos.carrito.map(item => ({
            peid: item.peid,
            nombre: item.nombre,
            precio_unitario: item.precio_unitario,
            cantidad: item.cantidad,
            tipo: item.tipo,
            imagen_url: item.imagen_url
          }));

          setCart(carritoRecuperado);
          setCartAbierto(true);
        }

        sessionStorage.removeItem('pedido_recuperar');
      } catch (error) {
        console.error('Error al recuperar pedido:', error);
      }
    }

  }, []);

  const buscarMesaDesdeQR = async (mesaId, mesaNumero) => {
    try {
      let mesaEncontrada = null;

      if (mesaId) {
        const res = await fetch(`${API_URL}/tables/${mesaId}`);
        if (res.ok) {
          mesaEncontrada = await res.json();
        }
      } else if (mesaNumero) {
        const res = await fetch(`${API_URL}/tables/search/${mesaNumero}`);
        if (res.ok) {
          const mesasData = await res.json();
          mesaEncontrada = mesasData.find(m => m.numero === Number(mesaNumero));
        }
      }

      if (mesaEncontrada) {
        setSelectedTable(mesaEncontrada);
      }
    } catch (error) {
      console.error('Error al buscar mesa:', error);
    }
  };

  const cargarMenus = async () => {
    try {
      const res = await getMenus();
      setProductos(res);
    } catch (error) {
      console.error('Error al cargar menús:', error);
      alert('Error al cargar menús');
    }
  };

  const cargarCategorias = async () => {
    try {
      const res = await getCategories();
      const cat = res.filter(c => c.nombre !== 'Insumos');
      setCategorias(cat);
    } catch (error) {
      console.error('Error al cargar categorías:', error);
      alert('Error al cargar categorías');
    }
  };

  const cargarMetodosPago = async () => {
    try {
      const res = await fetch(`${API_URL}/pay_methods`);
      const data = await res.json();
      setMetodosPago(data);
    } catch (error) {
      console.error('Error al cargar métodos de pago:', error);
    }
  };

  const cargarMesas = async () => {
    try {
      const res = await fetch(`${API_URL}/tables`);
      const data = await res.json();
      setMesas(data);
    } catch (error) {
      console.error('Error al cargar mesas:', error);
    }
  };

  const agregarAlCarrito = (producto) => {
    const existe = carrito.find(item => item.peid === producto.peid);

    if (existe) {
      setCart(
        carrito.map(item =>
          item.peid === producto.peid
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setCart([
        ...carrito,
        { ...producto, cantidad: 1 }
      ]);
    }
  };

  const getCategoriaCount = (catId) => {
    return productos.filter(producto => producto.cat_id === catId).length;
  };

  const getTotalProductos = () => {
    return productos.length;
  };

  const renderIconoCategoria = (categoria) => {
    const iconosPorNombre = {
      'hamburguesas': '🍔',
      'pizzas': '🍕',
      'pollos': '🍗',
      'tacos': '🌮',
      'bebidas': '🥤',
      'ensaladas': '🥗',
      'postres': '🍰',
      'sopas': '🍲',
      'sandwiches': '🥪',
      'desayunos': '🥞',
      'almuerzos': '🍛',
      'cenas': '🍽️',
    };
    const nombreNormalizado = categoria.nombre.toLowerCase();
    return iconosPorNombre[nombreNormalizado] || '🍽️';
  };

  const productosFiltrados = categoriaActiva === 'todos' || !categoriaActiva
    ? productos
    : productos.filter(producto => producto.cat_id === categoriaActiva);

  const eliminarDelCarrito = (productoId) => {
    setCart(carrito.filter(item => item.peid !== productoId));
  };

  const actualizarCantidad = (productoId, nuevaCantidad) => {
    if (nuevaCantidad < 1) {
      eliminarDelCarrito(productoId);
      return;
    }
    setCart(carrito.map(item =>
      item.peid === productoId
        ? { ...item, cantidad: nuevaCantidad }
        : item
    ));
  };

  const calcularTotal = () => {
    return carrito.reduce((total, item) => {
      const precio = item.precio_unitario || 0;
      const cantidad = item.cantidad || 0;
      return total + (precio * cantidad);
    }, 0);
  };

  const manejarErrorImagen = (e) => {
    e.target.style.display = 'none';
    const fallback = document.createElement('div');
    fallback.className = 'w-full h-full bg-red-100 flex items-center justify-center rounded-2xl';
    fallback.innerHTML = `
      <div class="text-center">
        <div class="text-2xl mb-2">🍔</div>
        <div class="text-red-600 text-sm">Imagen no disponible</div>
      </div>
    `;
    e.target.parentNode.appendChild(fallback);
  };

  const formatPrecio = (precio) => {
    if (precio == null) return '0';
    return new Intl.NumberFormat('es-PY').format(Math.round(precio));
  };

  const handleCheckout = () => {
    if (carrito.length === 0) {
      alert('Tu carrito está vacío');
      return;
    }

    if (!mesaSeleccionada) {
      alert('Por favor, selecciona una mesa primero');
      return;
    }

    setCartAbierto(false);
    setMostrarCheckout(true);
  };

  // Función para crear pedido (para métodos de pago no-Stripe) 
  const crearPedido = async (metodoPagoId, pagado) => {
    try {
      setProcesandoPedido(true);

      const productosPedido = carrito.map(item => ({
        peid: item.peid,
        cantidad: item.cantidad,
        precio_unitario: item.precio_unitario,
        tipo: item.tipo || 'ELABORADO'
      }));

      const pedidoData = {
        mid: mesaSeleccionada.mid,
        eid: 1,
        pago_id: metodoPagoId,
        total: calcularTotal(),
        pagado,
        productos: productosPedido
      };

      const response = await fetch(`${API_URL}/orders/add_order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pedidoData),
        credentials: 'include'
      });

      const result = await response.json();

      // 🚨 CLAVE
      if (!response.ok) {
        throw new Error(result.error || result.message);
      }

      // SOLO SI EL PEDIDO SE CREÓ
      await fetch(`${API_URL}/tables/${mesaSeleccionada.mid}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'ocupada' }),
        credentials: 'include'
      });

      const pedidoId = result.order?.pedido_id;

      setPedidoInfo({
        pedidoId,
        eid: 1,
        total: pedidoData.total,
        metodoPago: metodoPagoSeleccionado?.descripcion || 'Otro método',
        mesa: mesaSeleccionada.numero,
        pagado
      });

      setPedidoCreado(true);

    } catch (err) {
      console.error('Error al crear pedido:', err);
      alert("No se pudo crear el pedido", err);
    } finally {
      setProcesandoPedido(false);
    }
  };

  // Función para recuperar datos 
  const recuperarPedidoTemporal = () => {
    const datos = localStorage.getItem('pedido_pendiente');
    if (!datos) return null;
    try {
      return JSON.parse(datos);
    } catch (error) {
      console.error('Error al parsear pedido temporal:', error);
      return null;
    }
  };
  // Función para limpiar datos temporales 
  const limpiarPedidoTemporal = () => {
    localStorage.removeItem('pedido_pendiente');
    sessionStorage.removeItem('pedido_stripe_backup');
  };
  // Función para verificar si hay pedido pendiente 
  const verificarPedidosPendientes = () => {
    const pendiente = recuperarPedidoTemporal();
    if (pendiente) {
      // Verificar si tiene más de 1 hora 
      const fechaPedido = new Date(pendiente.fecha);
      const ahora = new Date();
      const diferenciaHoras = (ahora - fechaPedido) / (1000 * 60 * 60);
      if (diferenciaHoras > 1) {
        // Pedido muy viejo, limpiar 
        limpiarPedidoTemporal();
        return null;
      }
      return pendiente;
    }
    return null;
  };
  // Función para manejar el pago según el método seleccionado 
  const manejarPago = async () => {
    if (!metodoPagoSeleccionado) {
      alert('Por favor, selecciona un método de pago');
      return;
    }
    if (!mesaSeleccionada) {
      alert('No hay mesa seleccionada');
      return;
    }
    // Si es tarjeta, usar Stripe 
    if (metodoPagoSeleccionado.descripcion === 'Tarjeta crédito' || metodoPagoSeleccionado.descripcion === 'Tarjeta débito') {
      await procesarPagoStripe();
    } else {
      // Para otros métodos, crear pedido directamente 
      const pagado = false;
      await crearPedido(metodoPagoSeleccionado.pago_id, pagado);
    }
  };
  const procesarPagoStripe = async () => {
    if (carrito.length === 0) {
      alert('Tu carrito está vacío');
      return;
    }

    if (!mesaSeleccionada) {
      alert('Por favor, selecciona una mesa primero');
      return;
    }

    if (!metodoPagoSeleccionado) {
      alert('Selecciona un método de pago');
      return;
    }

    try {
      setProcesandoPagoStripe(true);

      const total = calcularTotal();

      const pedidoPendiente = {
        carrito: carrito.map(item => ({
          peid: item.peid,
          nombre: item.nombre,
          precio_unitario: item.precio_unitario,
          cantidad: item.cantidad,
          tipo: item.tipo
        })),
        mesa: {
          mid: mesaSeleccionada.mid,
          numero: mesaSeleccionada.numero
        },
        cliente_id: null,
        pago_id: metodoPagoSeleccionado.pago_id,
        total,
        fecha: new Date()
      };

      // Guardar pedido pendiente
      localStorage.setItem(
        'pedido_pendiente',
        JSON.stringify(pedidoPendiente)
      );

      console.log(mesaSeleccionada.mid)

      // Datos para Stripe
      const stripeData = {
        productos: carrito,
        mesa: {
          mid: mesaSeleccionada.mid, // ✅ BIEN
          numero: mesaSeleccionada.numero
        },
        total,
        metadata: {
          mesa_id: String(mesaSeleccionada.mid),
          pago_id: String(metodoPagoSeleccionado.pago_id),
          tipo: 'pedido_restaurante'
        }
      };

      const response = await fetch(
        `${API_URL}/orders/create_checkout_session`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(stripeData)
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw errorData;
      }

      const session = await response.json();

      // REDIRECCIÓN A STRIPE
      window.location.href = session.url;

    } catch (error) {
      console.error('Error al procesar pago:', error);

      alert('Error al procesar el pago. Intente nuevamente.');

    } finally {
      setProcesandoPagoStripe(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
            MENÚ <span className="text-red-600">EXPRESS</span>
          </h1>
          <p className="text-gray-600 mt-1 text-sm md:text-base">
            ¡Listo en minutos! Disfruta de nuestras especialidades preparadas al momento.
          </p>
        </div>

        {/* Selector de Mesa FLOTANTE y COMPACTO */}
        <div className="relative mb-4">
          <div className="flex items-center justify-center">
            {/* Selector compacto flotante */}
            <div className="relative inline-block">
              <button
                onClick={() => setSelectorAbierto(!selectorAbierto)}
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl font-medium 
                  transition-all duration-300 shadow-md hover:shadow-lg
                  ${mesaSeleccionada
                    ? 'bg-gradient-to-r from-green-500 to-green-600 text-white hover:from-green-600 hover:to-green-700'
                    : 'bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600'
                  }
                `}
              >
                <Table className="w-4 h-4" />
                <span className="text-sm">
                  {mesaSeleccionada
                    ? `Mesa ${mesaSeleccionada.numero}`
                    : 'Seleccionar Mesa'
                  }
                </span>
                {selectorAbierto ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {/* Estado de la mesa seleccionada */}
              {mesaSeleccionada && (
                <div className="absolute -right-2 -top-2">
                  <span className={`
                    inline-flex items-center justify-center w-5 h-5 rounded-full text-xs font-bold border-2 border-white shadow
                    ${mesaSeleccionada.estado_mesa_id?.nombre === 'disponible'
                      ? 'bg-green-500 text-white'
                      : mesaSeleccionada.estado_mesa_id?.nombre === 'ocupada'
                        ? 'bg-red-500 text-white'
                        : 'bg-yellow-500 text-white'
                    }
                  `}>
                    {mesaSeleccionada.estado_mesa_id?.nombre === 'disponible' ? '✓' :
                      mesaSeleccionada.estado_mesa_id?.nombre === 'ocupada' ? '✗' : '!'}
                  </span>
                </div>
              )}

              {/* Dropdown de mesas */}
              {selectorAbierto && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-xl shadow-2xl border border-red-100 z-50 overflow-hidden">
                  <div className="p-2">
                    {/* Encabezado */}
                    <div className="flex items-center justify-between mb-2 px-2">
                      <h3 className="text-sm font-bold text-gray-900">Seleccionar Mesa</h3>
                      <button
                        onClick={() => setSelectorAbierto(false)}
                        className="text-gray-400 hover:text-gray-600 p-1"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Lista de mesas */}
                    <div className="max-h-64 overflow-y-auto">
                      {mesas.map(mesa => (
                        <button
                          key={mesa.mid}
                          onClick={() => {
                            setSelectedTable(mesa);
                            setSelectorAbierto(false);
                          }}
                          className={`
                            w-full text-left px-3 py-2 rounded-lg mb-1 transition-all duration-200
                            hover:bg-red-50 border border-transparent hover:border-red-200
                            ${mesaSeleccionada?.mid === mesa.mid
                              ? 'bg-gradient-to-r from-red-50 to-orange-50 border-red-300'
                              : 'bg-white'
                            }
                          `}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className={`
                                w-6 h-6 rounded flex items-center justify-center text-xs font-bold
                                ${mesa.estado_mesa_id?.nombre === 'disponible'
                                  ? 'bg-green-100 text-green-700'
                                  : mesa.estado_mesa_id?.nombre === 'ocupada'
                                    ? 'bg-red-100 text-red-700'
                                    : 'bg-yellow-100 text-yellow-700'
                                }
                              `}>
                                {mesa.numero}
                              </div>
                              <div>
                                <span className="text-sm font-medium text-gray-900">Mesa {mesa.numero}</span>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <span className="text-xs text-gray-500">{mesa.capacidad} pers.</span>
                                  <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 text-gray-700">
                                    {mesa.estado_mesa_id?.nombre === 'disponible' ? '🟢' : '🔴'}
                                  </span>
                                </div>
                              </div>
                            </div>
                            {mesaSeleccionada?.mid === mesa.mid && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Información de mesa seleccionada */}
          {mesaSeleccionada && (
            <div className="text-center mt-2">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 px-3 py-1.5 rounded-full border border-green-200">
                <span className="text-sm font-medium text-gray-900">
                  Mesa {mesaSeleccionada.numero} • {mesaSeleccionada.capacidad} personas
                </span>
                <button
                  onClick={() => setSelectedTable(null)}
                  className="text-gray-400 hover:text-gray-600 p-0.5"
                  title="Cambiar mesa"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Mensaje si no hay mesa seleccionada */}
        {!mesaSeleccionada && (
          <div className="text-center mb-4">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-yellow-50 to-amber-50 px-4 py-2 rounded-xl border border-yellow-200">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="text-sm text-gray-700">
                Selecciona una mesa para comenzar a ordenar
              </span>
            </div>
          </div>
        )}

        {/* Categorías*/}
        {mesaSeleccionada && (
          <div className="mb-6">
            <div className="flex flex-wrap gap-1.5 justify-center">
              <button
                onClick={() => setCategoriaActiva('todos')}
                className={`
                  px-3 py-1.5 rounded-lg font-medium transition-all duration-300 border text-xs
                  ${categoriaActiva === 'todos'
                    ? 'bg-red-500 text-white shadow border-red-600'
                    : 'bg-white text-gray-700 hover:bg-red-50 border-red-200 hover:border-red-300'
                  }
                `}
              >
                <span className="flex items-center gap-1.5">
                  🍽️ Todos
                  <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${categoriaActiva === 'todos'
                    ? 'bg-red-600'
                    : 'bg-red-100 text-red-700'
                    }`}>
                    {getTotalProductos()}
                  </span>
                </span>
              </button>

              {categorias.map(categoria => (
                <button
                  key={categoria.cat_id}
                  onClick={() => setCategoriaActiva(categoria.cat_id)}
                  className={`
                    px-3 py-1.5 rounded-lg font-medium transition-all duration-300 border text-xs
                    ${categoriaActiva === categoria.cat_id
                      ? 'bg-red-500 text-white shadow border-red-600'
                      : 'bg-white text-gray-700 hover:bg-red-50 border-red-200 hover:border-red-300'
                    }
                  `}
                >
                  <span className="flex items-center gap-1.5">
                    {renderIconoCategoria(categoria)}
                    {categoria.nombre}
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${categoriaActiva === categoria.cat_id
                      ? 'bg-red-600'
                      : 'bg-red-100 text-red-700'
                      }`}>
                      {getCategoriaCount(categoria.cat_id)}
                    </span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Grid de Productos*/}
        {mesaSeleccionada && productosFiltrados.length === 0 ? (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
              <Package className="w-6 h-6 text-slate-400" />
            </div>
            <h3 className="text-sm font-medium text-slate-700 mb-1">
              No hay productos en esta categoría
            </h3>
          </div>
        ) : mesaSeleccionada ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 mb-8">
            {productosFiltrados.map(producto => (
              <div
                key={producto.peid}
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer group border border-red-100 overflow-hidden hover:-translate-y-1"
                onClick={() => setProductoSeleccionado(producto)}
              >
                <div className="relative h-36 overflow-hidden">
                  {producto.imagen_url ? (
                    <img
                      src={producto.imagen_url}
                      alt={producto.nombre}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={manejarErrorImagen}
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
                      <span className="text-2xl">{renderIconoCategoria({ nombre: 'default' })}</span>
                    </div>
                  )}
                  <div className="absolute top-1.5 right-1.5">
                    <span className="bg-white/95 backdrop-blur-sm text-red-600 px-1.5 py-0.5 rounded text-xs font-bold shadow">
                      {formatPrecio(producto.precio_unitario)} ₲
                    </span>
                  </div>
                </div>

                <div className="p-2">
                  <h3 className="font-bold text-gray-900 text-xs mb-1 group-hover:text-red-600 transition-colors line-clamp-2 h-8">
                    {producto.nombre}
                  </h3>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      agregarAlCarrito(producto);
                    }}
                    className="w-full py-1.5 rounded-md font-medium transition-all duration-300 flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white text-xs shadow hover:shadow-sm"
                  >
                    <Plus className="w-3 h-3" />
                    AGREGAR
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* Modal de Detalle de Producto */}
        {productoSeleccionado && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden">
              <div className="p-4 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-bold text-gray-900">{productoSeleccionado.nombre}</h2>
                <button
                  onClick={() => setProductoSeleccionado(null)}
                  className="text-gray-500 hover:text-gray-700 p-1 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 space-y-3">
                {/* Imagen del producto */}
                <div className="w-full h-48 rounded-lg overflow-hidden">
                  {productoSeleccionado.imagen_url ? (
                    <img
                      src={productoSeleccionado.imagen_url}
                      alt={productoSeleccionado.nombre}
                      className="w-full h-full object-cover"
                      onError={manejarErrorImagen}
                    />
                  ) : (
                    <div className="w-full h-full bg-red-100 flex items-center justify-center text-3xl">
                      🍽️
                    </div>
                  )}
                </div>

                {/* Información adicional */}
                <div className="space-y-1">
                  {productoSeleccionado.descripcion && (
                    <p className="text-sm text-gray-700">{productoSeleccionado.descripcion}</p>
                  )}
                  {productoSeleccionado.porciones && (
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Porciones/Unidades: </span>
                      {productoSeleccionado.porciones}
                    </p>
                  )}
                  {productoSeleccionado.tiempo_preparacion && (
                    <p className="text-xs text-gray-500">
                      <span className="font-medium">Tiempo de preparacion: </span>
                      {productoSeleccionado.tiempo_preparacion} min.
                    </p>
                  )}
                </div>

                {/* Precio y botón agregar al carrito */}
                <div className="flex justify-between items-center mt-3">
                  <span className="font-bold text-red-600 text-lg">
                    {formatPrecio(productoSeleccionado.precio_unitario)} ₲
                  </span>
                  <button
                    onClick={() => {
                      agregarAlCarrito(productoSeleccionado);
                      setProductoSeleccionado(null); // cerrar modal al agregar
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg font-bold text-sm"
                  >
                    Agregar al carrito
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Botón del Carrito */}
        {carrito.length > 0 && mesaSeleccionada && !mostrarCheckout && (
          <button
            onClick={() => setCartAbierto(true)}
            className="fixed bottom-4 right-4 bg-red-500 hover:bg-red-600 text-white p-3 rounded-xl shadow-xl transition-all duration-300 hover:scale-105 group z-40"
          >
            <div className="flex items-center gap-2">
              <div className="relative">
                <ShoppingCart className="w-5 h-5" />
                <span className="absolute -top-1.5 -right-1.5 bg-yellow-400 text-red-700 text-xs rounded-full w-4 h-4 flex items-center justify-center font-bold">
                  {carrito.reduce((total, item) => total + (item.cantidad || 0), 0)}
                </span>
              </div>
              <span className="font-bold text-sm">{formatPrecio(calcularTotal())} ₲</span>
            </div>
          </button>
        )}

        {/* Modal del Carrito */}
        {carritoAbierto && carrito.length > 0 && mesaSeleccionada && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm max-h-[80vh] overflow-hidden">
              <div className="p-4 border-b border-red-100 bg-red-500 text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold">TU PEDIDO</h2>
                    <p className="text-xs text-red-100">Mesa {mesaSeleccionada.numero}</p>
                  </div>
                  <button
                    onClick={() => setCartAbierto(false)}
                    className="text-white hover:text-red-100 transition-colors p-1 hover:bg-red-600 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 space-y-3 max-h-64 overflow-y-auto">
                {carrito.map(item => (
                  <div key={item.peid} className="flex items-center gap-3 bg-red-50 rounded-lg p-3 border border-red-200">
                    <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-100 to-orange-100 flex items-center justify-center">
                      <img
                        src={item.imagen_url}
                        alt={item.nombre}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        onError={manejarErrorImagen}
                      />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 text-sm line-clamp-1">{item.nombre}</h4>
                      <p className="text-red-600 font-bold text-sm">{formatPrecio(item.precio_unitario)} ₲</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => actualizarCantidad(item.peid, item.cantidad - 1)}
                        className="w-6 h-6 rounded-full bg-white border border-red-300 flex items-center justify-center hover:bg-red-100 transition-colors"
                      >
                        <Minus className="w-3 h-3 text-red-600" />
                      </button>
                      <span className="font-bold text-gray-900 text-sm min-w-6 text-center">{item.cantidad}</span>
                      <button
                        onClick={() => actualizarCantidad(item.peid, item.cantidad + 1)}
                        className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center hover:bg-red-600 transition-colors"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 border-t border-red-100 bg-gray-50">
                <div className="space-y-2 mb-4">
                  <div className="flex justify-between text-gray-700 text-sm">
                    <span>Subtotal</span>
                    <span>{formatPrecio(calcularTotal())} ₲</span>
                  </div>
                  <div className="flex justify-between text-gray-700 text-sm">
                    <span>IVA (10%):</span>
                    <span>{formatPrecio(calcularTotal() * 0.10)} ₲</span>
                  </div>
                  <div className="flex justify-between items-center font-bold text-gray-900 pt-2 border-t border-gray-300">
                    <span>TOTAL:</span>
                    <span className="text-red-600">{formatPrecio(calcularTotal())} ₲</span>
                  </div>
                </div>
                <button
                  onClick={handleCheckout}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-3 rounded-lg font-bold transition-all duration-300 shadow hover:shadow-md flex items-center justify-center gap-2"
                >
                  <ChevronRight className="w-4 h-4" />
                  PROCEDER AL PAGO
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Checkout */}
        {mostrarCheckout && !pedidoCreado && mesaSeleccionada && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm overflow-y-auto">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-lg font-bold text-gray-900">Finalizar Pedido</h2>
                    <p className="text-gray-600 text-sm">Mesa {mesaSeleccionada.numero}</p>
                  </div>
                  <button
                    onClick={() => {
                      setMostrarCheckout(false)
                    }}
                    className="text-gray-500 hover:text-gray-700 transition-colors p-1 hover:bg-gray-200 rounded-lg"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)]">
                <div className="grid grid-cols-1 gap-6">
                  {/* Resumen y Métodos de Pago */}
                  <div>
                    <h3 className="font-bold text-gray-900 mb-3">Resumen del Pedido</h3>
                    <div className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-200">
                      <div className="space-y-2 max-h-32 overflow-y-auto mb-3">
                        {carrito.map(item => (
                          <div key={item.peid} className="flex justify-between items-center">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900">
                                {item.nombre} x{item.cantidad}
                              </p>
                            </div>
                            <p className="text-sm font-medium text-gray-900">
                              {formatPrecio(item.precio_unitario * item.cantidad)} ₲
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="space-y-1.5 border-t border-gray-300 pt-3">
                        <div className="flex justify-between text-gray-700 text-sm">
                          <span>Subtotal:</span>
                          <span>{formatPrecio(calcularTotal())} ₲</span>
                        </div>
                        <div className="flex justify-between text-gray-700 text-sm">
                          <span>IVA (10%):</span>
                          <span>{formatPrecio(calcularTotal() * 0.10)} ₲</span>
                        </div>
                        <div className="flex justify-between font-bold text-gray-900 pt-1.5 border-t border-gray-300">
                          <span>TOTAL:</span>
                          <span className="text-red-600">{formatPrecio(calcularTotal())} ₲</span>
                        </div>
                      </div>
                    </div>

                    {/* Métodos de Pago */}
                    <div className="mb-4">
                      <h3 className="font-bold text-gray-900 mb-2">Método de Pago</h3>
                      <div className="grid grid-cols-1 gap-2">
                        {metodosPago.map(metodo => (
                          <button
                            key={metodo.pago_id}
                            onClick={() => setMetodoPagoSeleccionado(metodo)}
                            className={`p-3 rounded-lg border-2 transition-all text-sm ${metodoPagoSeleccionado?.pago_id === metodo.pago_id
                              ? 'border-red-500 bg-red-50'
                              : 'border-gray-200 hover:border-red-300 hover:bg-red-50'
                              }`}
                          >
                            <div className="flex items-center gap-2">
                              <div className={`p-1.5 rounded ${metodoPagoSeleccionado?.pago_id === metodo.pago_id
                                ? 'bg-red-100 text-red-600'
                                : 'bg-gray-100 text-gray-600'
                                }`}>
                                {metodo.descripcion === 'Efectivo' && <DollarSign className="w-4 h-4" />}
                                {metodo.descripcion === 'Transferencia' && <Building className="w-4 h-4" />}
                                {(metodo.descripcion === 'Tarjeta crédito' || metodo.descripcion === 'Tarjeta débito') && <CreditCard className="w-4 h-4" />}
                                {metodo.descripcion === 'pendiente' && <Clock className="w-4 h-4" />}
                                {metodo.descripcion === 'Qr' && <QrCode className="w-4 h-4" />}
                              </div>
                              <div className="text-left">
                                <p className="font-medium text-gray-900">{metodo.descripcion}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Botón de Confirmar */}
                    <button
                      onClick={manejarPago}
                      disabled={procesandoPedido || procesandoPagoStripe || !metodoPagoSeleccionado}
                      className="w-full bg-gradient-to-r from-green-500 to-green-600 text-white py-3 rounded-lg font-bold hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
                    >
                      {(procesandoPedido || procesandoPagoStripe) ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Procesando...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4" />
                          {metodoPagoSeleccionado?.descripcion === 'Tarjeta crédito' ||
                            metodoPagoSeleccionado?.descripcion === 'Tarjeta débito'
                            ? 'PAGAR CON TARJETA'
                            : 'CONFIRMAR PEDIDO'}
                        </>
                      )}
                    </button>

                    {/* Información sobre pago con tarjeta */}
                    {(metodoPagoSeleccionado?.descripcion === 'Tarjeta crédito' ||
                      metodoPagoSeleccionado?.descripcion === 'Tarjeta débito') && (
                        <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                          <p className="text-xs text-blue-700 text-center">
                            Serás redirigido a Stripe para completar el pago de forma segura
                          </p>
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Confirmación de Pedido */}
        {pedidoCreado && pedidoInfo && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-xl w-full max-w-sm">
              <div className="p-4 text-center">
                <div className={`w-12 h-12 mx-auto mb-3 rounded-full flex items-center justify-center
          ${pedidoInfo.pagado
                    ? 'bg-gradient-to-br from-green-100 to-green-200'
                    : 'bg-gradient-to-br from-yellow-100 to-yellow-200'
                  }`}>
                  <CheckCircle className={`w-6 h-6 ${pedidoInfo.pagado ? 'text-green-500' : 'text-yellow-500'}`} />
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-2">
                  {pedidoInfo.pagado ? '¡Pedido Confirmado y Pagado!' : '¡Pedido Confirmado!'}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {pedidoInfo.pagado
                    ? 'Tu pedido ha sido registrado y pagado exitosamente'
                    : 'Tu pedido ha sido registrado. Por favor, realiza el pago en caja.'}
                </p>

                <div className="bg-gray-50 rounded-lg p-3 mb-4 border border-gray-200">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Pedido:</span>
                      <span className="font-bold">#{pedidoInfo.pedidoId}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Mesa:</span>
                      <span className="font-bold">{pedidoInfo.mesa}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Total:</span>
                      <span className="font-bold">{formatPrecio(pedidoInfo.total)} ₲</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Método:</span>
                      <span className="font-bold">{pedidoInfo.metodoPago}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">Estado:</span>
                      <span className={`font-bold ${pedidoInfo.pagado ? 'text-green-600' : 'text-yellow-600'}`}>
                        {pedidoInfo.pagado ? 'PAGADO' : 'PENDIENTE DE PAGO'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setPedidoCreado(false);
                      setMostrarCheckout(false);
                      setPedidoInfo(null);
                      // Solo limpiar el carrito
                      setCart([]);
                      // Mantener mesa seleccionada
                    }}
                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-2 rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all text-sm"
                  >
                    Seguir Ordenando
                  </button>
                  <button
                    onClick={() => {
                      setPedidoCreado(false);
                      setMostrarCheckout(false);
                      setPedidoInfo(null);
                      // Limpiar todo completamente
                      resetCompleteOrder();
                    }}
                    className="flex-1 bg-gradient-to-r from-gray-500 to-gray-600 text-white py-2 rounded-lg font-medium hover:from-gray-600 hover:to-gray-700 transition-all text-sm"
                  >
                    Finalizar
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

export default HomePage;