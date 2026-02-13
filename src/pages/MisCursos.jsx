import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Eye, Edit, ChevronDown, BookOpen, User, Loader2, AlertCircle, X } from 'lucide-react';
import api from '../api/axios';

const MisCursos = () => {
    const navigate = useNavigate();
    const [misCursos, setMisCursos] = useState([]);
    const [alumnosPorCurso, setAlumnosPorCurso] = useState({}); 
    const [busqueda, setBusqueda] = useState("");
    const [cursoAbierto, setCursoAbierto] = useState(null);
    const [cargandoAlumnos, setCargandoAlumnos] = useState(false);
    const [loadingCursos, setLoadingCursos] = useState(true);

    // 1. CARGAR LISTA DE CURSOS AL INICIAR
    useEffect(() => {
        const fetchCursos = async () => {
            try {
                const response = await api.get('/psicopedagogos/mis-cursos');
                const data = response.data;
                setMisCursos(Array.isArray(data) ? data : [data]);
            } catch (error) {
                console.error("Error al cargar cursos iniciales:", error);
            } finally {
                setLoadingCursos(false);
            }
        };
        fetchCursos();
    }, []);

    // 2. FUNCIÓN PARA CARGAR ALUMNOS AL ABRIR ACORDEÓN
    const toggleCurso = async (gradoId, paraleloId) => {
        const idUnico = `${gradoId}-${paraleloId}`;
        
        if (cursoAbierto === idUnico) {
            setCursoAbierto(null);
            return;
        }

        setCursoAbierto(idUnico);

        if (alumnosPorCurso[idUnico]) return;

        setCargandoAlumnos(true);
        try {
            const response = await api.get(`/psicopedagogos/mis-cursos/${gradoId}/${paraleloId}/estudiantes`);
            setAlumnosPorCurso(prev => ({
                ...prev,
                [idUnico]: response.data
            }));
        } catch (error) {
            console.error("Error cargando alumnos:", error);
        } finally {
            setCargandoAlumnos(false);
        }
    };

    // 3. LÓGICA DE BÚSQUEDA MEJORADA
    // Esta función limpia el texto para que la búsqueda no sea sensible a tildes o mayúsculas
    const normalizarTexto = (texto) => {
        return texto ? texto.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : "";
    };

    if (loadingCursos) {
        return (
            <div className="flex h-screen items-center justify-center">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto" />
                    <span className="mt-4 block text-gray-600 font-medium">Cargando tus cursos asignados...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto space-y-6 p-4 animate-in fade-in duration-500">
            {/* CABECERA Y BUSCADOR */}
            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="w-full md:w-auto">
                    <h1 className="text-3xl font-black text-indigo-950 flex items-center gap-3">
                        <BookOpen className="text-indigo-600" size={32} /> Mis Cursos
                    </h1>
                    <p className="text-gray-500 text-sm mt-1">Busca y gestiona los expedientes de tus estudiantes.</p>
                </div>
                
                <div className="relative w-full max-w-lg group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-indigo-600 transition-colors" size={20} />
                    <input 
                        type="text"
                        placeholder="Buscar por nombre o número de cédula..."
                        className="w-full pl-12 pr-12 py-3.5 bg-gray-50 border-2 border-transparent rounded-2xl focus:border-indigo-500 focus:bg-white focus:ring-4 focus:ring-indigo-100 outline-none transition-all shadow-inner"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                    {busqueda && (
                        <button 
                            onClick={() => setBusqueda("")}
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <X size={18} />
                        </button>
                    )}
                </div>
            </div>

            {/* LISTADO DE CURSOS */}
            <div className="space-y-4">
                {misCursos.length === 0 ? (
                    <div className="bg-white border-2 border-dashed border-gray-200 p-12 rounded-3xl text-center">
                        <AlertCircle className="mx-auto mb-4 text-gray-300" size={48} />
                        <p className="text-gray-500 font-medium">No se encontraron cursos asignados a tu cuenta.</p>
                    </div>
                ) : (
                    misCursos.map((curso) => {
                        const idUnico = `${curso.grado_id}-${curso.paralelo_id}`;
                        const estudiantes = alumnosPorCurso[idUnico] || [];
                        
                        // FILTRO: Se aplica sobre el nombre o la cédula
                        const estudiantesFiltrados = estudiantes.filter(est => {
                            const query = normalizarTexto(busqueda);
                            const nombre = normalizarTexto(est.nombres_apellidos);
                            const cedula = est.cedula || "";
                            return nombre.includes(query) || cedula.includes(query);
                        });

                        // Auto-apertura: Si hay una búsqueda y este curso tiene resultados, lo marcamos visualmente
                        const tieneResultadosBusqueda = busqueda.length > 0 && estudiantesFiltrados.length > 0;
                        const abierto = cursoAbierto === idUnico;

                        return (
                            <div key={idUnico} className={`bg-white rounded-3xl shadow-sm border-2 transition-all duration-300 ${tieneResultadosBusqueda ? 'border-indigo-400 ring-4 ring-indigo-50' : 'border-gray-100'}`}>
                                <button 
                                    onClick={() => toggleCurso(curso.grado_id, curso.paralelo_id)}
                                    className={`w-full flex justify-between items-center p-6 rounded-3xl transition-colors ${abierto ? 'text-indigo-700' : 'hover:bg-gray-50 text-gray-700'}`}
                                >
                                    <div className="flex items-center gap-4">
                                        <div className={`p-3 rounded-2xl ${abierto || tieneResultadosBusqueda ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                            <User size={24} />
                                        </div>
                                        <div className="text-left">
                                            <span className="block font-black text-xl uppercase tracking-tight leading-none">
                                                {curso.curso}
                                            </span>
                                            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">
                                                Paralelo {curso.letra}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        {busqueda && (
                                            <span className={`text-xs font-black px-3 py-1 rounded-full ${estudiantesFiltrados.length > 0 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-400'}`}>
                                                {estudiantesFiltrados.length} encontrados
                                            </span>
                                        )}
                                        <ChevronDown className={`transition-transform duration-500 ${abierto ? 'rotate-180' : ''}`} />
                                    </div>
                                </button>

                                {abierto && (
                                    <div className="p-6 bg-gray-50/50 border-t border-gray-100 rounded-b-3xl">
                                        {cargandoAlumnos && !alumnosPorCurso[idUnico] ? (
                                            <div className="flex flex-col items-center py-12">
                                                <Loader2 className="animate-spin text-indigo-600 mb-4" size={32} />
                                                <p className="text-gray-500 font-medium">Obteniendo lista de estudiantes...</p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                                                {estudiantesFiltrados.length > 0 ? (
                                                    estudiantesFiltrados.map((est) => (
                                                        <div key={est.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all group">
                                                            <div className="flex flex-col items-center text-center mb-5">
                                                                <div className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl flex items-center justify-center font-black text-2xl mb-4 shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform">
                                                                    {est.nombres_apellidos.charAt(0)}
                                                                </div>
                                                                <h3 className="font-black text-gray-800 text-sm uppercase leading-tight min-h-[2.5rem] flex items-center justify-center">
                                                                    {est.nombres_apellidos}
                                                                </h3>
                                                                <p className="text-[11px] bg-gray-100 text-gray-500 px-3 py-1 rounded-full mt-2 font-bold">
                                                                    ID: {est.cedula}
                                                                </p>
                                                            </div>

                                                            <div className="flex flex-col gap-2">
                                                                <button 
                                                                    onClick={() => navigate(`/estudiantes/${est.id}`)}
                                                                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-600 hover:text-white transition-all text-xs font-black uppercase tracking-widest"
                                                                >
                                                                    <Eye size={16} /> Ver Perfil
                                                                </button>
                                                               
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="col-span-full py-16 text-center">
                                                        <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                                            <Search className="text-gray-400" />
                                                        </div>
                                                        <p className="text-gray-500 font-bold italic">No hay coincidencias en este curso.</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        );
                    })
                )}
            </div>
        </div>
    );
};

export default MisCursos;


