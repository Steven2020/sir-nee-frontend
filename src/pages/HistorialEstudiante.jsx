import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import axios from "axios"; 
import {
  Plus, User, Edit3, Calendar, ClipboardList,
  AlertCircle, Phone, Home, Printer, ShieldCheck, Mail, MapPin, Globe, BookmarkCheck
} from "lucide-react";
import ModalSeguimiento from "../components/ModalSeguimiento";
import ModalEditarEstudiante from "../components/ModalEditarEstudiante";
import ModalEditarRepresentante from "../components/ModalEditarRepresentante";
import ModalEditarNEE from "../components/ModalEditarNEE";

const API_CASOS = "http://localhost:3000/api/casos";
const API_PSICO = "http://localhost:3000/api/psicopedagogos";

export default function HistorialEstudiante() {
  const { id: estudianteId } = useParams();
  const [estudiante, setEstudiante] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [mostrarNuevo, setMostrarNuevo] = useState(false);
  const [editarSeguimiento, setEditarSeguimiento] = useState(null);

  const [mostrarEditarEst, setMostrarEditarEst] = useState(false);
  const [mostrarEditarRep, setMostrarEditarRep] = useState(false);
  const [mostrarEditarNEE, setMostrarEditarNEE] = useState(false);

  const token = localStorage.getItem("token");

  // CONFIGURACIÓN DE AXIOS PARA LAS RUTAS
  const cargarEstudiante = async () => {
    try {
      const res = await axios.get(`${API_PSICO}/estudiantes/${estudianteId}/expediente`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setEstudiante(res.data);
    } catch (err) { 
      console.error("Error al cargar expediente", err); 
    }
  };

  const cargarHistorial = async () => {
    try {
      const res = await axios.get(`${API_CASOS}/estudiantes/${estudianteId}/historial`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistorial(res.data);
    } catch (err) { 
      console.error("Error al cargar historial", err); 
    }
  };

  useEffect(() => {
    if (estudianteId) {
      cargarEstudiante();
      cargarHistorial();
    }
  }, [estudianteId]);

  const calcularEdad = (fecha) => {
    if (!fecha) return "0";
    const hoy = new Date();
    const cumple = new Date(fecha);
    let edad = hoy.getFullYear() - cumple.getFullYear();
    const m = hoy.getMonth() - cumple.getMonth();
    if (m < 0 || (m === 0 && hoy.getDate() < cumple.getDate())) edad--;
    return edad;
  };

  const formatearNacionalidad = (nac) => {
    if (!nac) return "ECUATORIANA";
    return nac.toUpperCase();
  };

  return (
    <div className="max-w-6xl mx-auto p-6 print:p-0 space-y-8 bg-gray-50 min-h-screen font-sans">

      {/* HEADER */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-200 pb-6">
        <div>
          <h1 className="text-2xl font-black uppercase text-slate-900 flex items-center gap-3 tracking-tight">
            <div className="bg-indigo-600 p-2 rounded-lg text-white print:bg-black">
              <ClipboardList size={24} />
            </div>
            Expediente Estudiantil
          </h1>
          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mt-1">
            Unidad Educativa • Departamento DECE
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="no-print bg-slate-900 hover:bg-slate-800 text-white text-[10px] px-6 py-3 rounded-xl flex items-center gap-2 font-black shadow-lg transition-all active:scale-95 uppercase tracking-widest"
        >
          <Printer size={16} /> Imprimir Archivo
        </button>
      </div>

      <div id="expediente-imprimible" className="space-y-8">
        {estudiante && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 print:grid-cols-2">
            
            {/* IDENTIDAD */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
              <button onClick={() => setMostrarEditarEst(true)} className="no-print absolute top-4 right-4 text-gray-400 hover:text-indigo-600 transition-colors">
                <Edit3 size={18} />
              </button>
              <div className="bg-slate-900 text-white p-4 flex items-center gap-2 print:bg-black">
                <User size={16} className="text-indigo-400 print:text-white" />
                <h3 className="font-bold text-[10px] uppercase tracking-widest">Ficha de Identidad</h3>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Nombres y Apellidos</label>
                  <p className="font-black text-xl text-slate-900 uppercase">{estudiante.nombres_apellidos}</p>
                </div>
                <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-50">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Cédula / ID</label>
                    <p className="font-bold text-gray-700 text-sm">{estudiante.cedula}</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Edad Actual</label>
                    <p className="font-bold text-gray-700 text-sm">{calcularEdad(estudiante.fecha_nacimiento)} AÑOS</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Nacionalidad</label>
                    <p className="font-bold text-gray-700 text-sm">{formatearNacionalidad(estudiante.nacionalidad)}</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase">Género</label>
                    <p className="font-bold text-gray-700 text-sm uppercase">{estudiante.sexo === 'M' ? 'Masculino' : 'Femenino'}</p>
                  </div>
                </div>
                <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100 flex justify-between items-center print:bg-white print:border-black">
                  <div>
                    <label className="text-[9px] font-bold text-indigo-400 uppercase">Curso y Paralelo</label>
                    <p className="font-black text-indigo-900 text-base uppercase">{estudiante.curso} "{estudiante.paralelo}"</p>
                  </div>
                  <div className="text-right">
                    <label className="text-[9px] font-bold text-indigo-400 uppercase">Carnet UDAI</label>
                    <p className={`font-black text-sm ${estudiante.tiene_udai ? 'text-green-600' : 'text-red-500'}`}>
                      {estudiante.tiene_udai ? 'SÍ' : 'NO'}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* REPRESENTANTE */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden relative">
              <button onClick={() => setMostrarEditarRep(true)} className="no-print absolute top-4 right-4 text-gray-400 hover:text-indigo-600 transition-colors">
                <Edit3 size={18} />
              </button>
              <div className="bg-slate-900 text-white p-4 flex items-center gap-2 print:bg-black">
                <ShieldCheck size={16} className="text-indigo-400 print:text-white" />
                <h3 className="font-bold text-[10px] uppercase tracking-widest">Tutor / Representante</h3>
              </div>
              <div className="p-6 space-y-6">
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Nombre del Responsable</label>
                  <p className="font-black text-lg text-slate-900 uppercase">{estudiante.representante_legal || "PENDIENTE"}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase italic">Identificación</label>
                    <p className="text-sm font-bold text-gray-700">{estudiante.representante_cedula || "S/N"}</p>
                  </div>
                  <div>
                    <label className="text-[9px] font-bold text-gray-400 uppercase italic">Teléfono</label>
                    <p className="text-sm font-bold text-gray-700">{estudiante.telefono || "S/N"}</p>
                  </div>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Correo Electrónico</label>
                  <p className="text-sm font-bold text-indigo-600 print:text-black">{estudiante.email_representante || "S/N"}</p>
                </div>
                <div>
                  <label className="text-[9px] font-bold text-gray-400 uppercase">Ubicación Domiciliaria</label>
                  <p className="text-[11px] font-medium text-gray-600 uppercase leading-relaxed italic border-l-2 border-indigo-200 pl-3">
                    {estudiante.direccion_representante || "SIN DIRECCIÓN REGISTRADA"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* NEE */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden relative">
          <button onClick={() => setMostrarEditarNEE(true)} className="no-print absolute top-4 right-4 text-gray-400 hover:text-amber-600 transition-colors">
            <Edit3 size={18} />
          </button>
          <div className="bg-amber-600 text-white p-4 flex items-center gap-2 print:bg-black">
            <AlertCircle size={16} />
            <h3 className="font-bold text-[10px] uppercase tracking-widest">Necesidades Educativas Específicas</h3>
          </div>
          <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-amber-50 p-4 rounded-xl border border-amber-100 print:bg-white print:border-black">
              <label className="text-[9px] font-black text-amber-800 uppercase mb-1 block">Diagnóstico Principal</label>
              <p className="text-sm font-black text-amber-950 uppercase">{estudiante?.tipo_nee || "ORDINARIO"}</p>
            </div>
            <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase">Competencia Curricular</label>
                <p className="text-[11px] text-gray-700 leading-relaxed mt-1">{estudiante?.competencia_curricular || "No definido."}</p>
              </div>
              <div>
                <label className="text-[9px] font-bold text-gray-400 uppercase">Apoyos y Ajustes</label>
                <p className="text-[11px] text-gray-700 leading-relaxed mt-1">{estudiante?.apoyo_ajustes_requeridos || "Sin ajustes."}</p>
              </div>
            </div>
          </div>
        </div>

        {/* BITACORA */}
        <div className="space-y-4 pt-4">
          <div className="flex justify-between items-center">
            <h3 className="font-black text-slate-900 uppercase text-sm tracking-widest flex items-center gap-2">
              <BookmarkCheck size={20} className="text-indigo-600" /> Bitácora de Casos
            </h3>
            <button
              onClick={() => setMostrarNuevo(true)}
              className="no-print bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-[10px] font-black flex items-center gap-2 shadow-md transition-all active:scale-95 uppercase"
            >
              <Plus size={16} /> Nuevo Registro
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-1">
            {historial.length > 0 ? historial.map((h) => (
              <div key={h.id} className="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow print:break-inside-avoid">
                <div className="bg-gray-50/50 px-4 py-3 border-b border-gray-100 flex justify-between items-center print:bg-white print:border-black">
                  <div>
                    <p className="font-black text-[10px] text-slate-900 uppercase">{h.tipo_intervencion}</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase">{new Date(h.fecha_intervencion).toLocaleDateString("es-EC")}</p>
                  </div>
                  <span className="text-[8px] font-black px-2 py-1 bg-white border border-gray-200 rounded uppercase text-gray-500">
                    {h.estado_caso}
                  </span>
                </div>
                <div className="p-4 space-y-4">
                  <p className="text-[11px] text-gray-700 leading-snug">{h.hallazgos_observaciones}</p>
                  {h.acuerdos_compromisos && (
                    <div className="bg-slate-50 p-3 rounded-lg border-l-4 border-indigo-500 print:bg-white">
                      <p className="text-[9px] font-black text-indigo-600 uppercase mb-1">Acuerdos:</p>
                      <p className="text-[10px] italic text-gray-600">"{h.acuerdos_compromisos}"</p>
                    </div>
                  )}
                </div>
                <div className="px-4 py-2 border-t border-gray-50 flex justify-between items-center">
                  <p className="text-[8px] font-bold text-gray-400 uppercase">Resp: {h.profesional_nombre || "DECE"}</p>
                  <button onClick={() => setEditarSeguimiento(h)} className="no-print text-indigo-600 hover:underline text-[9px] font-black uppercase">Editar</button>
                </div>
              </div>
            )) : (
              <div className="col-span-full py-16 text-center border-2 border-dashed border-gray-200 rounded-3xl">
                <p className="text-gray-300 font-black text-xs uppercase tracking-widest">Sin intervenciones registradas</p>
              </div>
            )}
          </div>
        </div>

        <div className="zona-firma-final hidden print:flex flex-col items-center mt-20">
          <div className="linea-firma">
            <p className="font-black text-[10px] uppercase text-black">
              {estudiante?.profesional_dece || "PROFESIONAL DECE"}
            </p>
            <p className="text-[8px] font-bold uppercase text-gray-600">
              Firma y Sello de Responsabilidad
            </p>
          </div>
        </div>
      </div>

      {/* MODALES */}
      {mostrarEditarEst && estudiante && (
        <ModalEditarEstudiante estudiante={estudiante} onClose={() => setMostrarEditarEst(false)} onGuardado={cargarEstudiante} />
      )}
      {mostrarEditarRep && estudiante && (
        <ModalEditarRepresentante estudiante={estudiante} onClose={() => setMostrarEditarRep(false)} onGuardado={cargarEstudiante} />
      )}
      {mostrarEditarNEE && estudiante && (
        <ModalEditarNEE estudiante={estudiante} onClose={() => setMostrarEditarNEE(false)} onGuardado={cargarEstudiante} />
      )}
      {mostrarNuevo && (
        <ModalSeguimiento estudianteId={estudianteId} onClose={() => setMostrarNuevo(false)} onGuardado={cargarHistorial} />
      )}
      {editarSeguimiento && (
        <ModalSeguimiento seguimiento={editarSeguimiento} onClose={() => setEditarSeguimiento(null)} onGuardado={cargarHistorial} />
      )}

      {/* CSS PARA IMPRESIÓN */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @media print {
          body * { visibility: hidden; }
          #expediente-imprimible, #expediente-imprimible * { visibility: visible; }
          #expediente-imprimible { position: absolute; left: 0; top: 0; width: 100%; background: white !important; }
          .space-y-4.pt-4 { page-break-before: always; margin-top: 2cm; }
          .zona-firma-final { display: flex !important; margin-top: 4cm !important; break-inside: avoid; }
          .linea-firma { border-top: 2px solid black !important; width: 250px; text-align: center; padding-top: 10px; }
          .no-print, button, nav, aside { display: none !important; }
        }
      `}} />
    </div>
  );
}




