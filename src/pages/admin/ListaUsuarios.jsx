import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Edit, UserPlus, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../api/axios'; // Importamos tu configuración de Axios

const ListaUsuarios = () => {
    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const navigate = useNavigate();

    const obtenerUsuarios = async () => {
        try {
            // Usamos api.get en lugar de fetch. 
            // Axios ya sabe que la URL es de Render y ya envía el Token por ti.
            const respuesta = await api.get('/usuarios');
            setUsuarios(respuesta.data);
        } catch (error) {
            console.error("Error:", error);
            toast.error("No se pudo cargar la lista de usuarios");
        } finally {
            setCargando(false);
        }
    };

    useEffect(() => {
        obtenerUsuarios();
    }, []);

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            <div className="max-w-6xl mx-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-800">Gestión de Usuarios</h1>
                        <p className="text-gray-600">Visualiza y administra los usuarios del sistema</p>
                    </div>
                    <button 
                        onClick={() => navigate('/admin/gestion/crear-usuario')}
                        className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-lg hover:bg-indigo-700 shadow-lg transition-all"
                    >
                        <UserPlus size={20} />
                        Agregar Nuevo Usuario
                    </button>
                </div>

                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Usuario</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Identificación</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Rol</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                                <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase text-center">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {cargando ? (
                                <tr><td colSpan="5" className="text-center py-10">Cargando usuarios...</td></tr>
                            ) : usuarios.map((u) => (
                                <tr key={u.id} className="hover:bg-blue-50/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="font-semibold text-gray-800">{u.nombre} {u.apellidos}</div>
                                        <div className="text-sm text-gray-500">{u.email}</div>
                                    </td>
                                    <td className="px-6 py-4 text-gray-600">{u.cedula}</td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2 py-1 rounded-md text-xs font-bold ${
                                            u.rol === 'ADMINISTRADOR' ? 'bg-purple-100 text-purple-700' : 'bg-green-100 text-green-700'
                                        }`}>
                                            {u.rol}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        {u.activo ? (
                                            <span className="flex items-center text-green-600 text-sm gap-1">
                                                <CheckCircle size={14} /> Activo
                                            </span>
                                        ) : (
                                            <span className="flex items-center text-red-400 text-sm gap-1">
                                                <XCircle size={14} /> Inactivo
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex justify-center gap-4">
                                            <button 
                                                onClick={() => navigate(`/admin/gestion/editar-usuario/${u.id}`)} 
                                                className="p-1.5 text-blue-600 hover:bg-blue-100 rounded-lg transition" 
                                                title="Editar"
                                                >
                                                <Edit size={18} />
                                            </button>
                                            {/*<button className="p-1.5 text-red-500 hover:bg-red-100 rounded-lg transition" title="Eliminar">
                                                <Trash2 size={18} />
                                            </button>*/}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ListaUsuarios;


