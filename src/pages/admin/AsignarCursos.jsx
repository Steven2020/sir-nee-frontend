import React, { useState, useEffect } from 'react';
import api from "../../api/axios"; 

const AsignarCursos = () => {
  const [datosOriginales, setDatosOriginales] = useState([]); 
  const [datosEditados, setDatosEditados] = useState([]);     
  const [psicologos, setPsicologos] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [mostrarSoloSinAsignar, setMostrarSoloSinAsignar] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resCarga, resUsuarios] = await Promise.all([
        api.get('/psicopedagogos/'), 
        api.get('/usuarios')        
      ]);
      const carga = resCarga.data || [];
      setDatosOriginales(JSON.parse(JSON.stringify(carga))); 
      setDatosEditados(JSON.parse(JSON.stringify(carga)));
      setPsicologos(resUsuarios.data || []);
    } catch (err) {
      console.error("Error cargando datos:", err);
    }
  };

  const handleCambioLocal = (grado_id, paralelo_id, nuevo_id) => {
    const nuevosDatos = datosEditados.map(item => {
      if (item.grado_id === grado_id && item.paralelo_id === paralelo_id) {
        return { ...item, psicologo_id: nuevo_id ? parseInt(nuevo_id) : null, psicologo_activo: true };
      }
      return item;
    });
    setDatosEditados(nuevosDatos);
  };

  const calcularCarga = (id) => 
    datosEditados
      .filter(d => d.psicologo_id === id && d.psicologo_activo !== false)
      .reduce((acc, curr) => acc + Number(curr.total_estudiantes_nee || 0), 0);

  const obtenerCambios = () => {
    return datosEditados.filter(editado => {
      const original = datosOriginales.find(o => 
        o.grado_id === editado.grado_id && o.paralelo_id === editado.paralelo_id
      );
      return editado.psicologo_id !== original?.psicologo_id;
    });
  };

  const guardar = async () => {
    const cambios = obtenerCambios().map(c => ({
      usuario_id: c.psicologo_id,
      grado_academico_id: c.grado_id,
      paralelo_id: c.paralelo_id
    }));

    if (cambios.length === 0) {
      alert("No hay cambios para guardar.");
      return;
    }

    setLoading(true);
    try {
      await api.post('/psicopedagogos/asignar-bulk', { cambios });
      alert("¡Carga guardada correctamente!");
      fetchData(); 
    } catch (err) {
      alert("Error al conectar con la base de datos.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Filtramos para que en el SELECT solo aparezcan los que tienen activo: true
  const listaFiltradaUsuarios = psicologos.filter(p => 
    ['PSICOLOGO', 'DECE', 'ADMINISTRADOR', 'ADMIN'].includes(p.rol) && p.activo === true
  );

  // Un curso cuenta como "Sin Asignar" si no tiene ID o si el psicólogo está INACTIVO
  const cursosFiltrados = datosEditados.filter(item => {
    const coincideBusqueda = `${item.curso} ${item.letra}`.toLowerCase().includes(busqueda.toLowerCase());
    const esInactivo = item.psicologo_id && item.psicologo_activo === false;
    const sinAsignarReal = !item.psicologo_id || esInactivo;
    
    const coincideSinAsignar = mostrarSoloSinAsignar ? sinAsignarReal : true;
    return coincideBusqueda && coincideSinAsignar;
  });

  const pendientes = obtenerCambios().length;
  const cantidadSinAsignar = datosEditados.filter(d => !d.psicologo_id || d.psicologo_activo === false).length;

  return (
    <div className="flex h-screen bg-gray-100 overflow-hidden">
      
      <div className="flex-1 flex flex-col overflow-hidden p-6">
        <div className="mb-4 flex justify-between items-end">
          <div>
            <h1 className="text-2xl font-black text-indigo-900 uppercase">Asignación de Cargas</h1>
            <p className="text-sm font-bold text-gray-500">Mueve los selectores para asignar psicopedagogos</p>
          </div>
          <input 
            type="text" 
            placeholder="Buscar curso..." 
            className="p-2 border border-gray-300 rounded-lg w-64 focus:ring-2 focus:ring-indigo-500 outline-none"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 overflow-y-auto flex-1">
          <table className="w-full text-left">
            <thead className="bg-gray-800 text-white sticky top-0 z-20">
              <tr>
                <th className="p-4 text-xs font-bold uppercase">Curso / Paralelo</th>
                <th className="p-4 text-xs font-bold uppercase text-center">Casos NEE</th>
                <th className="p-4 text-xs font-bold uppercase">Asignar Responsable</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {cursosFiltrados.map((item) => {
                const original = datosOriginales.find(o => o.grado_id === item.grado_id && o.paralelo_id === item.paralelo_id);
                const modificado = item.psicologo_id !== original?.psicologo_id;
                
                // Lógica de inactivos
                const esInactivo = item.psicologo_id && item.psicologo_activo === false;
                const sinAsignar = !item.psicologo_id || esInactivo;

                return (
                  <tr 
                    key={`${item.grado_id}-${item.paralelo_id}`} 
                    className={`hover:bg-gray-50 transition-colors ${
                      modificado ? 'bg-indigo-50' : sinAsignar ? 'bg-red-50/60' : ''
                    }`}
                  >
                    <td className="p-4">
                      <span className={`text-sm font-black ${sinAsignar ? 'text-red-700' : 'text-gray-700'}`}>
                        {item.curso} {item.letra}
                      </span>
                      {modificado && <span className="block text-[9px] text-indigo-600 font-bold uppercase">Pendiente</span>}
                      {esInactivo && <span className="block text-[8px] text-red-600 font-bold uppercase italic">Anterior Inactivo</span>}
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold ${sinAsignar ? 'bg-red-200 text-red-700' : 'bg-indigo-600 text-white'}`}>
                        {item.total_estudiantes_nee}
                      </span>
                    </td>
                    <td className="p-4">
                      <select 
                        value={esInactivo ? "" : (item.psicologo_id || "")}
                        onChange={(e) => handleCambioLocal(item.grado_id, item.paralelo_id, e.target.value)}
                        className={`w-full p-2 border rounded-lg text-sm font-bold outline-none focus:ring-2 transition-all ${
                          sinAsignar ? 'border-red-400 bg-red-50 text-red-700' : 'border-gray-200 focus:ring-indigo-100'
                        }`}
                      >
                        <option value="">-- SELECCIONAR ACTIVO --</option>
                        {listaFiltradaUsuarios.map(p => (
                          <option key={p.id} value={p.id}>{p.nombre}</option>
                        ))}
                      </select>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="w-80 bg-white border-l border-gray-200 shadow-2xl flex flex-col p-6">
        <h2 className="text-sm font-black text-gray-800 uppercase mb-4 border-b pb-2">Resumen de Carga</h2>
        
        <button
          onClick={() => setMostrarSoloSinAsignar(!mostrarSoloSinAsignar)}
          className={`mb-6 w-full p-3 rounded-xl border-2 transition-all flex justify-between items-center ${
            mostrarSoloSinAsignar 
            ? 'bg-red-600 border-red-600 text-white shadow-lg' 
            : 'bg-white border-red-100 text-red-600 hover:bg-red-50'
          }`}
        >
          <div className="flex flex-col items-start">
            <span className="text-[10px] font-black uppercase leading-tight">Cursos por</span>
            <span className="text-xs font-bold">REASIGNAR</span>
          </div>
          <span className="text-xl font-black">
            {cantidadSinAsignar}
          </span>
        </button>

        <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-hide">
          {listaFiltradaUsuarios.map(ps => (
            <div key={ps.id} className="bg-gray-50 p-3 rounded-xl border-l-4 border-indigo-500 shadow-sm">
              <p className="text-[10px] font-bold text-gray-400 uppercase truncate">{ps.nombre}</p>
              <p className="text-xl font-black text-indigo-700">{calcularCarga(ps.id)} <span className="text-[10px] text-gray-400 font-normal">casos</span></p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <div className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold text-gray-500 uppercase">Cambios:</span>
            <span className="text-lg font-black text-indigo-600">{pendientes}</span>
          </div>
          
          <button 
            onClick={guardar}
            disabled={loading || pendientes === 0}
            className={`w-full py-4 rounded-xl font-black text-sm uppercase transition-all shadow-lg ${
              pendientes > 0 
              ? 'bg-green-600 text-white hover:bg-green-700' 
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {loading ? "GUARDANDO..." : "GUARDAR CAMBIOS"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AsignarCursos;














