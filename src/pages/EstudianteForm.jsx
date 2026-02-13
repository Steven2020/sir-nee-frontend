import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from '../api/axios'; 

const API_URL = '/estudiantes/registro';
const API_NIVELES = '/niveles';
const API_REPRESENTANTES = '/representantes';

const EstudianteForm = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [showResumen, setShowResumen] = useState(false);

    const [showNeeModal, setShowNeeModal] = useState(false);
    const [nuevaNee, setNuevaNee] = useState({ nombre: '', descripcion: '' });

    const [grados, setGrados] = useState([]);
    const [paralelos, setParalelos] = useState([]);
    const [neeTipos, setNeeTipos] = useState([]);

    const opcionesGradoAdaptacion = [
        "Grado 1", "Grado 2", "Grado 3", 
        "Temporal 1", "Temporal 2", "Temporal 3"
    ];

    const [estudianteData, setEstudianteData] = useState({
        cedula: '', nombres_apellidos: '', fecha_nacimiento: '', sexo: '', nacionalidad: 'Ecuatoriana',
        grado_academico_id: '', paralelo_id: '',
    });

    const [representanteData, setRepresentanteData] = useState({
        cedula: '', nombres_apellidos: '', telefono_celular: '', telefono_fijo: '',
        email: '', direccion: '', nacionalidad: 'Ecuatoriana', tipo_relacion: 'Padre',
    });

    const [neeData, setNeeData] = useState({
        nee_tipo_id: '', 
        grado_nivel_nee: [], 
        competencia_curricular: '', 
        apoyo_ajustes_requeridos: '', 
        observaciones_dece: '', 
    });
    
    const [listaNee, setListaNee] = useState([]);

    const [seguimientoData, setSeguimientoData] = useState({
        hallazgos_observaciones: '',
        acuerdos_compromisos: '',
        proxima_cita: '' 
    });

    const [buscandoRep, setBuscandoRep] = useState(false);
    const [msgRep, setMsgRep] = useState({ texto: '', tipo: '' });

    useEffect(() => {
        const fetchCatalogos = async () => {
            try {
                const [gradosRes, paralelosRes, neeRes] = await Promise.all([
                    axios.get(`${API_NIVELES}/grados`),
                    axios.get(`${API_NIVELES}/paralelos`),
                    axios.get("/nee")
                ]);
                setGrados(gradosRes.data);
                setParalelos(paralelosRes.data);
                setNeeTipos(neeRes.data);
            } catch (err) {
                console.error(err);
                setError('Error al cargar catálogos.');
            }
        };
        fetchCatalogos();
    }, []);

    const handleCrearNuevaNee = async () => {
        if (!nuevaNee.nombre) return alert("El nombre es obligatorio");
        
        try {
            const res = await axios.post("/nee", { 
                nombre: nuevaNee.nombre, 
                descripcion: nuevaNee.descripcion,
                requiere_documento_medico: false 
            });

            const objetoNee = res.data.nee || res.data;

            if (objetoNee && objetoNee.id) {
                setNeeTipos(prev => [...prev, objetoNee]);
                setNeeData(prev => ({ 
                    ...prev, 
                    nee_tipo_id: objetoNee.id.toString() 
                }));
                setShowNeeModal(false);
                setNuevaNee({ nombre: '', descripcion: '' });
                alert("Tipo de NEE creado y seleccionado correctamente.");
            } else {
                alert("La NEE se creó, pero por favor selecciónela manualmente de la lista.");
                setShowNeeModal(false);
            }
        } catch (err) {
            alert("Error: No se pudo crear la NEE.");
        }
    };

    const toggleGrado = (grado) => {
        setNeeData(prev => {
            const actual = prev.grado_nivel_nee;
            const nuevo = actual.includes(grado) ? actual.filter(g => g !== grado) : [...actual, grado];
            return { ...prev, grado_nivel_nee: nuevo };
        });
    };

    const buscarRepresentante = async () => {
        if (!representanteData.cedula) return;
        setBuscandoRep(true);
        setMsgRep({ texto: 'Buscando...', tipo: 'info' });
        try {
            const res = await axios.get(`${API_REPRESENTANTES}/${representanteData.cedula}`);
            if (res.data) {
                setRepresentanteData({
                    ...representanteData,
                    nombres_apellidos: res.data.nombres_apellidos || '',
                    telefono_celular: res.data.telefono_celular || '',
                    telefono_fijo: res.data.telefono_fijo || '',
                    email: res.data.email || '',
                    direccion: res.data.direccion || '',
                    nacionalidad: res.data.nacionalidad || 'Ecuatoriana',
                });
                setMsgRep({ texto: '✔ Registrado - Datos cargados', tipo: 'success' });
            }
        } catch (err) {
            setMsgRep({ texto: 'ℹ No encontrado, completar datos', tipo: 'new' });
        } finally {
            setBuscandoRep(false);
        }
    };

    const agregarNee = () => {
        if (!neeData.nee_tipo_id || neeData.grado_nivel_nee.length === 0 || !neeData.apoyo_ajustes_requeridos) {
            return alert("Faltan campos: Selecciona Grado, Tipo y Apoyos.");
        }

        // Validación de duplicados para no agregar el mismo tipo dos veces
        const yaExiste = listaNee.find(n => n.nee_tipo_id === neeData.nee_tipo_id);
        if (yaExiste) return alert("Este tipo de NEE ya está en la lista del estudiante.");

        const itemParaLista = {
            ...neeData,
            grado_nivel_nee: neeData.grado_nivel_nee.join(', ')
        };
        setListaNee([...listaNee, itemParaLista]);
        
        // Limpiar campos para la siguiente NEE
        setNeeData({ 
            ...neeData, 
            nee_tipo_id: '',
            grado_nivel_nee: [], 
            competencia_curricular: '', 
            apoyo_ajustes_requeridos: '', 
            observaciones_dece: '' 
        });
    };

    const handleSubmit = async () => {
    // --- VALIDACIÓN MANUAL ANTES DE ENVIAR ---
    const errores = [];
    if (!estudianteData.cedula) errores.push("Cédula del estudiante");
    if (!estudianteData.nombres_apellidos) errores.push("Nombres del estudiante");
    if (!estudianteData.fecha_nacimiento) errores.push("Fecha de nacimiento");
    if (!estudianteData.grado_academico_id) errores.push("Grado académico");
    if (!estudianteData.paralelo_id) errores.push("Paralelo");
    if (!representanteData.cedula) errores.push("Cédula del representante");

    if (errores.length > 0) {
        setError(`Faltan campos obligatorios: ${errores.join(", ")}.`);
        setLoading(false);
        setShowResumen(false); // Cerramos el resumen para que vea el error arriba
        return; // DETENEMOS EL ENVÍO
    }
    // -----------------------------------------

    setLoading(true);
    setError(null);
    
    const payload = {
        estudiante: {
            ...estudianteData,
            grado_academico_id: parseInt(estudianteData.grado_academico_id),
            paralelo_id: parseInt(estudianteData.paralelo_id)
        },
        representante: { ...representanteData },
        nee: listaNee.map(n => ({
            nee_tipo_id: parseInt(n.nee_tipo_id),
            grado_nivel_nee: n.grado_nivel_nee,
            competencia_curricular: n.competencia_curricular,
            apoyo_ajustes_requeridos: n.apoyo_ajustes_requeridos,
            observaciones_iniciales: n.observaciones_dece 
        })),
        seguimiento: seguimientoData
    };

    try {
        await axios.post(API_URL, payload);
        setSuccess('¡Registro completado!');
        setTimeout(() => navigate('/mis-cursos'), 2000); // Sugerencia: volver a la lista
    } catch (err) {
        // Si el backend SI devuelve un error controlado, lo mostramos
        const mensajeServidor = err.response?.data?.message || err.response?.data?.error;
        setError(mensajeServidor || 'Error crítico en el servidor. Revisa los datos ingresados.');
    } finally {
        setLoading(false);
        setShowResumen(false);
    }
};

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-10 font-sans">
            <div className="max-w-6xl mx-auto bg-white shadow-2xl rounded-[2rem] overflow-hidden border border-gray-100">
                <div className="bg-indigo-950 p-8 text-white text-center">
                    <h1 className="text-2xl font-black tracking-widest uppercase">Sistema de Registro Pedagógico</h1>
                    <div className="flex justify-center gap-3 mt-4">
                        {[1, 2, 3].map(i => (
                            <div key={i} className={`h-1.5 w-12 rounded-full transition-all ${step >= i ? 'bg-yellow-400' : 'bg-indigo-800'}`} />
                        ))}
                    </div>
                </div>

                <div className="p-8">
                    {error && <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 border-l-4 border-red-500 font-bold text-sm">{error}</div>}
                    {success && <div className="bg-green-50 text-green-600 p-4 rounded-xl mb-6 border-l-4 border-green-500 font-bold text-sm">{success}</div>}
                    
                    {step === 1 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fadeIn">
                            <h2 className="col-span-full font-black text-indigo-900 uppercase text-xs tracking-widest border-b pb-4 mb-2">1. Datos del Estudiante</h2>
                            <InputField label="Número de Cédula" value={estudianteData.cedula} onChange={(e)=>setEstudianteData({...estudianteData, cedula: e.target.value})} />
                            <InputField label="Nombres y Apellidos" value={estudianteData.nombres_apellidos} onChange={(e)=>setEstudianteData({...estudianteData, nombres_apellidos: e.target.value})} />
                            <InputField label="Nacionalidad" value={estudianteData.nacionalidad} onChange={(e)=>setEstudianteData({...estudianteData, nacionalidad: e.target.value})} />
                            <InputField label="Fecha de Nacimiento" type="date" value={estudianteData.fecha_nacimiento} onChange={(e)=>setEstudianteData({...estudianteData, fecha_nacimiento: e.target.value})} />
                            <SelectField label="Grado Académico" value={estudianteData.grado_academico_id} onChange={(e)=>setEstudianteData({...estudianteData, grado_academico_id: e.target.value})} options={grados.map(g=>({v:g.id, l:g.curso}))} />
                            <SelectField label="Paralelo" value={estudianteData.paralelo_id} onChange={(e)=>setEstudianteData({...estudianteData, paralelo_id: e.target.value})} options={paralelos.map(p=>({v:p.id, l:p.letra}))} />
                            <SelectField label="Género" value={estudianteData.sexo} onChange={(e)=>setEstudianteData({...estudianteData, sexo: e.target.value})} options={[{v:'M', l:'Masculino'}, {v:'F', l:'Femenino'}]} />
                        </div>
                    )}

                    {step === 2 && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fadeIn">
                            <h2 className="col-span-full font-black text-indigo-900 uppercase text-xs tracking-widest border-b pb-4 mb-2">2. Datos del Representante</h2>
                            <div className="relative">
                                <InputField label="Cédula Representante" value={representanteData.cedula} onChange={(e)=>setRepresentanteData({...representanteData, cedula: e.target.value})} />
                                <button type="button" onClick={buscarRepresentante} disabled={buscandoRep} className="absolute right-2 top-8 bg-indigo-600 text-white p-2 rounded-lg hover:bg-black transition-all">
                                    {buscandoRep ? '...' : '🔍'}
                                </button>
                                {msgRep.texto && <p className={`text-[9px] mt-1 font-bold uppercase ${msgRep.tipo === 'success' ? 'text-green-500' : 'text-indigo-500'}`}>{msgRep.texto}</p>}
                            </div>
                            <InputField label="Nombre Completo" value={representanteData.nombres_apellidos} onChange={(e)=>setRepresentanteData({...representanteData, nombres_apellidos: e.target.value})} />
                            <InputField label="Nacionalidad" value={representanteData.nacionalidad} onChange={(e)=>setRepresentanteData({...representanteData, nacionalidad: e.target.value})} />
                            <SelectField label="Parentesco" value={representanteData.tipo_relacion} onChange={(e)=>setRepresentanteData({...representanteData, tipo_relacion: e.target.value})} options={[{v:'Padre', l:'Padre'}, {v:'Madre', l:'Madre'}, {v:'Tutor', l:'Tutor'}]} />
                            <InputField label="Teléfono Celular" value={representanteData.telefono_celular} onChange={(e)=>setRepresentanteData({...representanteData, telefono_celular: e.target.value})} />
                            <InputField label="Correo Electrónico" value={representanteData.email} onChange={(e)=>setRepresentanteData({...representanteData, email: e.target.value})} />
                            <div className="md:col-span-3">
                                <InputField label="Dirección de Domicilio" value={representanteData.direccion} onChange={(e)=>setRepresentanteData({...representanteData, direccion: e.target.value})} />
                            </div>
                        </div>
                    )}

                    {step === 3 && (
                        <div className="space-y-10 animate-fadeIn">
                            <div className="bg-indigo-50/50 p-8 rounded-[2rem] border border-indigo-100">
                                <h2 className="font-black text-indigo-900 mb-8 text-center uppercase text-xs tracking-[0.2em]">Configuración de Necesidades (NEE)</h2>
                                <div className="flex flex-col gap-6 mb-8">
                                    <div className="flex items-end gap-3 w-full">
                                        <button type="button" onClick={() => setShowNeeModal(true)} className="bg-indigo-600 text-white w-14 h-[52px] rounded-xl font-black text-2xl hover:bg-black transition-all shadow-md flex items-center justify-center mb-0.5">+</button>
                                        <div className="flex-1">
                                            <SelectField label="Tipo de Discapacidad / Necesidad" value={neeData.nee_tipo_id} onChange={(e)=>setNeeData({...neeData, nee_tipo_id: e.target.value})} options={neeTipos.map(t=>({v:t.id, l:t.nombre}))} />
                                        </div>
                                    </div>
                                    <div className="w-full">
                                        <InputField label="Competencia Curricular" placeholder="Ej: 4to de EGB" value={neeData.competencia_curricular} onChange={(e)=>setNeeData({...neeData, competencia_curricular: e.target.value})} />
                                    </div>
                                </div>
                                <div className="mb-10">
                                    <label className="text-[10px] font-black text-gray-400 mb-4 uppercase tracking-widest block text-center">Grado(s) de Adaptación Aplicados</label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                                        {opcionesGradoAdaptacion.map((grado) => (
                                            <div key={grado} onClick={() => toggleGrado(grado)} className={`cursor-pointer py-3.5 px-2 rounded-2xl border-2 text-center text-[11px] font-black transition-all duration-300 shadow-sm ${neeData.grado_nivel_nee.includes(grado) ? 'border-indigo-600 bg-indigo-600 text-white shadow-indigo-200' : 'border-white bg-white text-gray-400 hover:border-indigo-200'}`}>{grado}</div>
                                        ))}
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                                    <InputField label="Observaciones Iniciales (Especificar Subtipo)" placeholder="Ej: TDAH Predominante Inatento..." value={neeData.observaciones_dece} onChange={(e)=>setNeeData({...neeData, observaciones_dece: e.target.value})} />
                                    <InputField label="Apoyos y Ajustes Necesarios" placeholder="Describa los apoyos..." value={neeData.apoyo_ajustes_requeridos} onChange={(e)=>setNeeData({...neeData, apoyo_ajustes_requeridos: e.target.value})} />
                                </div>
                                <div className="flex justify-center">
                                    <button type="button" onClick={agregarNee} className="bg-indigo-900 text-white h-[48px] px-10 rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-black transition-all shadow-lg mb-1">+ Añadir NEE</button>
                                </div>

                                {/* LISTA DE NEE CORREGIDA */}
                                {listaNee.length > 0 && (
                                    <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-indigo-100 pt-8">
                                        {listaNee.map((n, i) => (
                                            <div key={i} className="bg-white border border-indigo-100 px-5 py-4 rounded-2xl shadow-md relative group">
                                                <div className="flex justify-between items-start mb-2">
                                                    <span className="bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-tighter">
                                                        {n.grado_nivel_nee}
                                                    </span>
                                                    <button type="button" onClick={()=>setListaNee(listaNee.filter((_, idx)=>idx!==i))} className="text-red-300 hover:text-red-600 transition-colors">
                                                        <span className="text-lg">✕</span>
                                                    </button>
                                                </div>
                                                <h4 className="text-indigo-950 font-black text-sm uppercase truncate">
                                                    {neeTipos.find(t=>t.id == n.nee_tipo_id)?.nombre}
                                                </h4>
                                                <p className="text-gray-500 text-[11px] mt-1 italic line-clamp-2">
                                                    {n.observaciones_dece || "Sin observaciones específicas"}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            
                            <div className="bg-white p-8 rounded-[2rem] border border-gray-100 shadow-inner">
                                <h2 className="font-black text-gray-400 mb-8 uppercase text-center text-[10px] tracking-widest">Seguimiento Inicial</h2>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="md:col-span-2">
                                        <label className="text-[10px] font-black text-gray-400 mb-3 uppercase block ml-1">Hallazgos y Observaciones Generales</label>
                                        <textarea className="w-full border-none bg-gray-50 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" rows="4" value={seguimientoData.hallazgos_observaciones} onChange={(e)=>setSeguimientoData({...seguimientoData, hallazgos_observaciones: e.target.value})} />
                                    </div>
                                    <div className="flex flex-col">
                                        <label className="text-[10px] font-black text-gray-400 mb-3 uppercase block ml-1">Acuerdos y Compromisos</label>
                                        <textarea className="w-full border-none bg-gray-50 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all" rows="2" value={seguimientoData.acuerdos_compromisos} onChange={(e)=>setSeguimientoData({...seguimientoData, acuerdos_compromisos: e.target.value})} />
                                    </div>
                                    <InputField label="Próxima Cita" type="date" value={seguimientoData.proxima_cita} onChange={(e)=>setSeguimientoData({...seguimientoData, proxima_cita: e.target.value})} />
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="flex justify-between mt-16 pt-8 border-t border-gray-100">
                        <button type="button" onClick={() => setStep(step - 1)} disabled={step === 1} className={`px-10 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${step === 1 ? 'invisible' : 'bg-gray-100 text-gray-400 hover:bg-gray-200'}`}>Atrás</button>
                        {step < 3 ? (
                            <button type="button" onClick={() => setStep(step + 1)} className="bg-indigo-900 text-white px-12 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-black shadow-xl transition-all">Siguiente</button>
                        ) : (
                            <button type="button" onClick={() => setShowResumen(true)} disabled={listaNee.length === 0 || !seguimientoData.hallazgos_observaciones} className="bg-indigo-600 text-white px-12 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-indigo-800 shadow-xl transition-all">Finalizar Registro</button>
                        )}
                    </div>
                </div>
            </div>

            {showNeeModal && (
                <div className="fixed inset-0 bg-indigo-950/80 backdrop-blur-sm flex items-center justify-center z-[110] p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="bg-indigo-900 p-7 text-white text-center">
                            <h3 className="font-black uppercase text-[10px] tracking-widest">Nueva Necesidad Educativa</h3>
                        </div>
                        <div className="p-10 space-y-6">
                            <InputField label="Nombre de la NEE" placeholder="Ej: Discapacidad Auditiva" value={nuevaNee.nombre} onChange={(e) => setNuevaNee({...nuevaNee, nombre: e.target.value})} />
                            <div className="flex flex-col">
                                <label className="text-[10px] font-black text-gray-400 mb-3 uppercase tracking-widest ml-1">Descripción</label>
                                <textarea className="bg-gray-50 border-none p-4 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium" rows="4" value={nuevaNee.descripcion} onChange={(e) => setNuevaNee({...nuevaNee, descripcion: e.target.value})} />
                            </div>
                            <div className="flex gap-4 mt-6">
                                <button type="button" onClick={() => setShowNeeModal(false)} className="flex-1 py-4 bg-gray-100 text-gray-400 rounded-2xl font-black text-[10px] uppercase hover:bg-gray-200">Cancelar</button>
                                <button type="button" onClick={handleCrearNuevaNee} className="flex-1 py-4 bg-indigo-600 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg hover:bg-indigo-700">Guardar NEE</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {showResumen && (
                <div className="fixed inset-0 bg-indigo-950/60 backdrop-blur-md flex items-center justify-center z-[120] p-4">
                    <div className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-3xl overflow-hidden">
                        <div className="bg-indigo-900 p-7 text-white text-center">
                            <h3 className="font-black uppercase tracking-[0.2em] text-[10px]">Verificación de Datos</h3>
                        </div>
                        <div className="p-10 space-y-5">
                            <div className="flex justify-between border-b border-gray-100 pb-3 items-center"><span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Estudiante</span><span className="text-sm font-black text-indigo-900">{estudianteData.nombres_apellidos}</span></div>
                            <div className="flex justify-between border-b border-gray-100 pb-3 items-center"><span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Representante</span><span className="text-sm font-black text-indigo-900">{representanteData.nombres_apellidos}</span></div>
                            <div className="pt-2">
                                <p className="text-[10px] text-gray-400 font-bold uppercase mb-4 tracking-widest">NEE Registradas ({listaNee.length})</p>
                                <div className="space-y-2 max-h-40 overflow-y-auto pr-2">
                                    {listaNee.map((n, i) => (
                                        <div key={i} className="text-[11px] font-bold bg-indigo-50/50 p-3 rounded-xl border border-indigo-100 text-indigo-800 flex justify-between">
                                            <span>{neeTipos.find(t=>t.id == n.nee_tipo_id)?.nombre}</span>
                                            <span className="text-indigo-400 font-black">{n.grado_nivel_nee}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="p-8 bg-gray-50 flex gap-4">
                            <button type="button" onClick={() => setShowResumen(false)} className="flex-1 py-4 bg-white text-gray-400 rounded-2xl font-black text-[10px] uppercase border border-gray-200 hover:bg-gray-100">Corregir</button>
                            <button type="button" onClick={handleSubmit} disabled={loading} className="flex-1 py-4 bg-green-600 text-white rounded-2xl font-black text-[10px] uppercase shadow-lg hover:bg-green-700">{loading ? 'Enviando...' : 'Confirmar y Guardar'}</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const InputField = ({ label, ...props }) => (
    <div className="flex flex-col w-full group">
        <label className="text-[10px] font-black text-gray-400 mb-2.5 uppercase tracking-widest ml-1 group-focus-within:text-indigo-600">{label}</label>
        <input {...props} className="bg-gray-50 border-none p-4 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm font-medium placeholder-gray-300" />
    </div>
);

const SelectField = ({ label, options, ...props }) => (
    <div className="flex flex-col w-full group">
        <label className="text-[10px] font-black text-gray-400 mb-2.5 uppercase tracking-widest ml-1 group-focus-within:text-indigo-600">{label}</label>
        <select {...props} className="bg-gray-50 border-none p-4 rounded-2xl text-sm outline-none focus:ring-2 focus:ring-indigo-500 transition-all shadow-sm cursor-pointer font-medium appearance-none">
            <option value="">Seleccione...</option>
            {options.map((o) => (
                <option key={o.v} value={o.v}>{o.l}</option>
            ))}
        </select>
    </div>
);

export default EstudianteForm;






