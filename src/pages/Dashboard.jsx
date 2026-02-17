import React, { useEffect, useState } from 'react';
import axios from '../api/axios';
import { 
    Shield, AlertCircle, Users, 
    CheckCircle, Clock, TrendingUp 
} from 'lucide-react';

const StatCard = ({ label, value, icon: Icon, color, detail }) => (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-start justify-between transition-all hover:shadow-md min-h-[120px]">
        <div>
            <p className="text-xs font-black text-gray-400 uppercase tracking-widest mb-1">{label}</p>
            <h3 className="text-3xl font-black text-gray-800">{value}</h3>
            <p className="text-[10px] text-gray-500 mt-2 font-medium">{detail}</p>
        </div>
        <div className={`p-3 rounded-xl ${color} bg-opacity-10`}>
            <Icon size={24} className={color.replace('bg-', 'text-')} />
        </div>
    </div>
);

const Dashboard = () => {
    const [stats, setStats] = useState({
        estudiantes: 0,
        nee: 0,
        atenciones: 0
    });
    
    const [proximos, setProximos] = useState([]); 
    const [loading, setLoading] = useState(true);

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const { nombre, rol } = user;
    const isAdministrator = rol === 'ADMINISTRADOR';

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const token = localStorage.getItem('token');
                const config = { 
                    headers: { 
                        Authorization: `Bearer ${token}`,
                        'Cache-Control': 'no-cache'
                    } 
                };

                const timestamp = Date.now();
                
                const [resStats, resProximos] = await Promise.all([
                    axios.get(`/dashboard/stats?t=${timestamp}`, config),
                    axios.get(`/dashboard/proximos?t=${timestamp}`, config)
                ]);
                
                if (resStats.data) {
                    setStats({
                        estudiantes: resStats.data.estudiantes || 0,
                        nee: resStats.data.nee || 0,
                        atenciones: resStats.data.atenciones || 0
                    });
                }

                if (resProximos.data) {
                    setProximos(Array.isArray(resProximos.data) ? resProximos.data : []);
                }

            } catch (error) {
                console.error("Error al cargar datos del dashboard:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) {
        return (
            <div className="flex h-64 items-center justify-center">
                <div className="text-center">
                    <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Sincronizando...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 md:p-8 max-w-7xl mx-auto space-y-8">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3 min-h-[56px]">
                        {isAdministrator && <Shield className="text-indigo-600" size={32} />}
                        Sistema de informacion de registro de estudiantes con NEE
                    </h1>
                    <p className="text-gray-500 font-medium min-h-[24px]">
                        Bienvenido, <span className="text-indigo-600 font-bold uppercase">{nombre || 'Profesional'}</span>. Estado actual de tu gestión.
                    </p>
                </div>
                <div className="hidden md:block text-right">
                    <p className="text-xs font-bold text-gray-400 uppercase min-h-[16px]">Fecha de hoy</p>
                    <p className="font-bold text-gray-700 min-h-[20px]">
                        {new Date().toLocaleDateString('es-EC', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <StatCard label="Tengo" value={stats.estudiantes} icon={AlertCircle} color="bg-red-600" detail="Estudiantes asignados" />
                <StatCard label="NEE Registradas" value={stats.nee} icon={TrendingUp} color="bg-amber-600" detail="Necesidades Especiales" />
                <StatCard label="Mis Atenciones" value={stats.atenciones} icon={CheckCircle} color="bg-green-600" detail="Intervenciones este mes" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[300px]">
                        <h3 className="font-black text-gray-800 uppercase text-sm tracking-wider mb-4 flex items-center gap-2">
                            <Clock size={18} className="text-indigo-600" /> Próximos Seguimientos
                        </h3>
                        <div className="space-y-4 min-h-[180px]">
                            {proximos.length > 0 ? (
                                proximos.map((item, index) => (
                                    <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-xl border border-gray-100 hover:bg-white transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center font-black text-white text-xs">
                                                {item.nombres_apellidos ? item.nombres_apellidos.substring(0, 2).toUpperCase() : '??'}
                                            </div>
                                            <div>
                                                <p className="text-sm font-black text-gray-800 uppercase">{item.nombres_apellidos}</p>
                                                <p className="text-[10px] text-gray-500 font-bold uppercase">{item.curso} - PARALELO {item.paralelo}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-[10px] font-black text-indigo-600 uppercase">Cita</p>
                                            <span className="text-xs font-bold text-gray-700">
                                                {item.proxima_cita ? new Date(item.proxima_cita).toLocaleDateString('es-EC') : 'Sin fecha'}
                                            </span>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-center justify-center p-6 bg-gray-50 rounded-xl border border-gray-100 italic text-gray-400 text-xs uppercase font-bold tracking-widest min-h-[60px]">
                                    No hay seguimientos programados.
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="space-y-6">
                    <div className="bg-indigo-900 p-6 rounded-2xl shadow-xl text-white min-h-[250px]">
                        <h3 className="font-black uppercase text-[10px] tracking-[0.2em] text-indigo-300 mb-4 text-center min-h-[16px]">Perfil de Usuario</h3>
                        <div className="space-y-2 text-center min-h-[80px]">
                            <p className="text-2xl font-black leading-tight uppercase tracking-tight">{nombre || 'Usuario'}</p>
                            <div className="inline-block px-3 py-1 bg-indigo-700 rounded-lg text-[10px] font-black tracking-widest uppercase">
                                {rol || 'ROL'}
                            </div>
                        </div>
                        <div className="mt-8 pt-6 border-t border-indigo-800 text-center min-h-[40px]">
                            <p className="text-xs text-indigo-200 italic leading-relaxed">
                                "El acompañamiento integral es la base del éxito académico."
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;




