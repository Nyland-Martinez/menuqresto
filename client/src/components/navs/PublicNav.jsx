import { Link, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import UserDropdown from "../UserDropdown";
import { selectLogged, userLogout, clearUser } from "../../lib/features/users/userSlice.jsx";
import { useAppSelector, useAppDispatch } from "../../lib/hooks.jsx";
import { logout } from "../../app/api/route";
import { Home, UserPlus, LogIn, LogOut, Menu, X, Utensils } from "lucide-react";

const PublicNav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const isLogged = useAppSelector(selectLogged);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  // OCULTAR NAVBAR EN LOGIN Y REGISTER
  const hideNavbarRoutes = ["/login", "/register"];
  if (hideNavbarRoutes.includes(location.pathname)) {
    return null;
  }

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

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* LOGO */}
          <Link 
            to="/home" 
            className="flex items-center gap-3 group"
          >
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl shadow-md group-hover:shadow-lg transition-shadow">
              <Utensils className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <span className="text-xl font-bold bg-gradient-to-r from-amber-600 to-amber-700 bg-clip-text text-transparent">
                Audi Restaurante
              </span>
              <span className="text-xs text-gray-500">Sabor & Tradición</span>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <div className="hidden md:flex items-center gap-2">
            {/* Inicio */}
            <Link
              to="/home"
              className={`
                flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                ${location.pathname === "/home"
                  ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md"
                  : "text-gray-700 hover:bg-amber-50 hover:text-amber-700 hover:shadow-sm"
                }
              `}
            >
              <Home className="w-4 h-4" />
              <span className="font-medium">Inicio</span>
            </Link>

            {/* Registrarse - Solo si NO está logueado */}
            {!isLogged && (
              <Link
                to="/register"
                className={`
                  flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-300
                  ${location.pathname === "/register"
                    ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md"
                    : "text-gray-700 hover:bg-emerald-50 hover:text-emerald-700 hover:shadow-sm"
                  }
                `}
              >
                <UserPlus className="w-4 h-4" />
                <span className="font-medium">Registrarse</span>
              </Link>
            )}

            {/* Separador */}
            <div className="h-8 w-px bg-gray-200 mx-2"></div>

            {/* Menú de usuario */}
            {isLogged ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={handleLogoutClick}
                  className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-xl hover:from-red-600 hover:to-red-700 hover:shadow-md transition-all duration-300 shadow-sm"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="font-medium">Cerrar sesión</span>
                </button>
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-amber-500 to-amber-600 rounded-full blur opacity-20"></div>
                  <UserDropdown variant="header" />
                </div>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 hover:shadow-md transition-all duration-300 shadow-sm"
              >
                <LogIn className="w-4 h-4" />
                <span className="font-medium">Iniciar sesión</span>
              </Link>
            )}
          </div>

          {/* MOBILE MENU BUTTON */}
          <button
            onClick={() => setIsMenuOpen((p) => !p)}
            className="md:hidden flex items-center justify-center w-10 h-10 bg-gradient-to-br from-amber-50 to-white border border-amber-100 rounded-xl shadow-sm hover:shadow-md transition-all duration-300"
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
          >
            {isMenuOpen ? (
              <X className="w-5 h-5 text-amber-600" />
            ) : (
              <Menu className="w-5 h-5 text-amber-600" />
            )}
          </button>
        </div>

        {/* MOBILE MENU DROPDOWN */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-white/95 backdrop-blur-md border-b border-gray-100 shadow-xl animate-fadeIn">
            <div className="px-4 py-6 space-y-3">
              {/* Inicio */}
              <Link
                to="/home"
                onClick={() => setIsMenuOpen(false)}
                className={`
                  flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                  ${location.pathname === "/home"
                    ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-md"
                    : "text-gray-700 hover:bg-amber-50"
                  }
                `}
              >
                <Home className="w-5 h-5" />
                <span className="font-medium">Inicio</span>
              </Link>

              {/* Registrarse - Solo si NO está logueado */}
              {!isLogged && (
                <Link
                  to="/register"
                  onClick={() => setIsMenuOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300
                    ${location.pathname === "/register"
                      ? "bg-gradient-to-r from-emerald-500 to-emerald-600 text-white shadow-md"
                      : "text-gray-700 hover:bg-emerald-50"
                    }
                  `}
                >
                  <UserPlus className="w-5 h-5" />
                  <span className="font-medium">Registrarse</span>
                </Link>
              )}

              {/* Separador */}
              <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent my-2"></div>

              {/* Menú de usuario móvil */}
              {isLogged ? (
                <>
                  <div className="px-4 py-2">
                    <UserDropdown variant="header" />
                  </div>
                  <button
                    onClick={() => {
                      handleLogoutClick();
                      setIsMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-red-50 to-white border border-red-100 text-red-600 rounded-xl hover:bg-red-50 hover:shadow-sm transition-all duration-300"
                  >
                    <LogOut className="w-5 h-5" />
                    <span className="font-medium">Cerrar sesión</span>
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 hover:shadow-md transition-all duration-300 shadow-sm"
                >
                  <LogIn className="w-5 h-5" />
                  <span className="font-medium">Iniciar sesión</span>
                </Link>
              )}
            </div>
            
            {/* Footer del menú móvil */}
            <div className="px-4 py-3 border-t border-gray-100">
              <p className="text-xs text-gray-500 text-center">
                Audi Restaurante © {new Date().getFullYear()}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* CSS para animación */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }
      `}</style>
    </nav>
  );
};

export default PublicNav;