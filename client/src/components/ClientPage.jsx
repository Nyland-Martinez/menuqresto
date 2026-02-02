import { useState, useEffect } from 'react';
import { getClients } from '../app/api/route';
import ClienteFormModal from './forms/ClientForm';

const API_URL = "http://localhost:3000/api";

const ClientManagement = () => {
    const [clientes, setClientes] = useState([]);
    const [isEditing, setIsEditing] = useState(false);
    const [selectedId, setSelectedId] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        documento: '',
        telefono: '',
        direccion: '',
        ruc: ''
    });

    useEffect(() => {
        cargarClientes();
    }, []);

    const cargarClientes = async () => {
        try {
            const res = await getClients();
            setClientes(res);
        } catch (err) {
            console.error('Error al cargar mesas:', err);
            alert('Error al cargar mesas:', err);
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
        const newClient = {
            nombre: formData.nombre,
            apellido: formData.apellido,
            documento: formData.documento,
            telefono: formData.telefono,
            ruc: formData.ruc,
            direccion: formData.direccion
        };
        try {
            if (isEditing && selectedId) {
                const res = await fetch(`${API_URL}/clients/update_client/${selectedId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newClient),
                    credentials: 'include',
                });
                const data = await res.json();

                if (!res.ok) {
                    console.error("Error:", data.error);
                    alert(data.error || "Error al actualizar");
                    return;
                } else {
                    alert("Cliente actualizado exitosamente")
                }
            } else {
                const res = await fetch(`${API_URL}/clients/add_client`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(newClient),
                    credentials: 'include',
                });
                const data = await res.json();

                if (!res.ok) {
                    console.error("Error:", data.error);
                    alert(data.error || "Error al guardar");
                    return;
                } else {
                    alert("Cliente creado exitosamente")
                }
            }

            // Actualizar lista
            cargarClientes();

            // Resetear formulario
            setFormData({
                nombre: '',
                apellido: '',
                documento: '',
                telefono: '',
                direccion: '',
                ruc: ''
            });
            setShowForm(false);
            setIsEditing(false);
            setSelectedId(null);
        } catch (error) {
            console.error('Error al guardar cliente:', error);
            alert('Error al guardar cliente')
        }
    };

    // Editar cliente
    const handleEdit = (c) => {
        setFormData({
            nombre: c.nombre,
            apellido: c.apellido,
            documento: c.documento,
            telefono: c.telefono,
            direccion: c.direccion,
            ruc: c.ruc
        });
        setIsEditing(true);
        setSelectedId(c.cid);
        setShowForm(true);
    };

    // Eliminar cliente
    const handleDelete = async (id) => {
        if (!window.confirm("¿Seguro que deseas eliminar este cliente?")) return;

        try {
            const res = await fetch(`${API_URL}/clients/${id}/anull`, {
                method: "PATCH",
                credentials: 'include'
            });

            const data = await res.json();

            if (res.ok) {
                alert("Cliente eliminado correctamente");
                cargarClientes();
            } else {
                alert(data.error || data.msg);
            }
        } catch (error) {
            console.error(error);
            alert("Error de conexión al eliminar cliente:");
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-amber-50 to-orange-50">
            <div className="max-w-7xl mx-auto p-4">
                {/* Header Principal */}
                <div className="bg-white rounded-xl shadow-lg p-5 mb-6 border border-amber-200">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-semibold text-slate-800 mb-2">
                                Gestión de Clientes
                            </h1>
                            <p className="text-slate-600 text-sm">Administra los clientes de tu restaurante</p>
                        </div>
                        <button
                            onClick={() => {
                                setShowForm(true)
                                setIsEditing(false);
                                setFormData({
                                    nombre: '',
                                    apellido: '',
                                    documento: '',
                                    telefono: '',
                                    direccion: '',
                                    ruc: ''
                                });
                            }}
                            className="bg-amber-500 hover:bg-amber-600 text-white px-5 py-3 rounded-xl font-medium shadow-lg hover:shadow-xl transition-all duration-300 flex items-center gap-2 group"
                        >
                            <svg className="w-4 h-4 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                            </svg>
                            Agregar Cliente
                        </button>
                    </div>
                </div>

                {/* Grid de Clientes */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3">
                    {clientes.map((c) => (
                        <div
                            key={c.cid}
                            className="bg-white rounded-lg shadow-sm hover:shadow-md transition-all duration-300 border border-amber-200 overflow-hidden"
                        >
                            <div className="p-3">
                                {/* Header super compacto */}
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center border border-amber-200">
                                        <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                        </svg>
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-medium text-slate-800 text-sm truncate">
                                            {c.nombre} {c.apellido}
                                        </h3>
                                        <p className="text-slate-600 text-xs truncate">CI: {c.documento}</p>
                                        {c.ruc && (
                                            <p className="text-slate-600 text-xs truncate">
                                                RUC: {c.ruc}
                                            </p>
                                        )}
                                    </div>
                                </div>

                                {/* Información en columnas o más compacta */}
                                <div className="space-y-1.5 text-xs mb-3">
                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                        </svg>
                                        <span className="text-slate-700 truncate">{c.telefono}</span>
                                    </div>

                                    <div className="flex items-center gap-1.5">
                                        <svg className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                        </svg>
                                        <span className="text-slate-700 truncate">{c.direccion}</span>
                                    </div>
                                </div>

                                {/* Botones más compactos */}
                                <div className="flex gap-2 mt-4 pt-3 border-t border-amber-100">
                                    <button
                                        onClick={() => handleEdit(c)}
                                        className="flex-1 flex items-center justify-center gap-1 bg-amber-500 hover:bg-amber-600 text-white py-1.5 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                        </svg>
                                        Editar
                                    </button>
                                    <button
                                        onClick={() => handleDelete(c.cid)}
                                        className="flex-1 flex items-center justify-center gap-1 bg-red-500 hover:bg-red-600 text-white py-1.5 rounded-lg text-sm font-medium transition-colors"
                                    >
                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Estado vacío */}
                {clientes.length === 0 && (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <svg className="w-10 h-10 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                        </div>
                        <p className="text-lg font-medium text-slate-600 mb-2">No hay clientes registrados</p>
                        <p className="text-slate-500 text-sm">Comienza agregando tu primer cliente</p>
                    </div>
                )}
            </div>

            <ClienteFormModal
                showForm={showForm}
                setShowForm={setShowForm}
                isEditing={isEditing}
                formData={formData}
                handleInputChange={handleInputChange}
                handleSubmit={handleSubmit}
            />
        </div>
    );
};

export default ClientManagement;