import React, { useState } from "react";
import { X, Calendar, FileText, Trash2, Clock, Loader2 } from "lucide-react";
import api from "../api/axios"; // Importamos tu instancia de Axios

export default function ModalSeguimiento({ estudianteId, seguimiento, onClose, onGuardado }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [modoAnulacion, setModoAnulacion] = useState(false);

  // 1. Estado inicial
  const [form, setForm] = useState({
    tipo_intervencion: seguimiento?.tipo_intervencion || "",
    hallazgos_observaciones: seguimiento?.hallazgos_observaciones || "",
    acuerdos_compromisos: seguimiento?.acuerdos_compromisos || "",
    usar_proxima_cita: seguimiento?.proxima_cita ? true : false,
    proxima_cita: seguimiento?.proxima_cita ? seguimiento.proxima_cita.split("T")[0] : "",
    estado_caso: seguimiento?.estado_caso || "ABIERTO",
    justificacion: "" 
  });

  // 2. Lógica de Control de Tiempo
  const fechaCreacion = seguimiento?.createdAt ? new Date(seguimiento.createdAt) : new Date();
  const horasTranscurridas = (new Date() - fechaCreacion) / (1000 * 60 * 60);
  const puedeEditar = !seguimiento || horasTranscurridas <= 24;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const guardarOAnular = async () => {
    if (seguimiento && !form.justificacion.trim()) {
      setError("DEBE INGRESAR UNA JUSTIFICACIÓN PARA ESTA ACCIÓN.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const payload = {
        ...form,
        proxima_cita: form.usar_proxima_cita ? form.proxima_cita : null,
        estado_registro: modoAnulacion ? "ANULADO" : "ACTIVO",
        editado_el: seguimiento ? new Date() : null
      };

      // 💥 USAMOS AXIOS EN LUGAR DE FETCH
      if (seguimiento) {
        // EDITAR O ANULAR
        await api.put(`/casos/seguimiento/${seguimiento.id}`, payload);
      } else {
        // CREAR NUEVO
        await api.post(`/casos/estudiantes/${estudianteId}/seguimiento`, payload);
      }

      onGuardado();
      onClose();
    } catch (err) {
      // Capturamos el mensaje de error que viene del backend
      setError(err.response?.data?.message || "Error al procesar la solicitud");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-indigo-950/40 backdrop-blur-sm flex justify-center items-center z-[100] p-4">
      <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden border border-gray-100">
        
        {/* HEADER */}
        <div className={`p-6 text-white relative transition-colors ${modoAnulacion ? 'bg-red-600' : (!puedeEditar ? 'bg-slate-700' : 'bg-indigo-950')}`}>
          <button onClick={onClose} className="absolute top-6 right-6 text-white/60 hover:text-white transition-colors">
            <X size={24} />
          </button>
          <div className="flex items-center gap-3">
            <div className="bg-white/10 p-2.5 rounded-2xl">
              {modoAnulacion ? <Trash2 size={20} /> : <FileText size={20} className="text-yellow-400" />}
            </div>
            <div>
              <h2 className="text-lg font-black uppercase tracking-widest leading-none mb-1">
                {modoAnulacion ? "Anular Registro" : (seguimiento ? (puedeEditar ? "Editar Intervención" : "Consulta") : "Nueva Intervención")}
              </h2>
              <p className="text-white/60 text-[9px] font-black uppercase tracking-tighter">Seguridad y Ética Profesional</p>
            </div>
          </div>
        </div>

        <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
          
          {/* AVISO DE BLOQUEO */}
          {!puedeEditar && !modoAnulacion && (
            <div className="bg-amber-50 border-2 border-amber-100 p-4 rounded-3xl flex items-center gap-4 text-amber-800">
              <Clock size={24} className="shrink-0" />
              <p className="text-[10px] font-black uppercase leading-tight">
                Este registro tiene más de 24 horas y se encuentra bloqueado por integridad de datos. No se permiten cambios.
              </p>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl border-l-4 border-red-500 font-black text-[10px] uppercase animate-pulse">
              {error}
            </div>
          )}

          {/* FORMULARIO */}
          <div className={`space-y-6 ${(modoAnulacion || !puedeEditar) ? 'opacity-40 pointer-events-none' : ''}`}>
            {/* Justificación obligatoria si hay seguimiento previo */}
            {(modoAnulacion || (seguimiento && puedeEditar)) && (
              <div className="bg-gray-50 p-4 rounded-3xl border border-gray-100">
                <label className="text-[10px] font-black text-gray-400 uppercase mb-2 block ml-1">Motivo / Justificación *</label>
                <textarea
                  name="justificacion"
                  value={form.justificacion}
                  onChange={handleChange}
                  className="w-full bg-white border-2 border-gray-100 p-3 rounded-2xl text-sm outline-none focus:border-indigo-500 transition-all font-medium resize-none shadow-sm"
                  rows={2}
                />
              </div>
            )}

            <div className="grid gap-4">
              <div>
                <label className="text-[10px] font-black text-gray-400 mb-2 uppercase block ml-1">Tipo de Intervención</label>
                <input
                  name="tipo_intervencion"
                  value={form.tipo_intervencion}
                  onChange={handleChange}
                  className="w-full bg-gray-50 border-none p-4 rounded-2xl text-sm font-bold text-gray-700 focus:ring-2 focus:ring-indigo-500 transition-all"
                  placeholder="Ej: Evaluación Psicológica"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 mb-2 uppercase block ml-1">Hallazgos y Observaciones</label>
                <textarea
                  name="hallazgos_observaciones"
                  value={form.hallazgos_observaciones}
                  onChange={handleChange}
                  rows={3}
                  className="w-full bg-gray-50 border-none p-4 rounded-2xl text-sm font-medium text-gray-600 focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              <div>
                <label className="text-[10px] font-black text-gray-400 mb-2 uppercase block ml-1">Acuerdos y Compromisos</label>
                <textarea
                  name="acuerdos_compromisos"
                  value={form.acuerdos_compromisos}
                  onChange={handleChange}
                  rows={2}
                  className="w-full bg-gray-50 border-none p-4 rounded-2xl text-sm font-medium text-gray-600 focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-[10px] font-black text-gray-400 mb-2 uppercase block ml-1">Estado</label>
                    <select
                        name="estado_caso"
                        value={form.estado_caso}
                        onChange={handleChange}
                        className="w-full bg-indigo-50/50 border-none p-4 rounded-2xl text-[11px] font-black text-indigo-900 outline-none"
                    >
                        <option value="ABIERTO">🟢 ABIERTO</option>
                        <option value="EN_SEGUIMIENTO">🟡 EN SEGUIMIENTO</option>
                        <option value="CERRADO">🔴 CERRADO</option>
                    </select>
                </div>
                <div className="bg-gray-50 p-4 rounded-2xl flex items-center justify-between border border-gray-100">
                    <span className="text-[10px] font-black text-gray-500 uppercase tracking-tighter">¿Citar después?</span>
                    <input 
                        type="checkbox" 
                        name="usar_proxima_cita" 
                        checked={form.usar_proxima_cita} 
                        onChange={handleChange} 
                        className="w-5 h-5 accent-indigo-600" 
                    />
                </div>
              </div>

              {form.usar_proxima_cita && (
                <div className="bg-amber-50 p-4 rounded-3xl border border-amber-200 flex items-center gap-4">
                  <Calendar size={24} className="text-amber-600" />
                  <div className="flex-1">
                    <label className="text-[9px] font-black text-amber-700 uppercase block">Próxima fecha</label>
                    <input 
                        type="date" 
                        name="proxima_cita" 
                        value={form.proxima_cita} 
                        onChange={handleChange} 
                        className="w-full bg-transparent border-b-2 border-amber-200 font-bold text-amber-900 outline-none" 
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="p-8 bg-gray-50 border-t flex gap-3 items-center">
          {seguimiento && !modoAnulacion && (
            <button 
              onClick={() => setModoAnulacion(true)}
              className="p-4 bg-white text-red-500 rounded-2xl hover:bg-red-50 border border-red-100 transition-all"
            >
              <Trash2 size={20} />
            </button>
          )}

          <button onClick={onClose} className="flex-1 py-4 text-gray-400 font-black text-[10px] uppercase hover:bg-gray-100 rounded-2xl transition-all">
            {modoAnulacion ? "Cancelar" : "Cerrar"}
          </button>

          {(puedeEditar || modoAnulacion) && (
            <button
              onClick={guardarOAnular}
              disabled={loading}
              className={`flex-[2] py-4 rounded-2xl font-black text-[10px] uppercase text-white shadow-lg transition-all active:scale-95 flex items-center justify-center gap-2 ${modoAnulacion ? 'bg-red-600 hover:bg-red-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Procesando..." : (modoAnulacion ? "Confirmar Anulación" : "Guardar")}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}




