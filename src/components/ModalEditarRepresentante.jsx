import React, { useState } from "react";
import { X, Save, ShieldCheck, Mail } from "lucide-react"; // Añadí Mail para el icono si quieres
import axios from "../api/axios";

export default function ModalEditarRepresentante({ estudiante, onClose, onGuardado }) {
  const [formData, setFormData] = useState({
    representante_legal: estudiante?.representante_legal || "",
    representante_cedula: estudiante?.representante_cedula || "",
    representante_nacionalidad: estudiante?.representante_nacionalidad || "Ecuatoriana",
    telefono: estudiante?.telefono || "",
    email_representante: estudiante?.email_representante || "", // Ya lo tenías aquí, bien.
    direccion_representante: estudiante?.direccion_representante || ""
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await axios.put(`/estudiantes/${estudiante.id}/representante`, formData);

      if (res.data.ok) {
        onGuardado();
        onClose();
      }
    } catch (err) {
      console.error("Error al actualizar representante", err);
      alert("Error: " + (err.response?.data?.message || "No se pudo actualizar el tutor"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-200">
        <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 uppercase text-xs tracking-widest">
            <ShieldCheck size={18} className="text-indigo-400" /> Datos del Representante
          </h3>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1 transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nombre */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">Nombre Completo</label>
            <input
              type="text"
              className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 uppercase text-sm font-medium transition-colors"
              value={formData.representante_legal}
              onChange={(e) => setFormData({ ...formData, representante_legal: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Cédula */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase">Cédula / ID</label>
              <input
                type="text"
                className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium"
                value={formData.representante_cedula}
                onChange={(e) => setFormData({ ...formData, representante_cedula: e.target.value })}
              />
            </div>
            {/* Teléfono */}
            <div>
              <label className="block text-[10px] font-bold text-gray-400 uppercase">Teléfono</label>
              <input
                type="text"
                className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium"
                value={formData.telefono}
                onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
              />
            </div>
          </div>

          {/* --- CAMPO DE EMAIL AÑADIDO AQUÍ --- */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">Correo Electrónico</label>
            <input
              type="email"
              className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium transition-colors"
              value={formData.email_representante}
              onChange={(e) => setFormData({ ...formData, email_representante: e.target.value })}
              placeholder="ejemplo@correo.com"
            />
          </div>

          {/* Dirección */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">Dirección Domiciliaria</label>
            <textarea
              className="w-full border-2 border-gray-50 rounded-lg p-2 text-sm focus:border-indigo-600 outline-none h-20 transition-all resize-none"
              value={formData.direccion_representante}
              onChange={(e) => setFormData({ ...formData, direccion_representante: e.target.value })}
            />
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-gray-400 uppercase hover:text-gray-600 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`bg-indigo-600 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-md active:scale-95 transition-all ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-indigo-700'}`}
            >
              <Save size={16} /> {loading ? 'Guardando...' : 'Actualizar Tutor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}







