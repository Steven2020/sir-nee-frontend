import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, Search, Calendar, AlertCircle, Users, Loader2 } from 'lucide-react';
import api from '../api/axios'; // ASEGÚRATE DE QUE LA RUTA A TU INSTANCIA SEA CORRECTA

const MisEstudiantes = () => {
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        const fetchEstudiantes = async () => {
            try {
                setLoading(true);
                // Usamos tu instancia de axios que ya tiene el token y la baseURL
                const response = await api.get('/psicopedagogos/todos-mis-estudiantes');
                setEstudiantes(response.data);
            } catch (error) {
                console.error("Error al obtener estudiantes:", error.response?.data || error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchEstudiantes();
    }, []);

    // Filtrado en tiempo real por nombre o cédula
    const estudiantesFiltrados = estudiantes.filter(e => 
        e.nombres_apellidos.toLowerCase().includes(busqueda.toLowerCase()) ||
        e.cedula.includes(busqueda)
    );

    return (
        <div className="p-6 bg-gray-50 min-h-screen">
            {/* CABECERA Y RESUMEN */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-black text-gray-800 uppercase tracking-tight flex items-center gap-2">
                        <Users className="text-indigo-600" /> Mi Población Estudiantil
                    </h1>
                    <p className="text-gray-500 text-sm font-medium">
                        Total asignados: <span className="text-indigo-600 font-bold">{estudiantes.length}</span>
                    </p>
                </div>
                
                {/* BUSCADOR */}
                <div className="relative w-full md:w-80">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                    <input 
                        type="text"
                        placeholder="Buscar por nombre o cédula..."
                        className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl shadow-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>
            </div>

            {/* TABLA DE DATOS */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100">
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Estudiante / Cédula</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Curso</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-center">Estado NEE</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase">Último Seguimiento</th>
                            <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {loading ? (
                            <tr>
                                <td colSpan="5" className="px-6 py-12 text-center">
                                    <div className="flex flex-col items-center gap-2 text-indigo-600">
                                        <Loader2 className="animate-spin" size={32} />
                                        <span className="font-bold">Cargando base de datos...</span>
                                    </div>
                                </td>
                            </tr>
                        ) : estudiantesFiltrados.length > 0 ? (
                            estudiantesFiltrados.map((est) => (
                                <tr key={est.id} className="hover:bg-indigo-50/30 transition-colors group">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-sm">
                                                {est.nombres_apellidos.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="font-bold text-gray-800 leading-tight">{est.nombres_apellidos}</p>
                                                <p className="text-xs text-gray-400 font-medium">{est.cedula}</p>
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-lg text-xs font-bold uppercase">
                                            {est.curso} "{est.paralelo}"
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-center">
                                        {est.tipo_nee ? (
                                            <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gray-100 text-amber-700 rounded-full text-[10px] font-black uppercase border border-amber-200">
                                                <AlertCircle size={12} /> {est.tipo_nee}
                                            </span>
                                        ) : (
                                            <span className="text-gray-300 text-xs">—</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                                            <Calendar size={14} />
                                            {est.ultima_fecha 
                                                ? new Date(est.ultima_fecha).toLocaleDateString() 
                                                : <span className="text-gray-300 italic">Sin registros</span>
                                            }
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button 
                                            onClick={() => navigate(`/estudiantes/${est.id}`)}
                                            className="p-2 text-indigo-600 hover:bg-indigo-600 hover:text-white rounded-lg transition-all shadow-sm bg-indigo-50 border border-indigo-100"
                                            title="Ver Historial"
                                        >
                                            <Eye size={20} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        ) : (
                            <tr>
                                <td colSpan="5" className="px-6 py-20 text-center text-gray-400 italic font-medium">
                                    No se encontraron resultados para su búsqueda.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default MisEstudiantes;




