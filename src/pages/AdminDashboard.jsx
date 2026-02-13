// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
    BookOpen, Users, BarChart2, Zap, Settings, Shield, List 
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'; 
import api from '../api/axios'; 

// =======================================================
// COMPONENTES AUXILIARES (UI)
// =======================================================

const StatCard = ({ title, value, icon: Icon, colorClass, description }) => (
    <div className={`p-6 rounded-xl shadow-lg transition duration-300 transform hover:scale-[1.02] ${colorClass} text-white`}>
        <div className="flex items-center justify-between">
            <Icon className="w-8 h-8 opacity-80" />
            <span className="text-4xl font-extrabold">{value}</span>
        </div>
        <h3 className="text-lg font-semibold mt-3">{title}</h3>
        <p className="text-sm opacity-90 mt-1">{description}</p>
    </div>
);

const QuickActionLink = ({ title, icon: Icon, to, color }) => (
    <Link 
        to={to} 
        className={`flex flex-col items-center justify-center p-6 bg-white rounded-xl shadow-md border-t-4 ${color} transition duration-300 hover:shadow-xl hover:bg-indigo-50/50`}
    >
        <Icon className="w-10 h-10 mb-3 text-indigo-700" />
        <span className="text-lg font-bold text-gray-800">{title}</span>
        <span className="text-sm text-gray-500 mt-1">Configuración y Control</span>
    </Link>
);

// =======================================================
// COMPONENTE PRINCIPAL
// =======================================================

const AdminDashboard = () => {
    // Seguridad: Manejo de datos de usuario con fallback
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const firstName = user.nombre ? user.nombre.split(' ')[0] : 'Administrador';
    
    const location = useLocation();
    const isLandingPage = location.pathname === '/admin/gestion';

    // Estado para estadísticas reales (Iniciamos en 0 para evitar el "...")
    const [statsReal, setStatsReal] = useState({
        total_usuarios: 0,
        total_asignados: 0,
        total_estudiantes: 0,
        total_pendientes: 0
    });

    // Carga de datos reales desde el backend
    useEffect(() => {
        if (isLandingPage) {
            const fetchStats = async () => {
                try {
                    // Cambia la ruta según como la definiste en el router del backend
                    const response = await api.get('/admin/dashboard-stats'); 
                    if (response.data) {
                        setStatsReal({
                            total_usuarios: response.data.total_usuarios || 0,
                            total_asignados: response.data.total_asignados || 0,
                            total_estudiantes: response.data.total_estudiantes || 0,
                            total_pendientes: response.data.total_pendientes || 0
                        });
                    }
                } catch (error) {
                    console.error("Error cargando estadísticas reales:", error);
                }
            };
            fetchStats();
        }
    }, [isLandingPage]);

    // Configuración de las tarjetas con los datos del estado
    const stats = [
        { 
            title: 'Usuarios DECE', 
            value: statsReal.total_usuarios, 
            icon: Users, 
            colorClass: 'bg-indigo-600', 
            description: 'Profesionales psicopedagogos activos.' 
        },
        { 
            title: 'Cursos Asignados', 
            value: statsReal.total_asignados, 
            icon: BookOpen, 
            colorClass: 'bg-green-600', 
            description: 'Grados con responsable DECE.' 
        },
        { 
            title: 'Estudiantes NEE', 
            value: statsReal.total_estudiantes, 
            icon: BarChart2, 
            colorClass: 'bg-amber-600', 
            description: 'Total de estudiantes registrados.' 
        },
        { 
            title: 'Casos Abiertos', 
            value: statsReal.total_pendientes, 
            icon: Zap, 
            colorClass: 'bg-red-600', 
            description: 'Intervenciones en seguimiento.' 
        },
    ];
    
    const adminNavItems = [
        { name: 'Listar Usuarios', path: 'lista-usuario', icon: List },
        { name: 'Asignar Cursos', path: 'asignar-cursos', icon: BookOpen },
        { name: 'Listado NEE', path: 'nee-catalogo', icon: Shield },
    ];

    // ----------------------------------------------------
    // 1. VISTA LANDING (Muestra las métricas)
    // ----------------------------------------------------
    if (isLandingPage) {
        return (
            <div className="p-4 md:p-8 animate-in fade-in duration-500">
                <header className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-800 flex items-center">
                        <Shield className="w-8 h-8 mr-3 text-indigo-600" />
                        Panel Administrativo
                    </h1>
                    <p className="text-gray-600 mt-2">
                        Bienvenido, <span className="font-bold text-indigo-600">{firstName}</span>. Gestión integral de la Unidad Educativa Adolfo Valarezo.
                    </p>
                </header>

                <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {stats.map((stat, index) => (
                        <StatCard key={index} {...stat} />
                    ))}
                </section>

                <h2 className="text-2xl font-bold text-gray-700 mb-6 border-b-2 border-indigo-100 pb-2">Acciones Rápidas</h2>
                <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <QuickActionLink title="Usuarios" icon={List} to="/admin/gestion/lista-usuario" color="border-indigo-500" />
                    <QuickActionLink title="Cursos" icon={BookOpen} to="/admin/gestion/asignar-cursos" color="border-green-500" />
                    <QuickActionLink title="Catalogo NEE" icon={Shield} to="/admin/gestion/nee-catalogo" color="border-purple-500" />
                </section>
            </div>
        );
    }

    // ----------------------------------------------------
    // 2. VISTA LAYOUT (Renderiza Rutas Hijas)
    // ----------------------------------------------------
    return (
        <div className="min-h-[calc(100vh-120px)] flex flex-col md:flex-row bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 mx-2 my-2">
            {/* Menú Lateral */}
            <aside className="w-full md:w-64 p-6 bg-gray-50/50 border-b md:border-b-0 md:border-r border-gray-200">
                <div className="mb-8 px-2">
                    <h2 className="text-xs font-black text-gray-400 uppercase tracking-widest">Administración</h2>
                </div>
                <nav className="space-y-2">
                    {adminNavItems.map((item) => (
                        <NavLink
                            key={item.name}
                            to={item.path} 
                            className={({ isActive }) => 
                                `flex items-center p-3 rounded-xl transition-all duration-300 text-sm font-bold
                                ${isActive 
                                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 translate-x-1' 
                                    : 'text-gray-500 hover:bg-white hover:text-indigo-600 hover:shadow-sm'}`
                            }
                        >
                            <item.icon className="w-5 h-5 mr-3" />
                            {item.name}
                        </NavLink>
                    ))}
                </nav>
            </aside>
            
            {/* Contenido Dinámico */}
            <main className="flex-1 p-4 md:p-8 bg-white overflow-y-auto">
                <Outlet />
            </main>
        </div>
    );
};

export default AdminDashboard;

