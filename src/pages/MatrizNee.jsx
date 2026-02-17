import React, { useEffect, useState } from 'react';
import api from '../api/axios';
import { Loader2, Printer, Search, Users, Eye } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const MatrizNee = () => {
    const [datos, setDatos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [busqueda, setBusqueda] = useState("");
    const [filtroGrado, setFiltroGrado] = useState("TODOS");
    const navigate = useNavigate();

    // Lógica para obtener el año lectivo dinámico
    const hoy = new Date();
    const anioActual = hoy.getFullYear();
    const mesActual = hoy.getMonth() + 1;
    const periodoLectivo = mesActual >= 5 
        ? `${anioActual}-${anioActual + 1}` 
        : `${anioActual - 1}-${anioActual}`;

    useEffect(() => {
        const fetchMatriz = async () => {
            try {
                const response = await api.get('/estudiantes/matriz-general');
                setDatos(response.data);
            } catch (error) {
                console.error("Error al cargar matriz:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchMatriz();
    }, []);

    const datosFiltrados = datos.filter(row => {
        const coincideNombre = row.estudiante_nombre?.toLowerCase().includes(busqueda.toLowerCase());
        const coincideGrado = filtroGrado === "TODOS" || String(row.grado_nee) === filtroGrado;
        return coincideNombre && coincideGrado;
    });

    if (loading) return (
        <div className="flex flex-col justify-center items-center h-64 space-y-4">
            <Loader2 className="w-10 h-10 animate-spin text-indigo-600" />
            <p className="text-gray-500 font-medium">Generando Matriz General...</p>
        </div>
    );

    return (
        <div className="max-w-[100%] mx-auto p-2">
            {/* HERRAMIENTAS - DISEÑO MODERNO (NO PRINT) */}
            <div className="no-print bg-white p-4 rounded-xl shadow-md border border-gray-200 flex flex-col md:flex-row gap-4 items-center justify-between mb-6">
                <div className="flex gap-4 w-full md:w-auto">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input 
                            type="text"
                            placeholder="Buscar estudiante..."
                            className="pl-10 pr-4 py-2 border rounded-lg w-full md:w-64 outline-none focus:ring-2 focus:ring-indigo-500 text-sm transition-all"
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                        />
                    </div>
                    
                </div>
                
                <button 
                    onClick={() => window.print()}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-bold flex items-center shadow-lg transition-transform active:scale-95"
                >
                    <Printer className="w-4 h-4 mr-2" />
                    EXPORTAR A PDF
                </button>
            </div>

            {/* AREA DOCUMENTAL */}
            <div id="documento-imprimible" className="bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden p-1 print:p-0 print:shadow-none print:border-none">
                
                <table className="w-full border border-black text-center mb-0 border-collapse">
                    <tbody>
                        <tr className="bg-white">
                            <td className="border border-black w-[15%] p-2">
                                <div className="flex flex-col items-center justify-center uppercase font-bold text-[8px]">
                                    <div className="w-10 h-10 border border-dashed border-gray-300 flex items-center justify-center mb-1">LOGO</div>
                                    <span>Institución</span>
                                </div>
                            </td>
                            <td className="border border-black w-[70%] p-2 uppercase leading-tight">
                                <h1 className="text-[12px] font-black text-gray-800">Unidad Educativa "Adolfo Valarezo"</h1>
                                <h2 className="text-[10px] font-bold text-gray-600">Departamento de Consejería Estudiantil (DECE)</h2>
                                {/* AQUÍ SE CONTROLA EL AÑO DINÁMICAMENTE */}
                                <h3 className="text-[10px] font-bold underline mt-1 text-indigo-700">Año Lectivo {periodoLectivo}</h3>
                            </td>
                            <td className="border border-black w-[15%] p-2">
                                <div className="uppercase font-extrabold text-[10px] text-indigo-800">DECE</div>
                            </td>
                        </tr>
                    </tbody>
                </table>

                <div className="w-full border-x border-b border-black py-3 bg-indigo-50/30 text-center">
                    <h2 className="text-[11px] font-extrabold uppercase underline text-blue-900 px-4">
                        Matriz de NEE Asociadas y no Asociadas a una Discapacidad / Corte {new Date().toLocaleDateString('es-EC', { day: '2-digit', month: 'long', year: 'numeric' }).toUpperCase()}
                    </h2>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full border-collapse border-x border-b border-black text-[10px]">
                        <thead className="bg-indigo-600 text-white print:bg-white print:text-black uppercase font-bold">
                            <tr>
                                <th className="border border-black p-2 w-8">No.</th>
                                <th className="border border-black p-2 w-48 text-left">Apellidos y Nombres</th>
                                <th className="border border-black p-2 w-14">Edad</th>
                                <th className="border border-black p-2 w-20">Curso / Paralelo</th>
                                <th className="border border-black p-2 w-24 text-[8px]">Parentesco / Condición</th>
                                <th className="border border-black p-2 w-24">Teléfono</th>
                                <th className="border border-black p-2 w-40">Representante Legal</th>
                                <th className="border border-black p-2 w-40">Profesional Responsable</th>
                                <th className="border border-black p-2 w-10">Grado</th>
                                <th className="border border-black p-2 text-[7px] leading-none bg-indigo-700 print:bg-gray-100">
                                    Observación / Competencia Curricular
                                </th>
                                <th className="no-print p-2 w-10">Acción</th>
                            </tr>
                        </thead>
                        <tbody className="uppercase font-medium text-center">
                            {datosFiltrados.map((row, index) => (
                                <tr key={row.id || index} className="hover:bg-indigo-50 transition-colors border-b border-black">
                                    <td className="border border-black p-2 font-bold text-gray-500">{index + 1}.</td>
                                    <td className="border border-black p-2 text-left font-bold text-gray-900">{row.estudiante_nombre}</td>
                                    <td className="border border-black p-2">{row.edad} Años</td>
                                    <td className="border border-black p-2 font-bold text-indigo-700 print:text-black">{row.año_cursa} "{row.paralelo}"</td>
                                    <td className="border border-black p-2 text-[8px] italic text-gray-600">{row.tipo_discapacidad || 'N/A'}</td>
                                    <td className="border border-black p-2 font-mono text-blue-700 print:text-black">{row.telefono}</td>
                                    <td className="border border-black p-2 text-left">{row.representante_legal}</td>
                                    <td className="border border-black p-2 text-left font-bold text-amber-700 print:text-black">{row.profesional_dece}</td>
                                    <td className={`border border-black p-2 font-black ${
                                        String(row.grado_nee) === '3' ? 'text-red-600' : 'text-blue-600'
                                    } print:text-black`}>
                                        {row.grado_nee}
                                    </td>
                                    <td className="border border-black p-2 font-bold italic text-gray-600 text-[8px]">
                                        {row.competencia_curricular || 'ACCESO'}
                                    </td>
                                    <td className="no-print p-2">
                                        <button 
                                            onClick={() => navigate(`/estudiantes/${row.id}`)}
                                            className="p-1.5 bg-indigo-100 text-indigo-600 rounded-md hover:bg-indigo-600 hover:text-white transition-all"
                                        >
                                            <Eye size={14} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="mt-16 mb-8 flex flex-col items-center uppercase font-bold text-[10px]">
                    <p className="mb-20 text-gray-700">REALIZADO POR:</p>
                    <div className="text-center">
                        <div className="w-64 border-t-2 border-black mb-2"></div>
                        <p className="text-gray-900">EQUIPO DECE</p>
                        <p className="text-gray-600 font-normal">Unidad Educativa "Adolfo Valarezo"</p>
                    </div>
                </div>
            </div>

            <style dangerouslySetInnerHTML={{ __html: `
                @media print {

                body * {
                    visibility: hidden;
                }

                #documento-imprimible,
                #documento-imprimible * {
                    visibility: visible;
                }

                #documento-imprimible {
                    position: absolute;
                    left: 0;
                    top: 0;
                    width: 100%;
                }

                .no-print {
                    display: none !important;
                }

                @page {
                    size: landscape;
                    margin: 1cm;
                }
                }
            `}} />

        </div>
    );
};

export default MatrizNee;




