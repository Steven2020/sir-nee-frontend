import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { UserCog, ArrowLeft, Loader2 } from 'lucide-react';
import api from '../../api/axios'; // Nuestra instancia configurada

const EditUserForm = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    
    const [formData, setFormData] = useState({
        nombre: '',
        apellidos: '',
        cedula: '',
        email: '',
        rol: 'PSICOLOGO',
        activo: true
    });
    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    // 1. Cargar datos del usuario usando Axios
    useEffect(() => {
        const fetchUsuario = async () => {
            try {
                // Axios ya incluye el token y la URL de Render
                const response = await api.get(`/usuarios/${id}`);
                const data = response.data;
                
                setFormData({
                    nombre: data.nombre || '',
                    apellidos: data.apellidos || '',
                    cedula: data.cedula || '',
                    email: data.email || '',
                    rol: data.rol || 'PSICOLOGO',
                    activo: data.activo ?? true
                });
            } catch (error) {
                console.error(error);
                toast.error("No se pudo obtener la información del usuario");
                navigate('/admin/gestion/lista-usuario');
            } finally {
                setLoading(false);
            }
        };
        fetchUsuario();
    }, [id, navigate]);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ 
            ...prev, 
            [name]: type === 'checkbox' ? checked : value 
        }));
    };

    // 2. Actualizar datos usando api.put
    const handleSubmit = async (e) => {
        e.preventDefault();
        setUpdating(true);

        try {
            await api.put(`/usuarios/${id}`, formData);
            toast.success("Usuario actualizado correctamente");
            navigate('/admin/gestion/lista-usuario');
        } catch (error) {
            const mensaje = error.response?.data?.message || "Error al actualizar";
            toast.error(mensaje);
        } finally {
            setUpdating(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center p-20 gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
                <p className="text-gray-500 font-medium">Cargando perfil del usuario...</p>
            </div>
        );
    }

    if (loading) return <div className="text-center p-10">Cargando datos...</div>;

    return (
        <div className="max-w-3xl mx-auto p-6 bg-white rounded-lg shadow-xl">
            <button onClick={() => navigate(-1)} className="flex items-center text-gray-600 hover:text-indigo-600 mb-4 transition-colors">
                <ArrowLeft size={20} className="mr-1" /> Volver
            </button>

            <header className="flex items-center border-b pb-4 mb-6">
                <UserCog className="w-8 h-8 text-indigo-600 mr-3" />
                <h1 className="text-3xl font-bold text-gray-800">Editar Usuario</h1>
            </header>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="nombre" placeholder="Nombre" value={formData.nombre} onChange={handleChange} className="p-3 border rounded-lg" required />
                    <input type="text" name="apellidos" placeholder="Apellidos" value={formData.apellidos} onChange={handleChange} className="p-3 border rounded-lg" required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="cedula" placeholder="Cédula" value={formData.cedula} onChange={handleChange} className="p-3 border rounded-lg" required />
                    <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleChange} className="p-3 border rounded-lg" required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <select name="rol" value={formData.rol} onChange={handleChange} className="p-3 border rounded-lg">
                        <option value="PSICOLOGO">Psicologo</option>
                        <option value="ADMINISTRADOR">Administrador</option>
                    </select>
                    <div className="flex items-center gap-2 p-3">
                        <input type="checkbox" name="activo" id="activo" checked={formData.activo} onChange={handleChange} className="w-5 h-5" />
                        <label htmlFor="activo" className="text-gray-700">Usuario Activo</label>
                    </div>
                </div>
                <button type="submit" disabled={updating} className="w-full bg-indigo-600 text-white p-3 rounded-lg font-semibold hover:bg-indigo-700 disabled:bg-indigo-300">
                    {updating ? 'Guardando cambios...' : 'Actualizar Usuario'}
                </button>
            </form>
        </div>
    );
};

export default EditUserForm;




