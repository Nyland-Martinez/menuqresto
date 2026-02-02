import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Utensils,
  Boxes,
  Building2,
  ChefHat,
  ChefHatIcon,
  User2,
  Table,
  ShoppingCart,
  LogOut,
  Menu,
  X,
  HomeIcon,
  User,
  Building,
  BarChart3,
  Shield,
  ShieldCheck,
  AlertCircle,
  ChefHat as ChefIcon
} from "lucide-react";
import UserDropdown from '../UserDropdown';
import { useAppSelector, useAppDispatch } from '../../lib/hooks.jsx';
import { selectLogged, userLogout, clearUser } from '../../lib/features/users/userSlice.jsx';
import { logout } from '../../app/api/route';

const SidebarNav = ({ onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();
  const isLogged = useAppSelector(selectLogged);
  const roleRaw = useAppSelector(state => state.user?.role ?? null);
  const role = roleRaw !== null ? Number(roleRaw) : null;

  const [collapsed, setCollapsed] = useState(false);
  const [showRoleWarning, setShowRoleWarning] = useState(false);

  // Definir rutas por rol
  const routesByRole = {
    1: [ // Administrador - todas las rutas
      { path: "/home", label: "Inicio", icon: HomeIcon, description: "Página principal", color: "from-amber-500 to-orange-500" },
      { path: "/dashboard", label: "Dashboard", icon: LayoutDashboard, description: "Estadísticas generales", color: "from-blue-500 to-blue-600" },
      { path: "/menu", label: "Menú", icon: Utensils, description: "Gestión de menú", color: "from-emerald-500 to-emerald-600" },
      { path: "/orders", label: "Pedidos", icon: ChefHatIcon, description: "Gestión de pedidos", color: "from-purple-500 to-purple-600" },
      { path: "/inventory", label: "Inventario", icon: Boxes, description: "Control de inventario", color: "from-amber-500 to-amber-600" },
      { path: "/suppliers", label: "Proveedores", icon: Building2, description: "Gestión de proveedores", color: "from-slate-500 to-slate-600" },
      { path: "/clients", label: "Clientes", icon: User2, description: "Gestión de clientes", color: "from-cyan-500 to-cyan-600" },
      { path: "/recipes", label: "Recetas", icon: ChefHat, description: "Gestión de recetas", color: "from-red-500 to-red-600" },
      { path: "/tables", label: "Mesas", icon: Table, description: "Gestión de mesas", color: "from-green-500 to-green-600" },
      { path: "/purchases", label: "Compras", icon: ShoppingCart, description: "Gestión de compras", color: "from-orange-500 to-orange-600" },
      { path: "/users", label: "Usuarios", icon: User, description: "Gestión de usuarios", color: "from-indigo-500 to-indigo-600" },
      { path: "/auth", label: "Auditoría", icon: Building, description: "Registros de auditoría", color: "from-violet-500 to-violet-600" },
      { path: "/reports", label: "Reportes", icon: BarChart3, description: "Reportes del sistema", color: "from-teal-500 to-teal-600" },
    ],
    2: [ // Usuario limitado - rutas específicas
      { path: "/home", label: "Inicio", icon: HomeIcon, description: "Página principal", color: "from-blue-500 to-blue-600" },
      { path: "/menu", label: "Menú", icon: Utensils, description: "Gestión de menú", color: "from-emerald-500 to-emerald-600" },
      { path: "/orders", label: "Pedidos", icon: ChefHatIcon, description: "Gestión de pedidos", color: "from-purple-500 to-purple-600" },
      { path: "/tables", label: "Mesas", icon: Table, description: "Gestión de mesas", color: "from-green-500 to-green-600" },
      { path: "/clients", label: "Clientes", icon: User2, description: "Gestión de clientes", color: "from-cyan-500 to-cyan-600" },
      { path: "/reports", label: "Reportes", icon: BarChart3, description: "Reportes del sistema", color: "from-teal-500 to-teal-600" },
    ],
    4: [ // Cocinero - solo pedidos y recetas
      { path: "/orders", label: "Pedidos", icon: ChefHatIcon, description: "Ver y gestionar pedidos", color: "from-purple-500 to-purple-600" },
      { path: "/recipes", label: "Recetas", icon: ChefHat, description: "Consultar recetas", color: "from-red-500 to-red-600" },
    ]
  };

  const toggleSidebar = () => {
    const newCollapsedState = !collapsed;
    setCollapsed(newCollapsedState);
    if (onToggle) {
      onToggle(newCollapsedState);
    }
  };

  // Obtener rutas según el rol
  const getNavItems = () => {
    if (role === 1) return routesByRole[1];
    if (role === 2) return routesByRole[2];
    if (role === 4) return routesByRole[4];
    return [];
  };

  const navItems = getNavItems();

  // Redirigir al cocinero a pedidos si intenta acceder a otra ruta
  useEffect(() => {
    if (role === 4 && location.pathname !== "/orders" && location.pathname !== "/recipes") {
      navigate("/orders");
    }
  }, [location.pathname, role, navigate]);

  const handleRedirect = (path) => {
    navigate(path);
  };

  const handleLogoutClick = async () => {
    try {
      await logout();
      dispatch(userLogout());
      dispatch(clearUser());
      navigate("/login");
    } catch (err) {
      console.error(err);
    }
  };

  const isActive = (path) => location.pathname === path;

  // Determinar si mostrar el sidebar
  const showSidebar = isLogged && (role === 1 || role === 2 || role === 4);

  // No mostrar sidebar si está en la página home del rol 2 (para usar pantalla completa)
  if (!showSidebar || (role === 2 && location.pathname === "/home-limited")) {
    return null;
  }

  // Obtener título según el rol
  const getRoleTitle = () => {
    switch(role) {
      case 1: return 'Administrador';
      case 2: return 'Cajero';
      case 3: return 'Cocinero';
      default: return 'Cliente';
    }
  };

  // Obtener color según el rol
  const getRoleColor = () => {
    switch(role) {
      case 1: return 'bg-gradient-to-br from-amber-500 to-orange-500';
      case 2: return 'bg-gradient-to-br from-blue-500 to-blue-600';
      case 4: return 'bg-gradient-to-br from-purple-500 to-purple-600';
      default: return 'bg-gradient-to-br from-gray-500 to-gray-600';
    }
  };

  // Obtener icono según el rol
  const getRoleIcon = () => {
    switch(role) {
      case 1: return <Shield className="w-4 h-4 text-white" />;
      case 2: return <User className="w-4 h-4 text-white" />;
      case 4: return <ChefIcon className="w-4 h-4 text-white" />;
      default: return <User className="w-4 h-4 text-white" />;
    }
  };

  return (
    <>
      {/* Sidebar */}
      <div className={`flex flex-col bg-gradient-to-b from-white to-amber-50 border-r border-amber-200 h-screen transition-all duration-300 shadow-lg fixed left-0 top-0 z-40 ${collapsed ? "w-16" : "w-64"}`}>
        
        {/* Header */}
        <div className={`flex items-center ${collapsed ? 'justify-center flex-col space-y-2 p-3' : 'justify-between p-4'} border-b border-amber-200`}>
          {!collapsed ? (
            <>
              <div className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-md ${getRoleColor()}`}>
                  {getRoleIcon()}
                </div>
                <div className="flex flex-col">
                  <h1 className="font-medium text-slate-800 text-sm tracking-tight">
                    {getRoleTitle()}
                  </h1>
                  <div className="flex items-center gap-1">
                    <span className="text-slate-600 text-xs">Rol {role}</span>
                    {role === 2 && (
                      <span className="text-xs text-blue-600 bg-blue-50 px-1 rounded">Limitado</span>
                    )}
                    {role === 4 && (
                      <span className="text-xs text-purple-600 bg-purple-50 px-1 rounded">Cocina</span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={toggleSidebar}
                className="w-8 h-8 bg-amber-100 hover:bg-amber-200 rounded-lg flex items-center justify-center transition-all duration-200 hover:shadow border border-amber-200"
              >
                <X className="w-4 h-4 text-amber-700" />
              </button>
            </>
          ) : (
            <>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shadow-md ${getRoleColor()}`}>
                {getRoleIcon()}
              </div>
              <button
                onClick={toggleSidebar}
                className="w-8 h-8 bg-amber-100 hover:bg-amber-200 rounded-lg flex items-center justify-center transition-all duration-200 hover:shadow border border-amber-200 mt-1"
              >
                <Menu className="w-4 h-4 text-amber-700" />
              </button>
            </>
          )}
        </div>

        {/* Indicador de permisos para roles no admin */}
        {(role === 2 || role === 4) && !collapsed && (
          <div className={`px-3 py-2 ${role === 2 ? 'bg-blue-50 border-blue-100 text-blue-700' : 'bg-purple-50 border-purple-100 text-purple-700'} border-b`}>
            <div className="flex items-center gap-2 text-xs">
              <ShieldCheck className="w-3 h-3" />
              <span>Acceso {role === 4 ? 'limitado a cocina' : 'limitado'} - Rol {role}</span>
            </div>
          </div>
        )}

        {/* Mensaje especial para cocineros */}
        {role === 4 && !collapsed && (
          <div className="px-3 py-2 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100">
            <div className="flex items-center gap-2 text-xs text-purple-700">
              <ChefIcon className="w-3 h-3" />
              <span className="font-medium">Modo Cocina: Solo gestión de pedidos</span>
            </div>
          </div>
        )}

        {/* Navegación */}
        <div className="flex-1 mt-2 px-2 space-y-1 overflow-y-auto">
          {navItems.map(({ path, label, icon: Icon, description, color }) => {
            const active = isActive(path);
            return (
              <button
                key={path}
                onClick={() => handleRedirect(path)}
                className={`
                  group flex items-center w-full rounded-xl transition-all duration-200 relative overflow-hidden
                  ${collapsed ? 'justify-center p-2' : 'px-3 py-2.5'}
                  ${active
                    ? `bg-gradient-to-r ${color} text-white shadow-md`
                    : "text-slate-700 hover:bg-amber-100 hover:text-amber-700 border border-transparent hover:border-amber-200"
                  }
                `}
              >
                {/* Efecto de fondo para activo */}
                {active && (
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
                )}

                <Icon className={`transition-transform duration-200 ${active ? 'text-white scale-105' : 'text-slate-600 group-hover:scale-105'} ${collapsed ? 'w-5 h-5' : 'w-4 h-4'}`} />

                {!collapsed && (
                  <div className="flex flex-col items-start ml-2">
                    <span className={`font-medium text-sm ${active ? 'text-white' : 'group-hover:text-amber-700'}`}>
                      {label}
                    </span>
                    {description && (
                      <span className={`text-[10px] ${active ? 'text-white/80' : 'text-slate-500'}`}>
                        {description}
                      </span>
                    )}
                  </div>
                )}

                {/* Tooltip para estado colapsado */}
                {collapsed && (
                  <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
                    <div className="font-medium">{label}</div>
                    {description && (
                      <div className="text-slate-300 mt-0.5">{description}</div>
                    )}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Información de usuario - solo mostrar si no es cocinero colapsado */}
        {!collapsed && (
          <div className="mt-3 p-2 bg-white rounded-lg border border-amber-200 shadow-sm mx-2">
            <div className="flex items-center justify-center">
              <UserDropdown variant="sidebar" />
            </div>
          </div>
        )}

        {/* Información simplificada para cocineros */}
        {!collapsed && role === 4 && (
          <div className="mt-3 p-2 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200 shadow-sm mx-2">
            <div className="flex items-center gap-2">
              <ChefIcon className="w-4 h-4 text-purple-600" />
              <div className="text-xs">
                <div className="font-medium text-purple-700">Modo Cocina</div>
                <div className="text-purple-600">Gestiona pedidos activos</div>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 border-t border-amber-200">
          <button
            onClick={handleLogoutClick}
            className={`
              group flex items-center w-full rounded-xl transition-all duration-200
              text-slate-700 hover:bg-red-50 hover:text-red-600 border border-transparent hover:border-red-200
              ${collapsed ? 'justify-center p-2' : 'px-3 py-2.5'}
            `}
          >
            <LogOut className={`transition-transform duration-200 group-hover:scale-105 ${collapsed ? 'w-5 h-5' : 'w-4 h-4 mr-2'}`} />
            {!collapsed && (
              <span className="font-medium text-sm group-hover:text-red-600">Cerrar sesión</span>
            )}

            {/* Tooltip para estado colapsado */}
            {collapsed && (
              <div className="absolute left-full ml-2 px-2 py-1 bg-slate-800 text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap z-50 shadow-md">
                Cerrar sesión
              </div>
            )}
          </button>
        </div>
      </div>

      {/* Warning Toast para permisos */}
      {showRoleWarning && (
        <div className="fixed top-4 right-4 z-50 animate-slideIn">
          <div className="bg-yellow-500 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            <div>
              <p className="font-medium">Acceso restringido</p>
              <p className="text-sm opacity-90">Tu rol no tiene permisos para esta función</p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes slideIn {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }
      `}</style>
    </>
  );
};

export default SidebarNav;