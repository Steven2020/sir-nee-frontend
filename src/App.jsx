import React from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from './context/AuthContext';

import AppLayout from "./components/AppLayout";
import LoginCard from "./components/LoginCard";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import EstudianteForm from "./pages/EstudianteForm";
import HistorialEstudiante from "./pages/HistorialEstudiante";
import MisEstudiantesCurso from "./pages/MisEstudiantesCurso";
import MatrizNee from "./pages/MatrizNee";
import Busquedas from "./pages/Busquedas";

import MisEstudiantes from './pages/MisEstudiantes';
import MisCursos from "./pages/MisCursos"; 

// ADMIN
import ListaUsuarios from "./pages/admin/ListaUsuarios";
import UserForm from "./pages/admin/UserForm";
import NeeCatalog from "./pages/admin/NeeCatalog";
import AsignarCursos from "./pages/admin/AsignarCursos";
import EditUserForm from './pages/admin/EditUserForm';
import AsignacionCarga from "./pages/admin/AsignarCursos";

/* =========================
   RUTAS PROTEGIDAS
========================= */
const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando sesión...</div>;
  return user ? children : <Navigate to="/" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div>Cargando...</div>;
  const rolActual = user?.rol?.toUpperCase();
  const esAdmin = rolActual === 'ADMINISTRADOR';
  if (!user || !esAdmin) return <Navigate to="/dashboard" />;
  return children;
};

/* =========================
   APP
========================= */
function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* LOGIN */}
          <Route path="/" element={<LoginCard />} />

          {/* DASHBOARD GENERAL */}
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <AppLayout><Dashboard /></AppLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/listado-general"
            element={
              <PrivateRoute>
                <AppLayout><MatrizNee /></AppLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/busquedas"
            element={
              <PrivateRoute>
                <AppLayout><Busquedas /></AppLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/mis-estudiantes"
            element={
              <PrivateRoute>
                <AppLayout>
                  <MisEstudiantes />
                </AppLayout>
              </PrivateRoute>
            }
          />

          {/* ESTUDIANTES */}
          <Route
            path="/registro-estudiante"
            element={
              <PrivateRoute>
                <AppLayout><EstudianteForm /></AppLayout>
              </PrivateRoute>
            }
          />

          <Route
            path="/estudiantes/:id"
            element={
              <PrivateRoute>
                <AppLayout><HistorialEstudiante /></AppLayout>
              </PrivateRoute>
            }
          />

          {/* === NUEVA RUTA PARA LOS ACORDEONES === */}
          <Route
            path="/mis-cursos"
            element={
              <PrivateRoute>
                <AppLayout>
                  <MisCursos />
                </AppLayout>
              </PrivateRoute>
            }
          />


          <Route
            path="/mis-cursos/:gradoId/:paraleloId"
            element={
              <PrivateRoute>
                <AppLayout><MisEstudiantesCurso /></AppLayout>
              </PrivateRoute>
            }
          />

          {/* ADMINISTRACIÓN */}
          <Route
            path="/admin/gestion"
            element={
              <AdminRoute>
                <AppLayout><AdminDashboard /></AppLayout>
              </AdminRoute>
            }
          >
            <Route path="lista-usuario" element={<ListaUsuarios/>} /> 
            <Route path="editar-usuario/:id" element={<EditUserForm />} />
            <Route path="crear-usuario" element={<UserForm />} />
            <Route path="asignar-cursos" element={<AsignarCursos />} />
            <Route path="distribucion-equitativa" element={<AsignacionCarga />} />
            <Route path="nee-catalogo" element={<NeeCatalog />} />
          </Route>

          <Route path="*" element={<h1>404 - Página no encontrada</h1>} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;