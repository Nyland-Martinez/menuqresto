'use client'
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { useState, createContext } from "react";
import LoginPage from './app/login-register/login/page';
import RegisterPage from './app/login-register/register/page';
import HomePage from './app/pages/home/page';
import DashboardPage from './app/pages/admin/dashboad/page';
import InventoryPage from './app/pages/admin/inventory/page';
import MenuManagementPage from "./app/pages/admin/menu/page";
import RecipePage from './app/pages/admin/recipe/page';
import SupplierPage from './app/pages/admin/supplier/page';
import TableManagementPage from './app/pages/admin/table/page';
import PurchasePage from './app/pages/admin/purchase/page';
import PNotFound from './app/pages/404Page';
import SidebarNav from './components/navs/SidebarNav';
import RoleProtectedRoute from './utils/RoleProtectedRoute';
import ResetPassword from './components/forms/Reset';
import VerifyEmail from './components/forms/OTPInput';
import PublicNav from "./components/navs/PublicNav.jsx";
import { useAppSelector } from './lib/hooks.jsx';
import { selectLogged, selectUser } from './lib/features/users/userSlice.jsx';
import ClientPage from "./app/pages/admin/client/page.jsx";
import CheckoutSuccess from "./app/pages/checkout/CheckoutSuccess.jsx";
import CheckoutCancel from "./app/pages/checkout/CheckoutCancel.jsx";
import CheckoutError from "./app/pages/checkout/CheckoutError.jsx";
import Orders from "./app/pages/cocina/page.jsx";
import UserPage from "./app/pages/admin/user/page.jsx";
import Auditoria from "./app/pages/admin/auth/Auditoria.jsx";
import ReportPage from "./app/pages/admin/report/page.jsx";

export const RecoveryContext = createContext();

const App = () => {
  const [email, setEmail] = useState("");
  const [otp, setOTP] = useState(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const isLogged = useAppSelector(selectLogged);
  const user = useAppSelector(selectUser);

  const isAdmin = user?.role === 1; // Solo admin tiene sidebar
  const isClient = user?.role === 3; // Cliente
  const isCajero = user?.role === 2; // Cajero
  const isCocinero = user?.role === 4; // Cocina
  const isGuest = !isLogged; // Invitado

  const showSidebar = isLogged && (isAdmin || isCajero || isCocinero);  
   // Invitados y clientes ven PublicNav
   const showPublicNav = !showSidebar;

  // Función para manejar el estado del sidebar
  const handleSidebarToggle = (collapsed) => {
    setSidebarCollapsed(collapsed);
  };

  return (
    <RecoveryContext.Provider value={{ email, setEmail, otp, setOTP }}>
      <Router>
        <div className="flex min-h-screen">
          {/* Sidebar solo para admin */}
          {showSidebar && <SidebarNav onToggle={handleSidebarToggle} />}

          {/* Contenido principal */}
          <div className={`flex-1 transition-all duration-300 ${
            showSidebar 
              ? (sidebarCollapsed ? "ml-16" : "ml-64")
              : "w-full"
          }`}>
            {/* Navbar público para invitados y clientes */}
            {showPublicNav && <PublicNav />}
            <Routes>
              <Route path="/" element={<Navigate to="/home" replace />} />

              {/* Rutas públicas */}
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/home" element={<HomePage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/checkout/success" element={<CheckoutSuccess />} />
              <Route path="/checkout/cancel" element={<CheckoutCancel />} />
              <Route path="/checkout/error" element={<CheckoutError />} />

              {/* Recuperación de cuenta */}
              <Route path="/otp" element={<VerifyEmail />} />
              <Route path="/reset" element={<ResetPassword />} />

              {/* Rutas protegidas del admin */}
              <Route
                path="/dashboard"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2]}>
                    <DashboardPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/menu"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2]}>
                    <MenuManagementPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/inventory"
                element={
                  <RoleProtectedRoute allowedRoles={[1]}>
                    <InventoryPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/suppliers"
                element={
                  <RoleProtectedRoute allowedRoles={[1]}>
                    <SupplierPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/clients"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2]}>
                    <ClientPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/recipes"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 4]}>
                    <RecipePage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/tables"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2]}>
                    <TableManagementPage />
                  </RoleProtectedRoute>
                }
              />
              <Route
                path="/purchases"
                element={
                  <RoleProtectedRoute allowedRoles={[1]}>
                    <PurchasePage />
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/orders"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2, 4]}>
                    <Orders />
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/users"
                element={
                  <RoleProtectedRoute allowedRoles={[1]}>
                    <UserPage />
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/auth"
                element={
                  <RoleProtectedRoute allowedRoles={[1]}>
                    <Auditoria />
                  </RoleProtectedRoute>
                }
              />

              <Route
                path="/reports"
                element={
                  <RoleProtectedRoute allowedRoles={[1, 2]}>
                    <ReportPage />
                  </RoleProtectedRoute>
                }
              />

              {/* Página 404 */}
              <Route path="*" element={<PNotFound />} />
            </Routes>
          </div>
        </div>
      </Router>
    </RecoveryContext.Provider>
  );
};

export default App;