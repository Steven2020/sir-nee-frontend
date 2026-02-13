import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { UserPlus, Loader2 } from 'lucide-react';
import api from '../../api/axios'; // Usamos tu instancia centralizada


const UserForm = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        nombre: '',
        apellidos: '',
        cedula: '',
        email: '',
        password: '',
        rol: 'PSICOLOGO',
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validateForm = () => {
        const { nombre, apellidos, cedula, email, password } = formData;
        if (!nombre || !apellidos || !cedula || !email || !password) {
            toast.error("Todos los campos son obligatorios.");
            return false;
        }
        if (password.length < 6) {
            toast.error("La contraseña debe tener al menos 6 caracteres.");
            return false;
        }
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;
        setLoading(true);

        try {
            // 🚀 AXIOS: No necesitas headers ni JSON.stringify
            // Solo la ruta relativa porque la BaseURL ya está configurada
            await api.post('/auth/register', formData);

            toast.success("Usuario creado exitosamente");
            navigate('/admin/gestion');
            
        } catch (error) {
            console.error("Error al registrar:", error);
            // Capturamos el mensaje específico del backend (ej: "Email ya existe")
            const mensaje = error.response?.data?.message || "Error de conexión con el servidor.";
            toast.error(mensaje);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto p-6 bg-white rounded-3xl shadow-2xl border border-gray-100 mt-10">
            <header className="flex items-center border-b border-gray-100 pb-6 mb-8">
                <div className="bg-indigo-100 p-3 rounded-2xl mr-4">
                    <UserPlus className="w-8 h-8 text-indigo-600" />
                </div>
                <div>
                    <h1 className="text-2xl font-black text-gray-800 uppercase tracking-tighter">Nuevo Usuario</h1>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Panel de Administración DECE</p>
                </div>
            </header>
            
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Nombre(s)</label>
                        <input type="text" name="nombre" placeholder="Juan" value={formData.nombre} onChange={handleChange} className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Apellido(s)</label>
                        <input type="text" name="apellidos" placeholder="Pérez" value={formData.apellidos} onChange={handleChange} className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Identificación (Cédula)</label>
                        <input type="text" name="cedula" placeholder="09xxxxxxx" value={formData.cedula} onChange={handleChange} className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Correo Institucional</label>
                        <input type="email" name="email" placeholder="correo@ejemplo.com" value={formData.email} onChange={handleChange} className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Contraseña de acceso</label>
                        <input type="password" name="password" placeholder="••••••••" value={formData.password} onChange={handleChange} className="w-full p-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-medium transition-all" />
                    </div>
                    <div className="space-y-1">
                        <label className="text-[10px] font-black text-gray-400 uppercase ml-2">Rol del Sistema</label>
                        <select name="rol" value={formData.rol} onChange={handleChange} className="w-full p-4 bg-indigo-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-indigo-900 appearance-none">
                            <option value="PSICOLOGO">PSICÓLOGO / DOCENTE</option>
                            <option value="ADMINISTRADOR">ADMINISTRADOR GENERAL</option>
                        </select>
                    </div>
                </div>

                <button 
                    type="submit" 
                    disabled={loading} 
                    className="w-full bg-indigo-600 text-white p-5 rounded-2xl font-black uppercase text-xs tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95 disabled:bg-gray-300 flex items-center justify-center gap-2"
                >
                    {loading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Registrando...
                        </>
                    ) : 'Confirmar Registro'}
                </button>
            </form>
        </div>
    );
};

export default UserForm;


