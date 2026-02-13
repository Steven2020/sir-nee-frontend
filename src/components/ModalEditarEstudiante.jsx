import React, { useState, useEffect } from "react";
import { X, Save, User } from "lucide-react";
import axios from "../api/axios";

// Componente para los selectores
const SelectField = ({ label, value, onChange, options }) => (
  <div className="flex-1">
    <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">{label}</label>
    <select 
      value={value} 
      onChange={onChange}
      className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium bg-transparent cursor-pointer"
    >
      <option value="">Seleccione...</option>
      {options.map((opt) => (
        <option key={opt.v} value={opt.v}>{opt.l}</option>
      ))}
    </select>
  </div>
);

export default function ModalEditarEstudiante({ estudiante, onClose, onGuardado }) {
  const [grados, setGrados] = useState([]);
  const [paralelos, setParalelos] = useState([]);

  const [formData, setFormData] = useState({
    nombres_apellidos: estudiante?.nombres_apellidos || "",
    cedula: estudiante?.cedula || "",
    sexo: estudiante?.sexo || "M",
    nacionalidad: estudiante?.nacionalidad || "Ecuatoriana",
    grado_academico_id: estudiante?.grado_academico_id || "",
    paralelo_id: estudiante?.paralelo_id || "",
    // Usamos el valor real de la DB, sin forzar defecto si no quieres
    tiene_udai: estudiante?.tiene_udai 
  });

  // Carga de catálogos
  useEffect(() => {
    const fetchCatalogos = async () => {
      try {
        const [gradosRes, paralelosRes] = await Promise.all([
          axios.get('/niveles/grados'),
          axios.get('/niveles/paralelos')
        ]);
        setGrados(gradosRes.data);
        setParalelos(paralelosRes.data);
      } catch (err) {
        console.error("Error al cargar catálogos:", err);
      }
    };
    fetchCatalogos();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put(`/estudiantes/${estudiante.id}`, formData);
      // Ajustado para capturar tanto res.data.ok como res.status === 200
      if (res.data.ok || res.status === 200) {
        onGuardado();
        onClose();
      }
    } catch (err) {
      alert("Error al actualizar: " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden border-2 border-black">
        <div className="bg-gray-800 text-white p-4 flex justify-between items-center">
          <h3 className="font-bold flex items-center gap-2 uppercase text-xs tracking-widest">
            <User size={18} className="text-indigo-400"/> Editar Expediente
          </h3>
          <button onClick={onClose} className="hover:bg-red-500 rounded-full p-1 transition-colors">
            <X size={20}/>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Nombres */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">Nombres Completos</label>
            <input 
              type="text" 
              className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 uppercase text-sm font-medium" 
              value={formData.nombres_apellidos} 
              onChange={(e) => setFormData({...formData, nombres_apellidos: e.target.value})} 
            />
          </div>

          {/* Cédula y Sexo */}
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-[10px] font-bold text-gray-400 uppercase">Cédula</label>
              <input 
                type="text" 
                className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium" 
                value={formData.cedula} 
                onChange={(e) => setFormData({...formData, cedula: e.target.value})} 
              />
            </div>
            <div className="w-1/4">
              <label className="block text-[10px] font-bold text-gray-400 uppercase">Sexo</label>
              <select 
                className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 text-sm font-medium bg-transparent"
                value={formData.sexo} 
                onChange={(e) => setFormData({...formData, sexo: e.target.value})}
              >
                <option value="M">Masculino</option>
                <option value="F">Femenino</option>
              </select>
            </div>
          </div>

          {/* Grado y Paralelo */}
          <div className="flex gap-4">
            <SelectField 
              label="Grado Académico" 
              value={formData.grado_academico_id} 
              onChange={(e) => setFormData({...formData, grado_academico_id: e.target.value})} 
              options={grados.map(g => ({ v: g.id, l: g.curso }))} 
            />
            <SelectField 
              label="Paralelo" 
              value={formData.paralelo_id} 
              onChange={(e) => setFormData({...formData, paralelo_id: e.target.value})} 
              options={paralelos.map(p => ({ v: p.id, l: p.letra }))} 
            />
          </div>

          {/* OPCIÓN UDAI COMPACTA */}
          <div className="py-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase mb-1">¿Cuenta con Carnet UDAI?</label>
            <div className="flex items-center space-x-8">
              <label className="flex items-center space-x-2 cursor-pointer group">
                <input
                  type="radio"
                  name="tiene_udai"
                  checked={formData.tiene_udai === true || formData.tiene_udai === 1}
                  onChange={() => setFormData({ ...formData, tiene_udai: true })}
                  className="w-4 h-4 text-indigo-600 cursor-pointer"
                />
                <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-600">SÍ</span>
              </label>

              <label className="flex items-center space-x-2 cursor-pointer group">
                <input
                  type="radio"
                  name="tiene_udai"
                  checked={formData.tiene_udai === false || formData.tiene_udai === 0}
                  onChange={() => setFormData({ ...formData, tiene_udai: false })}
                  className="w-4 h-4 text-indigo-600 cursor-pointer"
                />
                <span className="text-sm font-bold text-gray-700 group-hover:text-indigo-600">NO</span>
              </label>
            </div>
          </div>

          {/* Nacionalidad */}
          <div>
            <label className="block text-[10px] font-bold text-gray-400 uppercase">Nacionalidad</label>
            <input 
              type="text" 
              className="w-full border-b-2 border-gray-100 focus:border-indigo-600 outline-none py-1 uppercase text-sm font-medium" 
              value={formData.nacionalidad} 
              onChange={(e) => setFormData({...formData, nacionalidad: e.target.value})} 
            />
          </div>

          {/* Botones de acción */}
          <div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
            <button 
              type="button" 
              onClick={onClose} 
              className="px-4 py-2 text-xs font-bold text-gray-400 uppercase hover:text-gray-600 transition-colors"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="bg-indigo-600 text-white px-8 py-2 rounded-lg text-xs font-bold flex items-center gap-2 shadow-md active:scale-95 hover:bg-indigo-700 transition-all"
            >
              <Save size={16}/> Guardar Cambios
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}