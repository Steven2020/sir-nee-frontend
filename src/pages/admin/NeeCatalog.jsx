import React, { useEffect, useState } from "react";
import axios from "../../api/axios";

const NeeCatalog = () => {
  const [lista, setLista] = useState([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [requiereDoc, setRequiereDoc] = useState(false);
  const [editNee, setEditNee] = useState(null);

  const loadNee = async () => {
    try {
      const res = await axios.get("/nee");
      setLista(res.data);
    } catch (err) {
      console.error("Error cargando NEE", err);
    }
  };

  useEffect(() => {
    loadNee();
  }, []);

  const guardar = async () => {
    try {
      if (editNee) {
        await axios.put(`/nee/${editNee.id}`, {
          nombre,
          descripcion,
          requiere_documento_medico: requiereDoc
        });
      } else {
        await axios.post("/nee", {
          nombre,
          descripcion,
          requiere_documento_medico: requiereDoc
        });
      }

      limpiar();
      loadNee();
    } catch (err) {
      console.error("Error guardando NEE", err);
    }
  };

  const editar = (nee) => {
    setEditNee(nee);
    setNombre(nee.nombre);
    setDescripcion(nee.descripcion || "");
    setRequiereDoc(nee.requiere_documento_medico);
  };

  const limpiar = () => {
    setEditNee(null);
    setNombre("");
    setDescripcion("");
    setRequiereDoc(false);
  };

  const cambiarEstado = async (nee) => {
    try {
      await axios.patch(`/nee/${nee.id}/activar`, {
        activo: !nee.activo
      });
      loadNee();
    } catch (err) {
      console.error("Error cambiando estado", err);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Listado de NEE</h1>

      <div className="bg-white p-4 rounded shadow mb-6 space-y-3">
        <input
          className="border p-2 w-full"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <textarea
          className="border p-2 w-full min-h-[80px]"
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={requiereDoc}
            onChange={(e) => setRequiereDoc(e.target.checked)}
          />
          Requiere documento médico
        </label>

        <div className="flex gap-2">
          <button
            onClick={guardar}
            className="bg-indigo-600 text-white px-4 py-2 rounded"
          >
            {editNee ? "Actualizar" : "Guardar"}
          </button>

          {editNee && (
            <button
              onClick={limpiar}
              className="bg-gray-400 text-white px-4 py-2 rounded"
            >
              Cancelar
            </button>
          )}
        </div>
      </div>

      <table className="w-full border">
        <thead className="bg-gray-200">
          <tr>
            <th className="p-2">Nombre</th>
            <th className="p-2">Descripción</th>
            <th className="p-2">Doc</th>
            <th className="p-2">Estado</th>
            <th className="p-2">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {lista.map((n) => (
            <tr key={n.id} className="border-t">
              <td className="p-2">{n.nombre}</td>
              <td className="p-2">{n.descripcion}</td>
              <td className="p-2">
                {n.requiere_documento_medico ? "Sí" : "No"}
              </td>
              <td className="p-2">{n.activo ? "Activo" : "Inactivo"}</td>
              <td className="p-2 space-x-2">
                <button
                  onClick={() => editar(n)}
                  className="px-3 py-1 bg-blue-600 text-white rounded"
                >
                  Editar
                </button>
                <button
                  onClick={() => cambiarEstado(n)}
                  className="px-3 py-1 bg-amber-600 text-white rounded"
                >
                  {n.activo ? "Desactivar" : "Activar"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default NeeCatalog;
