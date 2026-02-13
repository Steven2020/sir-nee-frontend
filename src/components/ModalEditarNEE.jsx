import React, { useState } from "react";
import { X, Save, AlertCircle } from "lucide-react";
import axios from "../api/axios"; // Asegúrate de que la ruta a tu instancia sea correcta

export default function ModalEditarNEE({ estudiante, onClose, onGuardado }) {
  const [formData, setFormData] = useState({
    tipo_nee: estudiante?.tipo_nee || "",
    competencia_curricular: estudiante?.competencia_curricular || "",
    apoyo_ajustes_requeridos: estudiante?.apoyo_ajustes_requeridos || ""
  });

  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Cambio a Axios: más limpio, sin headers manuales ni JSON.stringify
      const res = await axios.put(`/psicopedagogos/estudiantes/${estudiante.id}/nee`, formData);

      if (res.data.ok || res.status === 200) {
        onGuardado();
        onClose();
      }
    } catch (err) {
      console.error("Error al actualizar NEE", err);
      alert("Error: " + (err.response?.data?.message || "No se pudo actualizar la información"));
    } finally {
      setLoading(false);
    }
  };



  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
        <div className="bg-amber-600 text-white p-4 flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2"><AlertCircle size={18}/> Información Técnica / NEE</h3>
          <button onClick={onClose} className="hover:bg-white/20 rounded-full p-1"><X size={20}/></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Diagnóstico / Tipo de NEE</label>
            <input type="text" className="w-full border-b-2 border-gray-200 outline-none py-1 uppercase text-sm font-bold text-amber-700" 
              value={formData.tipo_nee} onChange={(e) => setFormData({...formData, tipo_nee: e.target.value})} />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Competencia Curricular</label>
            <textarea className="w-full border-2 border-gray-100 rounded-lg p-2 text-sm outline-none h-24 focus:border-amber-600"
              value={formData.competencia_curricular} onChange={(e) => setFormData({...formData, competencia_curricular: e.target.value})} />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Ajustes y Apoyos Requeridos</label>
            <textarea className="w-full border-2 border-gray-100 rounded-lg p-2 text-sm outline-none h-24 focus:border-amber-600"
              value={formData.apoyo_ajustes_requeridos} onChange={(e) => setFormData({...formData, apoyo_ajustes_requeridos: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-xs font-bold text-gray-500">Cancelar</button>
            <button type="submit" className="bg-amber-600 text-white px-6 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-md">
              <Save size={16}/> Guardar Registro Técnico
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}



