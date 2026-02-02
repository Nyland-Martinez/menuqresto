import { useState, useEffect, useRef } from 'react';
import { getMenus, getCategories } from '../../app/api/route';
import { useOrderPersistance } from '../../lib/hooks/useOrderPersistance';
import {
  Plus, Trash2, Edit2, Package, DollarSign, Tag, Image as ImageIcon,
  ShoppingCart, Upload, X, Check, User, Coffee,
  Clock, Home, UtensilsCrossed, Printer, CreditCard,
  QrCode, ChevronRight, SearchIcon, CheckCircle, AlertCircle,
  UserPlus, Phone, Mail, MapPin, Building, Save, Receipt, Download
} from 'lucide-react';
import OrderPaymentModal from './OrderPaymentModal';
import ClienteFormModal from './ClientForm';
import OrderDetailsModal from './OrderDetailsModal';
import TicketTemplate from '../Ticket';

const API_URL = "http://localhost:3000/api";

const MenuManagement = () => {
  const [activeTab, setActiveTab] = useState('menu');
  const [activeCategory, setActiveCategory] = useState('todo');
  const [filtroNombre, setFiltroNombre] = useState("");
  // Estados iniciales
  const { cart, selectedTable, setCart, setSelectedTable, clearOrderData, resetOrderSummary, resetCompleteOrder } = useOrderPersistance();
  const [menus, setMenus] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [categorias, setCategorias] = useState([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Estados para pedidos y mesas
  const [showCustomerModal, setShowCustomerModal] = useState(false);
  const [searchDocument, setSearchDocument] = useState('');
  const [searchingCustomer, setSearchingCustomer] = useState(false);
  const [pedidoTotal, setPedidoTotal] = useState(0);
  const [pedido, setPedido] = useState(null);
  const [tables, setTables] = useState([]);
  const [requiresInvoice, setRequiresInvoice] = useState(false);

  // Estados para pago
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [customerPaid, setCustomerPaid] = useState('');
  const [showPaymentSuccess, setShowPaymentSuccess] = useState(false);
  const [metodosPago, setMetodosPago] = useState([]);
  const [metodoPagoId, setMetodoPagoId] = useState("");
  const [estadosPedido, setEstadosPedido] = useState([]);
  const [estadoId, setEstadoId] = useState("");

  // Estados para nuevo cliente
  const [showNewCustomerModal, setShowNewCustomerModal] = useState(false);
  const [newCustomerData, setNewCustomerData] = useState({
    nombre: '',
    apellido: '',
    documento: '',
    telefono: '',
    direccion: '',
    ruc: ''
  });

  // Formulario
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    cat_id: '',
    precio_unitario: '',
    imagen_archivo: null,
    imagen_preview: '',
    porciones: '',
    tiempo_preparacion: '',
    tipo: ''
  });

  const fileInputRef = useRef(null);

  // Cargar datos iniciales
  useEffect(() => {
    cargarDatosIniciales();
  }, []);

  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (cart.length > 0) {
        e.preventDefault();
        e.returnValue = 'Tienes un pedido en curso. ¿Seguro que quieres salir?';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [cart.length]);

  const cargarDatosIniciales = async () => {
    try {
      await Promise.all([
        cargarMenus(),
        cargarCategorias(),
        cargarMetodosPago(),
        cargarEstadosPedido(),
        fetchTables()
      ]);
    } catch (error) {
      console.error('Error al cargar datos:', error);
    }
  };

  const cargarMenus = async () => {
    try {
      const res = await getMenus();
      const activos = res.filter((m) => m.estado === 0);
      setMenus(activos);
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
    }
  };

  const fetchTables = async () => {
    try {
      const res = await fetch(`${API_URL}/orders/tables/status`);
      const data = await res.json();

      // Agrupar mesas por número para evitar duplicados
      const mesaMap = new Map();

      data.forEach(t => {
        const mesaNum = t.numero;
        if (!mesaMap.has(mesaNum)) {
          mesaMap.set(mesaNum, {
            id: t.id,
            numero: t.numero,
            capacidad: t.capacidad,
            status: t.estado_mesa === 'ocupada' ? 'ocupada' : 'disponible',
            pedidoId: t.order_id ?? null,
            customerName: 'Consumidor Final'
          });
        } else {
          // Si ya existe y está ocupada, mantenerla como ocupada
          const existing = mesaMap.get(mesaNum);
          if (t.estado_mesa === 'ocupada') {
            existing.status = 'ocupada';
            existing.pedidoId = t.order_id ?? existing.pedidoId;
            existing.customerName = t.cliente ?? existing.customerName;
          }
        }
      });

      // Convertir Map a array y ordenar por número de mesa
      const tablesVisual = Array.from(mesaMap.values()).sort((a, b) => a.numero - b.numero);

      setTables(tablesVisual);
    } catch (error) {
      console.error('Error al cargar estados de mesa:', error);
    }
  };

  const cargarMetodosPago = async () => {
    try {
      const res = await fetch(`${API_URL}/pay_methods`);
      const data = await res.json();
      setMetodosPago(data);
      if (data.length > 0) setMetodoPagoId(data.find(m => m.descripcion === 'efectivo')?.pago_id.toString());
    } catch (error) {
      console.error('Error al cargar métodos de pago:', error);
    }
  };

  const cargarEstadosPedido = async () => {
    try {
      const res = await fetch(`${API_URL}/status`);
      const data = await res.json();
      setEstadosPedido(data);
      if (data.length > 0) setEstadoId(data.find(e => e.descripcion === 'pendiente')?.eid.toString());
    } catch (error) {
      console.error('Error al cargar estados de pedido:', error);
    }
  };

  // Buscar cliente por documento
  const buscarClientePorDocumento = async (documento) => {
    try {
      setSearchingCustomer(true);
      const res = await fetch(`${API_URL}/clients/search/${documento}`, {
        method: 'GET',
        credentials: 'include'
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer(data);
        return data;
      } else {
        // Si no encuentra el cliente, mostrar modal para crear nuevo
        setNewCustomerData(prev => ({
          ...prev,
          documento: documento
        }));
        setShowNewCustomerModal(true);
        setSelectedCustomer(null);
        return null;
      }
    } catch (error) {
      console.error('Error al buscar cliente:', error);
      // Mostrar modal para crear nuevo cliente
      setNewCustomerData(prev => ({
        ...prev,
        documento: documento
      }));
      setShowNewCustomerModal(true);
      setSelectedCustomer(null);
      return null;
    } finally {
      setSearchingCustomer(false);
    }
  };

  // Crear nuevo cliente
  const handleCreateNewCustomer = async () => {
    try {
      const res = await fetch(`${API_URL}/clients/add_client`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCustomerData),
        credentials: 'include'
      });

      if (res.ok) {
        const data = await res.json();
        setSelectedCustomer(data);
        setShowNewCustomerModal(false);
        alert('Cliente creado exitosamente');

        // Resetear formulario
        setNewCustomerData({
          nombre: '',
          apellido: '',
          documento: searchDocument,
          telefono: '',
          direccion: '',
          ruc: ''
        });

        return data;
      } else {
        throw new Error('Error al crear cliente');
      }
    } catch (error) {
      console.error('Error al crear cliente:', error);
      alert('Error al crear el cliente');
      return null;
    }
  };

  // Control de formulario para nuevo cliente
  const handleNewCustomerInputChange = (e) => {
    const { name, value } = e.target;
    setNewCustomerData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Resto de funciones existentes 
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const categoriesWithCount = [
    { id: 'todo', name: 'Todo', count: menus.length },
    ...categorias.map(cat => ({
      id: cat.cat_id,
      name: cat.nombre,
      count: menus.filter(m => m.cat_id === cat.cat_id).length
    }))
  ];

  const filteredItems = menus.filter(item => {
    const matchesCategory = activeCategory === 'todo' || item.cat_id === activeCategory;
    const matchesName = !filtroNombre || item.nombre.toLowerCase().includes(filtroNombre.toLowerCase());
    return matchesCategory && matchesName;
  });

  const addToCart = (producto) => {
    const existingItem = cart.find(item => item.peid === producto.peid);
    if (existingItem) {
      setCart(cart.map(item =>
        item.peid === producto.peid
          ? { ...item, cantidad: item.cantidad + 1 }
          : item
      ));
    } else {
      setCart([...cart, {
        ...producto,
        cantidad: 1,
        precio_unitario: producto.precio_unitario,
      }]);
    }
  };

  const calculateTotal = () => {
    return cart.reduce((total, item) => total + (item.precio_unitario * item.cantidad), 0);
  };

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const validTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!validTypes.includes(file.type)) {
      alert('Formato de imagen inválido. Use JPEG, PNG o WebP');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({
        ...prev,
        imagen_archivo: file,
        imagen_preview: reader.result
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setFormData(prev => ({
      ...prev,
      imagen_archivo: null,
      imagen_preview: ''
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUploadImage = async (file) => {
    const data = new FormData();
    data.append("imagen", file);

    try {
      const res = await fetch(`${API_URL}/menus/upload`, {
        method: "POST",
        body: data
      });

      const result = await res.json();
      return result;
    } catch (err) {
      console.error("Error al subir imagen:", err);
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    let imagen_url = formData.imagen_preview;

    try {
      if (formData.imagen_archivo) {
        const result = await handleUploadImage(formData.imagen_archivo);
        imagen_url = result.url;
      }

      const productToAdd = {
        nombre: formData.nombre,
        descripcion: formData.descripcion,
        precio_unitario: parseFloat(formData.precio_unitario),
        cat_id: parseInt(formData.cat_id),
        imagen_url,
        porciones: parseInt(formData.porciones),
        tiempo_preparacion: formData.tiempo_preparacion,
        tipo: formData.tipo
      };

      if (isEditing && selectedProduct) {
        const res = await fetch(`${API_URL}/menus/update_menu/${selectedProduct}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productToAdd),
          credentials: 'include',
        });
        const data = await res.json();
        if (res.ok) {
          alert('Menú actualizado exitosamente!');
        } else {
          alert(data.error || 'Error al actualizar menú');
        }
      } else {
        const res = await fetch(`${API_URL}/menus/add_menu`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(productToAdd),
          credentials: 'include',
        });
        const data = await res.json();
        if (res.ok) {
          alert('Menú agregado exitosamente!');
        } else {
          alert(data.error || data.details)
        }
      }

      cargarMenus();
      setFormData({
        nombre: '',
        descripcion: '',
        cat_id: '',
        precio_unitario: '',
        imagen_archivo: null,
        imagen_preview: '',
        porciones: '',
        tiempo_preparacion: '',
        tipo: ''
      });
      setSelectedProduct(null);
      setIsEditing(false);
      setShowAddModal(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (error) {
      console.error('Error al guardar menú:', error);
      alert('Error al guardar el menú');
    }
  };

  const handleEdit = (m) => {
    setFormData({
      nombre: m.nombre,
      descripcion: m.descripcion,
      cat_id: m.cat_id,
      precio_unitario: m.precio_unitario,
      imagen_archivo: null,
      imagen_preview: m.imagen_url || '',
      porciones: m.porciones,
      tiempo_preparacion: m.tiempo_preparacion,
      tipo: m.tipo
    });
    setIsEditing(true);
    setSelectedProduct(m.peid);
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("¿Seguro que deseas eliminar este menú?")) return;

    try {
      const res = await fetch(`${API_URL}/menus/${id}/anull`, {
        method: "PATCH",
        credentials: 'include'
      });

      const data = await res.json();

      if (res.ok) {
        alert(data.msg || "Menú eliminado correctamente");
        cargarMenus();
      } else {
        alert(data.msg || data.error);
      }
    } catch (error) {
      console.error(error);
      alert("Error de conexión al eliminar menú");
    }
  };

  const handleStartpedido = () => {
    if (cart.length === 0) {
      alert('El carrito está vacío. Agregue productos primero.');
      return;
    }

    if (!selectedTable) {
      alert('Por favor, seleccione una mesa');
      return;
    }

    // Mostrar modal para preguntar si necesita factura
    setShowCustomerModal(true);
  };

  const handlePayment = async ({ metodoPagoId, customerPaid }) => {
    try {
      setIsSubmitting(true);

      const totalActual = Number(calculateTotal());
      if (totalActual <= 0) {
        alert('El total del pedido es inválido');
        return;
      }

      const metodoPago = metodosPago.find(m => m.pago_id === Number(metodoPagoId));
      if (!metodoPago) {
        alert('Seleccione un método de pago válido');
        return;
      }

      const metodoDesc = metodoPago.descripcion.toLowerCase();
      const esEfectivo = metodoDesc === 'efectivo';
      const esPendiente = metodoDesc === 'pendiente';

      if (esEfectivo) {
        const pagadoCliente = Number(customerPaid) || 0;
        if (pagadoCliente < totalActual) {
          alert('El monto pagado no puede ser menor al total');
          return;
        }
      }

      setPaymentMethod(metodoDesc);

      const mesaSeleccionada = tables.find(m => m.numero === selectedTable?.numero);

      if (!mesaSeleccionada) {
        alert('La mesa seleccionada no existe');
        return;
      }

      const productos = cart
        .filter(item => Number(item.cantidad) > 0)
        .map(item => ({
          peid: Number(item.peid),
          tipo: item.tipo,
          cantidad: Number(item.cantidad),
          precio_unitario: Number(item.precio_unitario)
        }));

      if (!productos.length) {
        alert('No hay productos en el pedido');
        return;
      }

      const pagado = !esPendiente;

      // CREAR NUEVO PEDIDO
      const pedidoResponse = await fetch(`${API_URL}/orders/add_order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mid: mesaSeleccionada.id,
          pago_id: metodoPago.pago_id,
          cliente_id: requiresInvoice ? Number(selectedCustomer?.cid) : null,
          eid: 1, // usuario interno
          total: totalActual,
          pagado,
          productos
        }),
        credentials: 'include'
      });

      const responseData = await pedidoResponse.json();

      if (!pedidoResponse.ok) {
        // Esto viene del backend (ej: stock insuficiente)
        alert(responseData.error);
        return;
      }

      const pedidoId = responseData.pedido?.pedido_id || responseData.pedido_id;
      // Actualizar estado de mesa
      await fetch(`${API_URL}/tables/${mesaSeleccionada.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ estado: 'ocupada', pedido_id: pedidoId }),
        credentials: 'include'
      });

      setTables(prev =>
        prev.map(t =>
          t.id === mesaSeleccionada.id ? { ...t, status: 'ocupada', pedidoId } : t
        )
      );

      if (pagado) {
        setPedidoTotal(totalActual);
        setPedido(pedidoId);
        setShowPaymentSuccess(true);
      } else {
        alert('Pedido guardado como pendiente');
        setShowPaymentModal(false);
      }

    } catch (err) {
      console.error('Error en el pago:', err);
      alert(err.message || 'Ocurrió un error inesperado al procesar el pago');
    } finally {
      setIsSubmitting(false);
    }
  };

  const TableStatusBadge = ({ status }) => {
    const statusConfig = {
      'disponible': { color: 'bg-green-100 text-green-800', icon: <CheckCircle className="w-3 h-3" />, text: 'Disponible' },
      'ocupada': { color: 'bg-red-100 text-red-800', icon: <AlertCircle className="w-3 h-3" />, text: 'Ocupada' },
      'reservada': { color: 'bg-yellow-100 text-yellow-800', icon: <Clock className="w-3 h-3" />, text: 'Reservada' },
    };

    const config = statusConfig[status] || statusConfig.disponible;

    return (
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.icon}
        {config.text}
      </span>
    );
  };

  // Función para crear datos del pedido actual 
  const getCurrentpedidoData = () => {
    return {
      pedido_id: pedido,
      pago_id: metodoPagoId?.pago_id,
      total: calculateTotal(),
      pagado: false,
      cliente_id: selectedCustomer?.cid || null
    };
  };

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
        <div className="max-w-7xl mx-auto p-4">
          {/* Header Principal */}
          <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                  Sistema POS - Restaurante
                </h1>
                <p className="text-slate-600 text-sm">Gestión de menú, pedidos y mesas</p>
              </div>

              {/* Navigation Tabs */}
              <div className="flex flex-wrap gap-2 bg-amber-50 rounded-xl p-2">
                {/* Filtro por nombre */}
                <div className="flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-700">Filtrar por nombre:</span>
                  <input
                    type="text"
                    value={filtroNombre}
                    onChange={(e) => setFiltroNombre(e.target.value)}
                    className="px-3 py-2 bpedido bpedido-amber-200 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bpedido-amber-500 transition duration-200 text-sm"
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
                  onClick={() => setActiveTab('menu')}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${activeTab === 'menu' ? 'bg-amber-500 text-white' : 'text-slate-600 hover:bg-amber-100'}`}
                >
                  <UtensilsCrossed className="w-4 h-4 inline mr-2" />
                  Menú
                </button>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="px-4 py-2 rounded-lg font-medium bg-emerald-500 text-white hover:bg-emerald-600 transition-all flex items-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Agregar Producto
                </button>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          {activeTab === 'menu' && (
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Menu Categories Sidebar */}
              <div className="lg:w-1/4">
                <div className="bg-white rounded-2xl shadow-lg p-5 h-fit sticky top-6 bpedido bpedido-amber-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <Package className="w-5 h-5" />
                      Categorías
                    </h2>
                    <span className="text-sm text-slate-500">
                      {menus.length} productos
                    </span>
                  </div>

                  <div className="space-y-2">
                    {categoriesWithCount.map(category => (
                      <button
                        key={category.id}
                        onClick={() => setActiveCategory(category.id)}
                        className={`w-full text-left px-4 py-3 rounded-xl flex justify-between items-center transition-all duration-300 ${activeCategory === category.id
                          ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-lg shadow-amber-500/25'
                          : 'text-slate-700 hover:bg-amber-50 hover:shadow-md bpedido bpedido-amber-100'
                          }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${activeCategory === category.id ? 'bg-white' : 'bg-amber-500'
                            }`} />
                          <span className="font-medium">{category.name}</span>
                        </div>
                        <span className={`text-xs px-2 py-1 rounded-full ${activeCategory === category.id
                          ? 'bg-white/20 text-white'
                          : 'bg-amber-100 text-amber-700'
                          }`}>
                          {category.count}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Selección de Mesa */}
                  <div className="mt-8">
                    <h3 className="font-bold text-slate-800 mb-4">Seleccionar Mesa</h3>
                    <div className="grid grid-cols-3 gap-3">
                      {tables.slice(0, 7).map(table => (
                        <button
                          key={table.id}
                          onClick={() => {
                            setSelectedTable(table);

                            // Si la mesa está ocupada, mostrar advertencia
                            if (table.status === 'ocupada') {
                              const confirmar = window.confirm(
                                `La mesa ${table.numero} está ocupada. ¿Desea agregar productos al pedido existente?`
                              );
                              if (!confirmar) {
                                setSelectedTable(null);
                              }
                            }
                          }}
                          className={`p-3 rounded-lg bpedido-2 transition-all ${selectedTable?.numero === table.numero
                            ? 'bpedido-amber-500 bg-amber-50'
                            : table.status === 'disponible'
                              ? 'bpedido-green-200 hover:bpedido-green-300 bg-green-50'
                              : 'bpedido-red-200 hover:bpedido-red-300 bg-red-50'
                            }`}
                        >
                          <span className="font-bold text-lg">{table.numero}</span>
                          <TableStatusBadge status={table.status} />
                        </button>
                      ))}
                    </div>

                    {selectedTable && tables.find(t => t.numero === selectedTable.numero && t.status === 'ocupada') && (
                      <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                        <div className="flex items-center gap-2">
                          <AlertCircle className="w-4 h-4 text-amber-600" />
                          <span className="text-sm text-amber-700">
                            Mesa {selectedTable.numero} está ocupada. Los productos se agregarán al pedido existente.
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Menu Items */}
              <div className="lg:w-2/4">
                <div className="bg-white rounded-2xl shadow-lg p-5 h-fit sticky top-6 bpedido bpedido-amber-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800">
                      {categoriesWithCount.find(cat => cat.id === activeCategory)?.name || 'Todos los Productos'}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Tag className="w-4 h-4 text-slate-400" />
                      <span className="text-slate-600">{filteredItems.length} items</span>
                    </div>
                  </div>

                  {filteredItems.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                        <Package className="w-10 h-10 text-slate-400" />
                      </div>
                      <h3 className="text-lg font-medium text-slate-700 mb-2">No hay productos</h3>
                      <p className="text-slate-500">Agrega productos a esta categoría</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-4">
                      {filteredItems.map(producto => (
                        <div
                          key={producto.peid}
                          className="group bg-white bpedido bpedido-amber-200 rounded-xl p-4 hover:shadow-xl transition-all duration-300"
                        >
                          <div className="flex gap-4">
                            {/* Imagen del producto */}
                            <div className="flex-shrink-0">
                              <div className="w-24 h-24 rounded-lg overflow-hidden bg-gradient-to-br from-amber-50 to-amber-100">
                                {producto.imagen_url ? (
                                  <img
                                    src={producto.imagen_url}
                                    alt={producto.nombre}
                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="w-8 h-8 text-amber-400" />
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Contenido principal */}
                            <div className="flex-1 min-w-0">
                              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-2">
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-base sm:text-lg font-bold text-slate-800 group-hover:text-amber-600 transition-colors truncate">
                                    {producto.nombre}
                                  </h3>
                                  <div className="flex flex-wrap items-center gap-1 sm:gap-2 mt-1">
                                    <span className="inline-flex items-center px-2 py-0.5 sm:px-2.5 sm:py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800 whitespace-nowrap">
                                      {categorias.find(cat => cat.cat_id === producto.cat_id)?.nombre || 'Sin categoría'}
                                    </span>
                                    <span className="hidden sm:inline text-slate-500 text-sm">•</span>
                                    <span className="text-slate-600 text-xs sm:text-sm whitespace-nowrap">
                                      {producto.porciones} porciones
                                    </span>
                                  </div>
                                </div>

                                {/* Botones de acción */}
                                <div className="flex gap-1 self-end sm:self-start flex-shrink-0">
                                  <button
                                    onClick={() => handleDelete(producto.peid)}
                                    className="p-1.5 sm:p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                    title="Eliminar"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                  </button>
                                  <button
                                    onClick={() => handleEdit(producto)}
                                    className="p-1.5 sm:p-2 text-slate-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                                    title="Editar"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                  </button>
                                </div>
                              </div>

                              {/* Precio y botón */}
                              <div className="flex items-center justify-between flex-wrap gap-2 mt-4">
                                <div className="flex items-center gap-1 sm:gap-2">
                                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-500 flex-shrink-0" />
                                  <span className="text-lg sm:text-xl font-bold text-slate-800 whitespace-nowrap">
                                    ₲{typeof producto.precio_unitario === 'number' ? producto.precio_unitario.toFixed(2) : producto.precio_unitario}
                                  </span>
                                </div>

                                <button
                                  onClick={() => addToCart(producto)}
                                  className="h-10 px-4 bg-gradient-to-r from-amber-500 to-amber-600 text-white rounded-lg hover:from-amber-600 hover:to-amber-700 transition-all duration-300 shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm min-w-[120px] sm:min-w-[140px] flex-shrink-0"
                                >
                                  <ShoppingCart className="w-4 h-4 flex-shrink-0" />
                                  <span className="truncate">Agregar</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* pedido Summary */}
              <div className="lg:w-1/4">
                <div className="bg-white rounded-2xl shadow-lg p-5 h-fit sticky top-6 bpedido bpedido-amber-200">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                      <ShoppingCart className="w-5 h-5" />
                      Detalles del Pedido
                    </h2>
                    {cart.length > 0 && (
                      <button
                        onClick={resetOrderSummary}
                        className="text-sm text-red-500 hover:text-red-600 font-medium"
                      >
                        Reiniciar Pedido
                      </button>
                    )}
                  </div>

                  {cart.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-50 to-amber-100 flex items-center justify-center">
                        <ShoppingCart className="w-8 h-8 text-amber-400" />
                      </div>
                      <p className="text-slate-600 font-medium">Pedido no encontrado</p>
                      <p className="text-sm text-slate-500 mt-2">Selecciona menú de la lista y agrega al carrito.</p>
                    </div>
                  ) : (
                    <>
                      <div className="space-y-3 max-h-96 overflow-y-auto pr-2">
                        {cart.map((item) => (
                          <div key={item.peid} className="flex gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                            <div className="flex-shrink-0">
                              <div className="w-12 h-12 rounded-lg overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
                                {item.imagen_url ? (
                                  <img
                                    src={item.imagen_url}
                                    alt={item.nombre}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center">
                                    <ImageIcon className="w-5 h-5 text-slate-400" />
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-slate-800 truncate">{item.nombre}</p>
                              <div className="flex justify-between items-center mt-1">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => {
                                      if (item.cantidad > 1) {
                                        setCart(cart.map(cartItem =>
                                          cartItem.peid === item.peid
                                            ? { ...cartItem, cantidad: cartItem.cantidad - 1 }
                                            : cartItem
                                        ));
                                      } else {
                                        setCart(cart.filter(cartItem => cartItem.peid !== item.peid));
                                      }
                                    }}
                                    className="w-6 h-6 flex items-center justify-center bg-slate-200 text-slate-700 rounded-full hover:bg-slate-300 transition-colors"
                                  >
                                    -
                                  </button>
                                  <span className="text-sm text-slate-600 font-medium">{item.cantidad}</span>
                                  <button
                                    onClick={() => {
                                      setCart(cart.map(cartItem =>
                                        cartItem.peid === item.peid
                                          ? { ...cartItem, cantidad: cartItem.cantidad + 1 }
                                          : cartItem
                                      ));
                                    }}
                                    className="w-6 h-6 flex items-center justify-center bg-slate-200 text-slate-700 rounded-full hover:bg-slate-300 transition-colors"
                                  >
                                    +
                                  </button>
                                </div>
                                <p className="text-xs text-slate-500 mt-1">
                                  ₲{item.precio_unitario} c/u
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Información de Mesa */}
                      {selectedTable && (
                        <div className="mt-4 p-4 bg-amber-50 rounded-xl border border-amber-200">
                          <div className="flex items-center gap-2 mb-2">
                            <Home className="w-4 h-4 text-amber-600" />
                            <h4 className="font-medium text-slate-800">Mesa Seleccionada</h4>
                          </div>
                          <div className="text-sm text-slate-700">
                            <p className="font-semibold text-lg">Mesa {selectedTable.numero}</p>
                            <TableStatusBadge status={selectedTable.status} />
                          </div>
                        </div>
                      )}

                      {/* Información del Cliente */}
                      {selectedCustomer && (
                        <div className="mt-4 p-4 bg-blue-50 rounded-xl bpedido bpedido-blue-200">
                          <div className="flex items-center gap-2 mb-2">
                            <User className="w-4 h-4 text-blue-600" />
                            <h4 className="font-medium text-slate-800">Cliente Seleccionado</h4>
                          </div>
                          <div className="text-sm text-slate-700">
                            <p className="font-semibold">{selectedCustomer.nombre}</p>
                            <p className="text-slate-600">CI: {selectedCustomer.documento}</p>
                            <p className="text-slate-600">Tel: {selectedCustomer.telefono}</p>
                          </div>
                        </div>
                      )}

                      {/* Totals */}
                      <div className="mt-6 pt-6 bpedido-t bpedido-amber-100">
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-slate-700">Sub Total</span>
                            <span className="font-medium text-slate-800">₲{calculateTotal().toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between text-lg font-bold pt-3 bpedido-t bpedido-amber-100">
                            <span className="text-slate-800">Total a Pagar</span>
                            <span className="text-amber-600">₲{calculateTotal().toFixed(2)}</span>
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={handleStartpedido}
                        disabled={cart.length === 0 || !selectedTable}
                        className={`w-full mt-6 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center gap-2 ${cart.length === 0 || !selectedTable
                          ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          : 'bg-gradient-to-r from-amber-500 to-amber-600 text-white hover:from-amber-600 hover:to-amber-700 shadow-lg shadow-amber-500/25 hover:shadow-xl'
                          }`}
                      >
                        <ChevronRight className="w-5 h-5" />
                        {cart.length === 0 ? 'Agregar Productos' : 'Continuar con Pedido'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal para preguntar si necesita factura */}
      {showCustomerModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto bpedido bpedido-amber-200">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-slate-800">Configurar Pedido</h3>
                <button
                  onClick={() => {
                    setShowCustomerModal(false);
                    setRequiresInvoice(false);
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* Opción para factura */}
                <div className="bg-amber-50 rounded-xl p-4 bpedido bpedido-amber-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-slate-800 mb-1">¿Necesita factura?</h4>
                      <p className="text-sm text-slate-600">
                        Si el cliente requiere factura, debe registrar sus datos
                      </p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={requiresInvoice}
                        onChange={(e) => setRequiresInvoice(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-amber-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:bpedido-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:bpedido-gray-300 after:bpedido after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-amber-500"></div>
                    </label>
                  </div>
                </div>

                {/* Buscar cliente si necesita factura */}
                {requiresInvoice && (
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                      Nro. Documento (CI)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={searchDocument}
                        onChange={(e) => setSearchDocument(e.target.value)}
                        className="flex-1 px-4 py-3 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:bpedido-amber-500 outline-none transition"
                        placeholder="Ej: 1234567"
                      />
                      <button
                        onClick={() => buscarClientePorDocumento(searchDocument)}
                        disabled={!searchDocument.trim() || searchingCustomer}
                        className="px-4 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                      >
                        {searchingCustomer ? (
                          <>
                            <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            Buscando...
                          </>
                        ) : (
                          <>
                            <SearchIcon className="w-4 h-4" />
                            Buscar
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Mostrar cliente seleccionado */}
                {selectedCustomer && requiresInvoice && (
                  <div className="bg-emerald-50 rounded-xl p-4 bpedido bpedido-emerald-200">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center">
                        <User className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{selectedCustomer.nombre} {selectedCustomer.apellido}</h4>
                        {selectedCustomer.ruc ? <p className="text-sm text-slate-600">RUC: {selectedCustomer.ruc}</p> : <p className="text-sm text-slate-600">CI: {selectedCustomer.documento}</p>}
                      </div>
                    </div>
                  </div>
                )}

                {/* Resumen del pedido */}
                <div className="bg-slate-50 p-4 rounded-lg bpedido bpedido-slate-200">
                  <h4 className="font-medium text-slate-700 mb-3">Resumen del Pedido</h4>
                  <div className="space-y-2 mb-3">
                    {cart.map(item => (
                      <div key={item.peid} className="flex justify-between text-sm">
                        <span className="text-slate-600">
                          {item.nombre} x{item.cantidad}
                        </span>
                        <span className="font-medium">
                          ₲{(item.precio_unitario * item.cantidad).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-between font-bold pt-2 bpedido-t bpedido-slate-300">
                    <span>Total:</span>
                    <span className="text-amber-600">₲{calculateTotal().toFixed(2)}</span>
                  </div>
                </div>

                {/* Mesa seleccionada */}
                {selectedTable && (
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-slate-700">Mesa Seleccionada:</span>
                      <span className="font-bold text-lg bg-white px-3 py-1 rounded-full border border-blue-300">
                        {selectedTable.numero}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-8">
                <button
                  onClick={() => {
                    setShowCustomerModal(false);
                    setRequiresInvoice(false);
                    setSearchDocument('');
                    setSelectedCustomer(null);
                  }}
                  className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    // Si necesita factura pero no tiene cliente, mostrar error
                    if (requiresInvoice && !selectedCustomer) {
                      alert('Debe buscar y seleccionar un cliente para generar factura');
                      return;
                    }

                    // Cerrar este modal y abrir modal de pago
                    setShowCustomerModal(false);
                    setShowPaymentModal(true);
                  }}
                  disabled={requiresInvoice && !selectedCustomer}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-lg font-medium hover:from-amber-600 hover:to-amber-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Proceder al Pago
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de pago */}
      {showPaymentModal && (
        <OrderPaymentModal
          order={getCurrentpedidoData()}
          customer={selectedCustomer}
          onClose={() => setShowPaymentModal(false)}
          onSuccess={handlePayment}
        />
      )}

      {/* Payment Success Modal */}
      {showPaymentSuccess && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
            <div className="p-4">
              {/* Encabezado del modal */}
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-green-500" />
                  Ticket de Venta
                </h3>
                <button
                  onClick={() => {
                    setShowPaymentSuccess(false);
                    resetCompleteOrder();
                  }}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  ✕
                </button>
              </div>

              <div className="max-h-[70vh] overflow-y-auto p-2 ticket-content">
                <TicketTemplate
                  orderData={{
                    total: pedidoTotal,
                    items: cart.map(item => ({
                      nombre: item.nombre,
                      cantidad: item.cantidad,
                      precio_unitario: item.precio_unitario
                    }))
                  }}
                  customer={selectedCustomer}
                  table={selectedTable}
                  paymentMethod={paymentMethod}
                  paymentDetails={{
                    amountPaid: parseFloat(customerPaid) || pedidoTotal,
                    change: customerPaid ? parseFloat(customerPaid) - pedidoTotal : 0
                  }}
                  showPrintButton={true}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal para agregar producto */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto border border-amber-200">
            <div className="p-6">
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Nombre del Producto
                  </label>
                  <input
                    name='nombre'
                    type="text"
                    value={formData.nombre ?? ''}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bpedido-blue-500 outline-none transition"
                    placeholder="Ej: Butter Chicken"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Descripcion del Producto
                  </label>
                  <input
                    name='descripcion'
                    type="text"
                    value={formData.descripcion}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bpedido-blue-500 outline-none transition"
                    placeholder="Ej: Pechuga de pollo empanizada, lechuga, mayonesa y pepinillos en pan brioche."
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Categoría
                  </label>
                  <select
                    name='cat_id'
                    value={formData.cat_id}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bpedido-blue-500 outline-none transition"
                    required
                  >
                    <option value="">Seleccionar categoría</option>
                    {categorias.map(cat => (
                      <option key={cat.cat_id} value={cat.cat_id}>
                        {cat.nombre}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Tipo
                  </label>
                  <select
                    name='tipo'
                    value={formData.tipo}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bpedido-blue-500 outline-none transition"
                    required
                  > <option value="">Seleccionar tipo</option>
                    <option value="ELABORADO">ELABORADO</option>
                    <option value="SIMPLE">COMPRADO</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Precio (₲)
                  </label>
                  <input
                    name='precio_unitario'
                    type="number"
                    value={formData.precio_unitario}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 bpedido bpedido-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bpedido-blue-500 outline-none transition"
                    placeholder="0.00"
                    step="0.01"
                    required
                  />
                </div>

                {/* Sección de subida de imagen */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    Imagen del Producto
                  </label>

                  {formData.imagen_preview ? (
                    <div className="relative">
                      <div className="bpedido-2 bpedido-dashed bpedido-slate-300 rounded-lg p-4">
                        <div className="flex flex-col items-center">
                          <div className="relative mb-3">
                            <img
                              src={formData.imagen_preview}
                              alt="Preview"
                              className="w-32 h-32 object-cover rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={handleRemoveImage}
                              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">
                            {formData.imagen_archivo?.name}
                          </p>
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                          >
                            Cambiar imagen
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="bpedido-2 bpedido-dashed bpedido-slate-300 rounded-lg p-8 text-center cursor-pointer hover:bpedido-blue-400 hover:bg-blue-50 transition-colors"
                    >
                      <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                      <p className="text-slate-700 font-medium mb-1">
                        Haz clic para subir una imagen
                      </p>
                      <p className="text-sm text-slate-500">
                        PNG, JPG, WEBP hasta 5MB
                      </p>
                    </div>
                  )}

                  <input
                    type="file"
                    name="imagen"
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                    accept="image/*"
                    className="hidden"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Porciones</label>
                    <input
                      type="number"
                      name="porciones"
                      value={formData.porciones}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bpedido bpedido-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bpedido-amber-500 transition-all duration-200 bg-white text-sm"
                      placeholder="0"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Tiempo de preparación</label>
                    <input
                      type="text"
                      name="tiempo_preparacion"
                      value={formData.tiempo_preparacion ?? ""}
                      onChange={handleInputChange}
                      className="w-full px-3 py-2 bpedido bpedido-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:bpedido-amber-500 transition-all duration-200 bg-white text-sm"
                      placeholder="minutos"
                    />
                  </div>
                </div>

                <div className="flex gap-3 mt-8">
                  <button
                    onClick={() => {
                      setShowAddModal(false);
                      handleRemoveImage();
                    }}
                    className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={
                      !formData.nombre ||
                      !formData.descripcion ||
                      !formData.cat_id ||
                      !formData.precio_unitario ||
                      !formData.porciones ||
                      !formData.tipo ||
                      (!formData.imagen_archivo && !formData.imagen_preview)
                    }
                    className="flex-1 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white py-3 rounded-lg font-medium hover:from-emerald-600 hover:to-emerald-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isEditing ? 'Actualizar' : 'Guardar'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showNewCustomerModal && (
        <ClienteFormModal
          showForm={showNewCustomerModal}
          setShowForm={setShowNewCustomerModal}
          documento={searchDocument}
          isEditing={isEditing}
          formData={newCustomerData}
          handleInputChange={handleNewCustomerInputChange}
          handleSubmit={handleCreateNewCustomer}
        />
      )}
    </>
  );
};

export default MenuManagement;