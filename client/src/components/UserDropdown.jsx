import { useState, useRef, useEffect } from "react";
import {
  Mail,
  Phone,
  Key,
  Edit2,
  Check,
  X,
  Home,
} from "lucide-react";
import { useAppSelector, useAppDispatch } from "../lib/hooks.jsx";
import { selectUser, clearUser, setUser } from "../lib/features/users/userSlice.jsx";
import { createPortal } from "react-dom";

const API_URL = "http://localhost:3000/api";

const UserDropdown = ({ variant = "header" }) => {
  const user = useAppSelector(selectUser);
  const dispatch = useAppDispatch();

  const dropdownRef = useRef(null);

  const [isOpen, setIsOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [loading, setLoading] = useState(false);

  const [profileForm, setProfileForm] = useState({
    nombre: "",
    apellido: "",
  });

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Función para obtener el usuario actualizado del servidor
  const fetchCurrentUser = async () => {
    try {
      const res = await fetch(`${API_URL}/users/current`, {
        credentials: "include",
      });

      const data = await res.json();

      dispatch(setUser({
        _id: data.user.uid,
        email: data.user.email,
        nombre: data.user.nombre,
        apellido: data.user.apellido,
        role: data.user.id_rol,
      }));

      if (!res.ok) alert(data.error);
    } catch (error) {
      console.error("Error fetching user:", error);
    }
  };

  useEffect(() => {
    if (user) {
      setProfileForm({
        nombre: user.nombre || "",
        apellido: user.apellido || "",
      });
    }
  }, [user]);

  if (!user?.logged) return null;

  const initials = `${user.nombre?.[0] || ""}${user.apellido?.[0] || ""}`.toUpperCase();
  const roleText = user.role === 1 ? "Administrador" : user.role === 2 ? "Cajero" : "Cliente";

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/users/update_user/${user._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          nombre: profileForm.nombre,
          apellido: profileForm.apellido,
          email: user.email,
          id_rol: user.role,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || data.error);
      } else {
        alert("Perfil actualizado");
      }

      await fetchCurrentUser();
      setIsEditing(false);
      setIsOpen(false);
    } catch {
      alert("Error al actualizar perfil");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      alert("Las contraseñas no coinciden");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch(
        `${API_URL}/users/update_password/${user._id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            currentPassword: passwordForm.currentPassword,
            newPassword: passwordForm.newPassword,
            confirmPassword: passwordForm.confirmPassword,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.msg || data.error)
      } else {
        alert("Contraseña actualizada");
      };

      setShowPasswordModal(false);
      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      alert(err.msg || "Error al cambiar contraseña");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative">
      {/* BOTÓN */}
      <button
        onClick={() => setIsOpen((p) => !p)}
        className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 w-full"
      >
        <div className="w-10 h-10 rounded-full bg-blue-500 text-white font-bold flex items-center justify-center">
          {initials}
        </div>

        {variant !== "sidebar" && (
          <div className="text-left">
            <p className="text-sm font-medium">
              {user.nombre} {user.apellido}
            </p>
            <p className="text-xs text-slate-500">{roleText}</p>
          </div>
        )}
      </button>

      {/* OVERLAY SOLO HEADER */}
      {isOpen && variant === "header" && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* DROPDOWN */}
      {isOpen && (
        <div
          ref={dropdownRef}
          className={`
            z-50 bg-white border rounded-xl shadow-xl w-80
            ${variant === "sidebar"
              ? "absolute left-full bottom-0 ml-2"
              : "absolute right-0 mt-2"}
          `}
        >
          <div className="p-4 border-b">
            <p className="font-semibold">
              {user.nombre} {user.apellido}
            </p>
            <p className="text-xs text-slate-500">{user.email}</p>
          </div>

          <div className="p-4 space-y-3">
            {!isEditing ? (
              <>
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {user.email}
                </div>

                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-3 w-full text-left hover:bg-slate-100 p-2 rounded-lg"
                >
                  <Edit2 className="w-4 h-4" /> Editar perfil
                </button>

                <button
                  onClick={() => {
                    setShowPasswordModal(true);
                    setIsOpen(false);
                  }}
                  className="flex items-center gap-3 w-full text-left hover:bg-slate-100 p-2 rounded-lg"
                >
                  <Key className="w-4 h-4" /> Cambiar contraseña
                </button>
              </>
            ) : (
              <form onSubmit={handleUpdateProfile} className="space-y-3">
                <input
                  className="w-full border px-3 py-2 rounded-lg"
                  value={profileForm.nombre}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, nombre: e.target.value })
                  }
                />
                <input
                  className="w-full border px-3 py-2 rounded-lg"
                  value={profileForm.apellido}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, apellido: e.target.value })
                  }
                />

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-slate-200 rounded-lg py-2"
                  >
                    <X className="w-4 h-4 inline" /> Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-500 text-white rounded-lg py-2"
                  >
                    <Check className="w-4 h-4 inline" /> Guardar
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL CONTRASEÑA */}
      {mounted && showPasswordModal &&
        createPortal(
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/40">
            <form
              onSubmit={handleChangePassword}
              className="bg-white rounded-xl p-6 w-96 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <h2 className="font-semibold text-lg">Cambiar contraseña</h2>

              <input
                type="password"
                placeholder="Contraseña actual"
                className="w-full border px-3 py-2 rounded-lg"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    currentPassword: e.target.value,
                  })
                }
                required
                minLength={8}
              />

              <input
                type="password"
                placeholder="Nueva contraseña"
                className="w-full border px-3 py-2 rounded-lg"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    newPassword: e.target.value,
                  })
                }
                required
                minLength={8}
              />

              <input
                type="password"
                placeholder="Confirmar contraseña"
                className="w-full border px-3 py-2 rounded-lg"
                value={passwordForm.confirmPassword}
                onChange={(e) =>
                  setPasswordForm({
                    ...passwordForm,
                    confirmPassword: e.target.value,
                  })
                }
                required
                minLength={8}
              />

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowPasswordModal(false)}
                  className="flex-1 bg-slate-200 rounded-lg py-2"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-blue-500 text-white rounded-lg py-2"
                >
                  Guardar
                </button>
              </div>
            </form>
          </div>,
          document.body
        )}
    </div>
  );
};

export default UserDropdown;