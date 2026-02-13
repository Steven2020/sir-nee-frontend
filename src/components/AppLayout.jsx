import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation, Outlet } from 'react-router-dom';
import { LogOut, Home, Users, Search, BookOpen, UserPlus, Zap, LayoutGrid, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
// IMPORTANTE: Asegúrate de que la ruta a tu archivo axios sea correcta
import api from '../api/axios'; 

// =======================================================
// COMPONENTE 1: Barra Superior (Topbar)
// =======================================================
const Topbar = ({ user, onLogout }) => {
    const fraseInspiradora = {
        texto: "Si un niño no puede aprender de la manera en que enseñamos, debemos enseñar de la manera en que él aprende.",
        autor: "Ignacio Estrada"
    };

    return (
        <header className="flex justify-between items-center h-16 bg-white shadow-md px-6 z-10 no-print">
            <div className="text-xl font-bold text-indigo-600 flex-shrink-0">
                UEAV-SIR-NEE
            </div> 

            <div className="hidden lg:flex flex-col items-center justify-center flex-grow px-4 text-center">
                <p className="text-gray-600 italic font-medium text-sm md:text-base leading-tight">
                    "{fraseInspiradora.texto}"
                </p>
                <span className="text-indigo-500 text-xs font-bold mt-1">
                    — {fraseInspiradora.autor}
                </span>
            </div>
            
            <div className="flex items-center space-x-4 flex-shrink-0">
                <div className="text-sm text-gray-700 font-medium hidden sm:block">
                    Bienvenido, {user?.nombre || 'Usuario'}
                </div>
                <div className="w-10 h-10 rounded-full bg-amber-500 flex items-center justify-center text-white font-bold text-lg border-2 border-amber-400 cursor-pointer"
                     title={user?.nombre}>
                    {user?.nombre ? user.nombre.charAt(0) : 'U'}
                </div>
                <button onClick={onLogout} className="p-2 rounded-full hover:bg-red-100 text-red-600 transition duration-300" title="Cerrar Sesión">
                    <LogOut className="w-5 h-5" />
                </button>
            </div>
        </header>
    );
};

// =======================================================
// COMPONENTE 2: Sidebar (USANDO AXIOS)
// =======================================================
const Sidebar = ({ userRol }) => {
    const [misCursos, setMisCursos] = useState([]);
    const [busqueda, setBusqueda] = useState("");
    const [resultados, setResultados] = useState([]);
    const [estaBuscando, setEstaBuscando] = useState(false);
    
    const location = useLocation();
    const navigate = useNavigate();
    
    // Cargar cursos asignados con AXIOS
    useEffect(() => {
        const fetchMisCursos = async () => {
            try {
                // No necesitas pasar el token manualmente si tu instancia 'api' ya lo hace
                const response = await api.get('/psicopedagogos/mis-cursos');
                const data = response.data;
                setMisCursos(Array.isArray(data) ? data : [data]);
            } catch (error) {
                console.error("Error al cargar mis cursos:", error);
            }
        };
        fetchMisCursos();
    }, [userRol]);

    // Lógica de búsqueda global con AXIOS
    useEffect(() => {
        const delayDebounceFn = setTimeout(async () => {
            if (busqueda.trim().length >= 3) {
                setEstaBuscando(true);
                try {
                    const response = await api.get(`/estudiantes/buscar`, {
                        params: { q: busqueda }
                    });
                    setResultados(response.data);
                } catch (error) {
                    console.error("Error buscando estudiantes:", error);
                } finally {
                    setEstaBuscando(false);
                }
            } else {
                setResultados([]);
            }
        }, 400);

        return () => clearTimeout(delayDebounceFn);
    }, [busqueda]);

    const navItems = [
        { name: 'Inicio', path: '/dashboard', icon: Home },
        { name: 'Mis Estudiantes', path: '/mis-estudiantes', icon: Users },
        { name: 'Nuevo Estudiante', path: '/registro-estudiante', icon: UserPlus },
        { name: 'Matriz General', path: '/listado-general', icon: LayoutGrid },
    ];
    
    if (userRol === 'ADMINISTRADOR') {
        navItems.push({ name: 'Administrar', path: '/admin/gestion', icon: Zap });
    }

    return (
        <aside className="w-64 bg-gray-800 text-white min-h-screen p-4 flex flex-col shadow-xl z-50 no-print">
            <h2 className="text-2xl font-extrabold text-indigo-400 mb-4 border-b border-gray-700 pb-3 uppercase tracking-wider text-center">SIR-NEE</h2>
            
            {/* BUSCADOR GLOBAL */}
            <div className="relative mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                    <input 
                        type="text"
                        placeholder="Buscar por nombre o CI..."
                        className="w-full bg-gray-900 border border-gray-700 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                        value={busqueda}
                        onChange={(e) => setBusqueda(e.target.value)}
                    />
                </div>

                {/* RESULTADOS FLOTANTES */}
                {busqueda.length >= 3 && (
                    <div className="absolute left-0 right-0 mt-1 bg-white rounded-lg shadow-2xl max-h-60 overflow-y-auto z-[60] border border-gray-200">
                        {estaBuscando ? (
                            <div className="p-3 text-gray-500 text-xs flex items-center justify-center gap-2">
                                <Loader2 className="animate-spin" size={14} /> Buscando...
                            </div>
                        ) : resultados.length > 0 ? (
                            resultados.map(est => (
                                <button 
                                    key={est.id}
                                    onClick={() => {
                                        navigate(`/estudiantes/${est.id}`);
                                        setBusqueda("");
                                    }}
                                    className="w-full text-left p-3 hover:bg-indigo-50 border-b border-gray-100 last:border-0 transition-colors"
                                >
                                    <p className="text-xs font-bold text-gray-800 uppercase truncate">{est.nombres_apellidos}</p>
                                    <p className="text-[10px] text-indigo-600 font-medium">CI: {est.cedula}</p>
                                </button>
                            ))
                        ) : (
                            <div className="p-3 text-gray-400 text-xs text-center italic">No se encontraron estudiantes</div>
                        )}
                    </div>
                )}
            </div>
            
            <nav className="flex-grow space-y-2">
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                        <Link key={item.name} to={item.path}
                            className={`flex items-center p-3 rounded-lg transition duration-200 w-full whitespace-nowrap ${isActive ? 'bg-indigo-600 text-white font-bold shadow-lg' : 'hover:bg-gray-700 text-gray-300'}`}
                        >
                            <Icon className="w-5 h-5 mr-3" /> {item.name}
                        </Link>
                    );
                })}

                {misCursos.length > 0 && (
                    <div className="pt-4 mt-4 border-t border-gray-700">
                        <Link 
                            to="/mis-cursos"
                            className={`flex items-center p-3 rounded-lg transition duration-200 w-full ${location.pathname.startsWith('/mis-cursos') ? 'bg-amber-600 text-white font-bold shadow-lg' : 'hover:bg-gray-700 text-gray-300'}`}
                        >
                            <BookOpen className='w-5 h-5 mr-3'/> 
                            <span className="font-bold">Mis Cursos</span>
                        </Link>
                    </div>
                )}
            </nav>

            <div className="mt-8 pt-4 border-t border-gray-700">
                <p className="text-xs text-indigo-400 font-semibold uppercase">Rol de Usuario</p>
                <p className="text-sm font-bold text-gray-200">{userRol}</p>
            </div>
        </aside>
    );
};

// =======================================================
// COMPONENTE 3: Layout Principal
// =======================================================
const AppLayout = ({ children }) => {
    const { user, logout, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-gray-100">
                <div className="text-indigo-600 font-bold text-xl animate-pulse flex items-center gap-2">
                    <Loader2 className="animate-spin" /> Cargando sistema...
                </div>
            </div>
        );
    }

    if (!user) return null;

    return (
        <div className="flex min-h-screen bg-gray-50 font-sans">
            <Sidebar userRol={user.rol} />
            <div className="flex flex-col flex-grow">
                <Topbar user={user} onLogout={logout} />
                <main className="flex-grow p-4 md:p-8 overflow-auto">
                    {children || <Outlet />}
                </main>
            </div>
        </div>
    );
};

export default AppLayout;






