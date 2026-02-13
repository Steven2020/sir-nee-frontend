import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { User, IdCard, ChevronRight, Loader2, ArrowLeft } from "lucide-react";
import api from "../api/axios"; // Importamos tu instancia configurada

export default function MisEstudiantesCurso() {
    const { gradoId, paraleloId } = useParams();
    const [estudiantes, setEstudiantes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchEstudiantes = async () => {
            setLoading(true);
            try {
                // Usamos la instancia 'api' que ya maneja el Token y la URL base
                const response = await api.get(`/psicopedagogos/mis-cursos/${gradoId}/${paraleloId}/estudiantes`);
                
                const data = response.data;
                // Manejo de estructura del backend
                if (Array.isArray(data)) {
                    setEstudiantes(data);
                } else if (data.estudiantes && Array.isArray(data.estudiantes)) {
                    setEstudiantes(data.estudiantes);
                } else {
                    setEstudiantes([]);
                }
            } catch (err) {
                console.error("Error al cargar estudiantes:", err);
                setError("No se pudo conectar con el servidor.");
            } finally {
                setLoading(false);
            }
        };

        fetchEstudiantes();
    }, [gradoId, paraleloId]);

    if (loading) {
        return (
            <div className="flex h-96 items-center justify-center">
                <Loader2 className="animate-spin text-indigo-600 w-10 h-10" />
                <span className="ml-3 font-bold text-gray-500 uppercase tracking-widest text-xs">Cargando lista...</span>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Cabecera con botón de regreso */}
            <div className="flex items-center gap-4 mb-8">
                <button 
                    onClick={() => navigate(-1)}
                    className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                >
                    <ArrowLeft size={24} />
                </button>
                <div>
                    <h1 className="text-2xl font-black text-gray-800 uppercase tracking-tight">
                        Estudiantes del Curso
                    </h1>
                    <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest">
                        Gestión de expedientes por paralelo
                    </p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded-r-xl">
                    <p className="text-red-700 font-bold text-sm">{error}</p>
                </div>
            )}

            {estudiantes.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-gray-200">
                    <User className="mx-auto text-gray-300 mb-4" size={48} />
                    <p className="text-gray-500 font-medium italic">
                        No hay estudiantes registrados en este curso todavía.
                    </p>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {estudiantes.map(est => (
                        <div
                            key={est.id}
                            onClick={() => navigate(`/estudiantes/${est.id}`)}
                            className="group relative bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-indigo-200 transition-all cursor-pointer flex items-center justify-between"
                        >
                            <div className="flex items-center gap-4">
                                <div className="bg-indigo-50 p-3 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                                    <User size={24} />
                                </div>
                                <div>
                                    <p className="font-black text-gray-800 uppercase text-sm leading-tight mb-1">
                                        {est.nombres_apellidos}
                                    </p>
                                    <div className="flex items-center text-gray-400">
                                        <IdCard size={14} className="mr-1" />
                                        <span className="text-[11px] font-bold tracking-tighter">{est.cedula}</span>
                                    </div>
                                    <span className={`inline-block mt-2 px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                                        est.estado_registro === 'ACTIVO' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                                    }`}>
                                        {est.estado_registro || 'Registrado'}
                                    </span>
                                </div>
                            </div>
                            <ChevronRight className="text-gray-300 group-hover:text-indigo-600 transition-transform group-hover:translate-x-1" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}



