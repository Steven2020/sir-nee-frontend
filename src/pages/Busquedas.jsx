import React, { useState, useEffect } from 'react';
import { Search, User, IdCard, GraduationCap, ChevronRight, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';

const Busquedas = () => {
    const [termino, setTermino] = useState('');
    const [resultados, setResultados] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    // useEffect para búsqueda en tiempo real con Debounce
    useEffect(() => {
        const buscarEnTiempoReal = async () => {
            if (!termino.trim()) {
                setResultados([]);
                return;
            }

            setLoading(true);
            try {
                // Usamos tu instancia de axios (api)
                const response = await api.get(`/estudiantes/buscar?q=${termino}`);
                setResultados(response.data);
            } catch (error) {
                console.error("Error en la búsqueda", error);
            } finally {
                setLoading(false);
            }
        };

        // Delay de 300ms para no saturar el servidor
        const timeoutId = setTimeout(() => {
            buscarEnTiempoReal();
        }, 300);

        return () => clearTimeout(timeoutId); // Limpia el timeout si el usuario sigue escribiendo
    }, [termino]);
     
    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md border border-indigo-100">
                <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                    <Search className="mr-2 text-indigo-600" /> Localizador de Estudiantes
                </h2>
                <div className="relative">
                    <input 
                        type="text"
                        className="w-full pl-12 pr-12 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition"
                        placeholder="Cédula, nombre, curso o paralelo..."
                        value={termino}
                        onChange={(e) => setTermino(e.target.value)}
                        autoFocus
                    />
                    <Search className="absolute left-4 top-3.5 text-gray-400 w-5 h-5" />
                    
                    {/* Indicador de carga visual */}
                    {loading && (
                        <div className="absolute right-4 top-3.5">
                            <Loader2 className="animate-spin text-indigo-600 w-5 h-5" />
                        </div>
                    )}
                </div>
            </div>

            <div className="space-y-3">
                {resultados.map((est) => (
                    <div 
                        key={est.id}
                        onClick={() => navigate(`/estudiantes/${est.id}`)}
                        className="bg-white p-4 rounded-lg border border-gray-200 hover:border-indigo-400 hover:shadow-md transition cursor-pointer flex items-center justify-between group"
                    >
                        <div className="flex items-center space-x-4">
                            <div className="bg-indigo-50 p-3 rounded-full group-hover:bg-indigo-100 transition-colors">
                                <User className="text-indigo-600 w-6 h-6" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-800 uppercase">{est.nombres_apellidos}</h3>
                                <div className="flex space-x-4 text-sm text-gray-500">
                                    <span className="flex items-center"><IdCard className="w-4 h-4 mr-1"/> {est.cedula}</span>
                                    <span className="flex items-center"><GraduationCap className="w-4 h-4 mr-1"/> {est.curso} "{est.letra}"</span>
                                </div>
                            </div>
                        </div>
                        <ChevronRight className="text-gray-300 group-hover:text-indigo-600 transform group-hover:translate-x-1 transition" />
                    </div>
                ))}
                
                {!loading && resultados.length === 0 && termino.length > 2 && (
                    <div className="text-center py-10 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                        <p className="text-gray-500 italic">No encontramos a nadie con "{termino}"</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Busquedas;







