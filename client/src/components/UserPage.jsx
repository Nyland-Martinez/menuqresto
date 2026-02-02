import { useState, useEffect } from 'react';
import {
    Users, UserPlus, UserCog, Shield, Lock, Eye, EyeOff,
    Edit2, Trash2, Key, Mail, Phone, User, CheckCircle,
    XCircle, Search, Filter, RefreshCw, Save, X, ChefHat 
} from 'lucide-react';

const API_URL = "http://localhost:3000/api";

const UsersPage = () => {
    // Estados
    const [users, setUsers] = useState([]);
    const [roles, setRoles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRole, setFilterRole] = useState('todos');
    const [filterStatus, setFilterStatus] = useState('todos');

    // Estados para modales
    const [showUserModal, setShowUserModal] = useState(false);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [showPasswordModal, setShowPasswordModal] = useState(false);

    // Estados para formularios
    const [editingUser, setEditingUser] = useState(null);
    const [selectedUser, setSelectedUser] = useState(null);

    // Formulario de usuario
    const [userForm, setUserForm] = useState({
        nombre: '',
        apellido: '',
        email: '',
        password: '',
        confirmPassword: '',
        id_rol: 2
    });

    // Formulario de contraseña
    const [passwordForm, setPasswordForm] = useState({
        newPassword: '',
        confirmPassword: ''
    });

    // Cargar usuarios al inicio
    useEffect(() => {
        fetchUsers();
        cargarRoles()
    }, []);

    // Fetch usuarios
    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}/users`, {
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                const filtrado = data.filter(u => u.id_rol !== 3)
                setUsers(filtrado);
            }
        } catch (error) {
            console.error('Error al cargar usuarios:', error);
            alert('Error al cargar usuarios');
        } finally {
            setLoading(false);
        }
    };

    const cargarRoles = async () => {
        try {
            const response = await fetch(`${API_URL}/roles`, {
                credentials: 'include'
            });

            if (response.ok) {
                const data = await response.json();
                const filtrado = data.filter(u => u.rid !== 3)
                setRoles(filtrado);
            }
        } catch (error) {
            console.error('Error al cargar roles:', error);
            alert('Error al cargar roles:', error)
        }
    }

    // Filtrar usuarios
    const filteredUsers = users.filter(user => {
        const matchesSearch =
            user.nombre.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.apellido.toLowerCase().includes(searchTerm.toLowerCase()) ||
            user.email?.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRole = filterRole === 'todos' ||
            (filterRole === 'admin' && user.id_rol == 1) ||
            (filterRole === 'cajero' && user.id_rol == 2) ||
            (filterRole === 'cocinero' && user.id_rol == 4);
        const matchesStatus = filterStatus === 'todos' ||
            (filterStatus === 'activo' && user.activo == 0) ||
            (filterStatus === 'inactivo' && user.activo == 1);

        return matchesSearch && matchesRole && matchesStatus;
    });

    // Resetear formulario
    const resetUserForm = () => {
        setUserForm({
            nombre: '',
            apellido: '',
            email: '',
            password: '',
            confirmPassword: '',
            id_rol: ''
        });
        setEditingUser(null);
    };

    // Abrir modal para crear usuario
    const handleCreateUser = () => {
        resetUserForm();
        setShowUserModal(true);
    };

    // Abrir modal para editar usuario
    const handleEditUser = (user) => {
        setEditingUser(user);
        setUserForm({
            nombre: user.nombre || '',
            apellido: user.apellido || '',
            email: user.email || '',
            password: '',
            confirmPassword: '',
            id_rol: user.id_rol || 2
        });
        setShowUserModal(true);
    };

    // Abrir modal para cambiar contraseña
    const handleChangePassword = (user) => {
        setSelectedUser(user);
        setPasswordForm({
            newPassword: '',
            confirmPassword: ''
        });
        setShowPasswordModal(true);
    };

    // Abrir modal para eliminar usuario
    const handleDeleteClick = (user) => {
        setSelectedUser(user);
        setShowDeleteModal(true);
    };

    // Crear/Actualizar usuario
    const handleUserSubmit = async (e) => {
        e.preventDefault();

        // Validaciones
        if (!editingUser && userForm.password !== userForm.confirmPassword) {
            alert('Las contraseñas no coinciden');
            return;
        }

        if (!editingUser && userForm.password.length < 8) {
            alert('La contraseña debe tener al menos 8 caracteres');
            return;
        }

        try {
            const userData = {
                nombre: userForm.nombre,
                apellido: userForm.apellido,
                email: userForm.email,
                id_rol: userForm.id_rol,
                confirmPassword: userForm.confirmPassword
            };

            // Solo incluir password si se está creando
            if (!editingUser) {
                userData.password = userForm.password;
            }

            let response;
            let method;
            let url;

            if (editingUser) {
                method = 'PUT';
                url = `${API_URL}/users/update_user/${editingUser.uid}`;
            } else {
                method = 'POST';
                url = `${API_URL}/users/create_user`;
            }

            response = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData),
                credentials: 'include'
            });

            if (response.ok) {
                alert(editingUser ? 'Usuario actualizado correctamente' : 'Usuario creado correctamente');
                fetchUsers();
                setShowUserModal(false);
                resetUserForm();
            } else {
                const errorData = await response.json();
                alert(errorData.msg || errorData.error);
            }
        } catch (error) {
            console.error('Error al guardar usuario:', error);
            alert('Error al guardar usuario:', error);
        }
    };

    // Cambiar contraseña
    const handlePasswordSubmit = async (e) => {
        e.preventDefault();

        if (passwordForm.newPassword !== passwordForm.confirmPassword) {
            alert('Las contraseñas no coinciden');
            return;
        }

        if (passwordForm.newPassword.length < 8) {
            alert('La contraseña debe tener al menos 6 caracteres');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/users/update_password/${selectedUser.uid}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    currentPassword: selectedUser.password,
                    newPassword: passwordForm.newPassword,
                    confirmPassword: passwordForm.confirmPassword
                }),
                credentials: 'include'
            });

            if (response.ok) {
                alert('Contraseña cambiada correctamente');
                setShowPasswordModal(false);
                setSelectedUser(null);
                setPasswordForm({
                    newPassword: '',
                    confirmPassword: ''
                });
            } else {
                const errorData = await response.json();
                alert(errorData.msg || errorData.error);
            }
        } catch (error) {
            console.error('Error al cambiar contraseña:', error);
            alert('Error al cambiar contraseña');
        }
    };

    // Eliminar usuario
    const handleDeleteUser = async () => {
        try {
            const response = await fetch(`${API_URL}/users/delete_user/${selectedUser.uid}`, {
                method: 'PATCH',
                credentials: 'include'
            });

            if (response.ok) {
                alert('Usuario eliminado correctamente');
                fetchUsers();
                setShowDeleteModal(false);
                setSelectedUser(null);
            } else {
                const errorData = await response.json();
                alert(errorData.msg || errorData.error );
            }
        } catch (error) {
            console.error('Error al eliminar usuario:', error);
            alert('Error al eliminar usuario');
        }
    };

    // Estadísticas
    const stats = {
        total: users.length,
        activos: users.filter(u => u.activo == 0).length,
        admins: users.filter(u => u.id_rol == 1).length,
        cajeros: users.filter(u => u.id_rol == 2).length,
        cocineros: users.filter(u => u.id_rol == 4).length
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
            <div className="max-w-7xl mx-auto p-4">
                {/* Header */}
                <div className="mb-8">
                    <div className="bg-white rounded-xl shadow-lg p-5 border border-amber-200 flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-800 mb-2">Gestión de Usuarios</h1>
                            <p className="text-sm text-slate-600">Administra los usuarios del sistema (Administradores y Empleados)</p>
                        </div>

                        <div className="flex gap-3">
                            <button
                                onClick={fetchUsers}
                                className="bg-gradient-to-r from-amber-500 to-red-500 hover:from-amber-600 hover:to-red-600 text-white px-4 py-2.5 rounded-lg font-medium shadow hover:shadow-md transition-all flex items-center gap-2"
                            >
                                <RefreshCw className="w-4 h-4" />
                                Actualizar
                            </button>

                            <button
                                onClick={handleCreateUser}
                                className="px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg hover:from-blue-600 hover:to-blue-700 transition-all flex items-center gap-2 shadow-md"
                            >
                                <UserPlus className="w-4 h-4" />
                                Nuevo Usuario
                            </button>
                        </div>
                    </div>

                    {/* Stats Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
                        <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-xs font-medium">Total</p>
                                    <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.total}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                                    <Users className="w-4 h-4 text-blue-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-xs font-medium">Activos</p>
                                    <p className="text-xl font-bold text-green-600 mt-0.5">{stats.activos}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                                    <CheckCircle className="w-4 h-4 text-green-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-xs font-medium">Admins</p>
                                    <p className="text-xl font-bold text-red-600 mt-0.5">{stats.admins}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-red-100 flex items-center justify-center">
                                    <Shield className="w-4 h-4 text-red-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-xs font-medium">Cajeros</p>
                                    <p className="text-xl font-bold text-amber-600 mt-0.5">{stats.cajeros}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center">
                                    <UserCog className="w-4 h-4 text-amber-600" />
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-xs font-medium">Cocineros</p>
                                    <p className="text-xl font-bold text-purple-600 mt-0.5">{stats.cocineros}</p>
                                </div>
                                <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center">
                                    <ChefHat className="w-4 h-4 text-purple-600" />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Filtros y Búsqueda */}
                    <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm mb-6">
                        <div className="flex flex-col lg:flex-row gap-4">
                            {/* Búsqueda */}
                            <div className="flex-1">
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
                                    <input
                                        type="text"
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        placeholder="Buscar por nombre, apellido o email..."
                                        className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                    />
                                </div>
                            </div>

                            {/* Filtros */}
                            <div className="flex gap-3">
                                <select
                                    value={filterRole}
                                    onChange={(e) => setFilterRole(e.target.value)}
                                    className="px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                                >
                                    <option value="todos">Todos los empleados</option>
                                    <option value="admin">Administrador</option>
                                    <option value="cajero">Cajero</option>
                                    <option value="cocinero">Cocinero</option>
                                </select>

                                <select
                                    value={filterStatus}
                                    onChange={(e) => setFilterStatus(e.target.value)}
                                    className="px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition bg-white"
                                >
                                    <option value="todos">Todos los estados</option>
                                    <option value="activo">Activo</option>
                                    <option value="inactivo">Inactivo</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabla de Usuarios */}
                <div className="bg-white rounded-xl shadow-lg border border-slate-200 overflow-hidden">
                    {loading ? (
                        <div className="text-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
                            <p className="mt-4 text-slate-600">Cargando usuarios...</p>
                        </div>
                    ) : filteredUsers.length === 0 ? (
                        <div className="text-center py-12">
                            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
                                <Users className="w-10 h-10 text-slate-400" />
                            </div>
                            <h3 className="text-lg font-medium text-slate-700 mb-2">
                                {searchTerm || filterRole !== 'todos' || filterStatus !== 'todos'
                                    ? 'No se encontraron usuarios con los filtros aplicados'
                                    : 'No hay usuarios registrados'}
                            </h3>
                            <p className="text-slate-500">Crea el primer usuario del sistema</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Usuario</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Contacto</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Rol</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Estado</th>
                                        <th className="text-left py-4 px-6 text-sm font-semibold text-slate-700">Acciones</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-200">
                                    {filteredUsers.map((user) => (
                                        <tr key={user.uid} className="hover:bg-slate-50 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="flex items-center gap-3">
                                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${user.id_rol === 1 ? 'bg-red-100' : 'bg-blue-100'
                                                        }`}>
                                                        <User className={`w-5 h-5 ${user.id_rol == 1 ? 'text-red-600' : 'text-blue-600'
                                                            }`} />
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-slate-800">
                                                            {user.nombre} {user.apellido}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="space-y-1">
                                                    <div className="flex items-center gap-2 text-sm text-slate-600">
                                                        <Mail className="w-4 h-4" />
                                                        <span>{user.email || 'Sin email'}</span>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${user.id_rol == 1
                                                    ? 'bg-red-100 text-red-700'
                                                    : 'bg-blue-100 text-blue-700'
                                                    }`}>
                                                    {user.id_rol === 1 ? 'Administrador' : user.id_rol === 2 ? 'Cajero' : 'Cocinero'}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${user.activo == 0
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-red-100 text-red-700'
                                                    }`}>
                                                    {user.activo == 0 ? (
                                                        <>
                                                            <CheckCircle className="w-3 h-3 mr-1" />
                                                            Activo
                                                        </>
                                                    ) : (
                                                        <>
                                                            <XCircle className="w-3 h-3 mr-1" />
                                                            Inactivo
                                                        </>
                                                    )}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleEditUser(user)}
                                                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Edit2 className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleChangePassword(user)}
                                                        className="p-2 text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                                                        title="Cambiar contraseña"
                                                    >
                                                        <Key className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteClick(user)}
                                                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Paginación */}
                    {filteredUsers.length > 0 && (
                        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
                            <p className="text-sm text-slate-600">
                                Mostrando <span className="font-medium">{filteredUsers.length}</span> de{' '}
                                <span className="font-medium">{users.length}</span> usuarios
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal para Crear/Editar Usuario */}
            {showUserModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white border-b border-slate-200 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${userForm.id_rol == 1 ? 'bg-red-100' : 'bg-blue-100'
                                        }`}>
                                        {editingUser ? (
                                            <UserCog className={`w-5 h-5 ${userForm.id_rol == 1 ? 'text-red-600' : 'text-blue-600'
                                                }`} />
                                        ) : (
                                            <UserPlus className={`w-5 h-5 ${userForm.id_rol == 1 ? 'text-red-600' : 'text-blue-600'
                                                }`} />
                                        )}
                                    </div>
                                    <h2 className="text-xl font-bold text-slate-800">
                                        {editingUser ? 'Editar Usuario' : 'Crear Nuevo Usuario'}
                                    </h2>
                                </div>
                                <button
                                    onClick={() => {
                                        setShowUserModal(false);
                                        resetUserForm();
                                    }}
                                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                                >
                                    <X className="w-5 h-5 text-slate-500" />
                                </button>
                            </div>
                        </div>

                        <form onSubmit={handleUserSubmit} className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Columna Izquierda */}
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Nombre *
                                        </label>
                                        <input
                                            type="text"
                                            value={userForm.nombre}
                                            onChange={(e) => setUserForm(prev => ({ ...prev, nombre: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Apellido *
                                        </label>
                                        <input
                                            type="text"
                                            value={userForm.apellido}
                                            onChange={(e) => setUserForm(prev => ({ ...prev, apellido: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-slate-700 mb-2">
                                            Email *
                                        </label>
                                        <input
                                            type="email"
                                            value={userForm.email}
                                            onChange={(e) => setUserForm(prev => ({ ...prev, email: e.target.value }))}
                                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                            required
                                        />
                                    </div>
                                </div>

                                {/* Columna Derecha */}
                                <div className="space-y-4">
                                    {!editingUser && (
                                        <>
                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Contraseña *
                                                </label>
                                                <input
                                                    type="password"
                                                    value={userForm.password}
                                                    onChange={(e) => setUserForm(prev => ({ ...prev, password: e.target.value }))}
                                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10"
                                                    required
                                                    minLength={8}
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                                    Confirmar Contraseña *
                                                </label>
                                                <input
                                                    type={"password"}
                                                    value={userForm.confirmPassword}
                                                    onChange={(e) => setUserForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10"
                                                    required
                                                    minLength={8}
                                                />
                                            </div>
                                        </>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                                Rol *
                                            </label>
                                            <select
                                                value={userForm.id_rol}
                                                onChange={(e) => setUserForm(prev => ({ ...prev, id_rol: e.target.value }))}
                                                className="w-full p-2 px-2 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                                required
                                            >
                                                <option value="">Seleccionar rol</option>
                                                {roles.map(r => (
                                                    <option key={r.rid} value={r.rid}>
                                                        {r.nombre_rol}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3 mt-8 pt-6 border-t border-slate-200">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowUserModal(false);
                                        resetUserForm();
                                    }}
                                    className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    type="submit"
                                    className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 rounded-lg font-medium hover:from-blue-600 hover:to-blue-700 transition-all flex items-center justify-center gap-2"
                                >
                                    <Save className="w-4 h-4" />
                                    {editingUser ? 'Actualizar Usuario' : 'Crear Usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal para Cambiar Contraseña */}
            {showPasswordModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
                                    <Key className="w-6 h-6 text-amber-600" />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-slate-800">Cambiar Contraseña</h3>
                                    <p className="text-sm text-slate-600">
                                        Para: {selectedUser.nombre} {selectedUser.apellido}
                                    </p>
                                </div>
                            </div>

                            <form onSubmit={handlePasswordSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Nueva Contraseña *
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.newPassword}
                                        onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10"
                                        required
                                        minLength={8}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">
                                        Confirmar Contraseña *
                                    </label>
                                    <input
                                        type="password"
                                        value={passwordForm.confirmPassword}
                                        onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                                        className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition pr-10"
                                        required
                                        minLength={8}
                                    />

                                </div>

                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowPasswordModal(false);
                                            setSelectedUser(null);
                                            setPasswordForm({
                                                newPassword: '',
                                                confirmPassword: ''
                                            });
                                        }}
                                        className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="submit"
                                        className="flex-1 bg-gradient-to-r from-amber-500 to-amber-600 text-white py-3 rounded-lg font-medium hover:from-amber-600 hover:to-amber-700 transition-all"
                                    >
                                        Cambiar Contraseña
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal para Eliminar Usuario */}
            {showDeleteModal && selectedUser && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
                        <div className="p-6">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-100 flex items-center justify-center">
                                    <Trash2 className="w-8 h-8 text-red-600" />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">¿Eliminar Usuario?</h3>
                                <p className="text-slate-600">
                                    Esta acción eliminará permanentemente al usuario{' '}
                                    <span className="font-semibold">
                                        {selectedUser.nombre} {selectedUser.apellido}
                                    </span>
                                </p>
                            </div>

                            <div className="bg-slate-50 rounded-lg p-4 mb-6">
                                <div className="flex items-center gap-3">
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedUser.id_rol == 1 ? 'bg-red-100' : 'bg-blue-100'
                                        }`}>
                                        <User className={`w-5 h-5 ${selectedUser.id_rol == 1 ? 'text-red-600' : 'text-blue-600'
                                            }`} />
                                    </div>
                                    <div>
                                        <p className="font-medium text-slate-800">
                                            {selectedUser.nombre} {selectedUser.apellido}
                                        </p>
                                        <p className="text-sm text-slate-500">{selectedUser.email}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => {
                                        setShowDeleteModal(false);
                                        setSelectedUser(null);
                                    }}
                                    className="flex-1 bg-slate-200 text-slate-700 py-3 rounded-lg font-medium hover:bg-slate-300 transition-colors"
                                >
                                    Cancelar
                                </button>
                                <button
                                    onClick={handleDeleteUser}
                                    className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 rounded-lg font-medium hover:from-red-600 hover:to-red-700 transition-all"
                                >
                                    Eliminar Usuario
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UsersPage;