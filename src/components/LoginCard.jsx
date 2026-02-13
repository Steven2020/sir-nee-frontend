// src/components/LoginCard.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios'; // 

const LoginCard = () => {
    const navigate = useNavigate(); 
    const { login } = useAuth(); 
    
    const [usuario, setUsuario] = useState(''); 
    const [contrasena, setContrasena] = useState(''); 
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    
    const handleSubmit = async (e) => {
        e.preventDefault(); 
        setLoading(true);
        setError(null);
        setSuccess(false);

        try {
            // 1. Usamos 'api.post' en lugar de fetch. 
            // 2. Solo ponemos el endpoint '/auth/login' (Axios ya sabe la URL base).
            const response = await api.post('/auth/login', { 
                email: usuario, 
                password: contrasena 
            });

            // 3. En Axios, los datos vienen en .data directamente
            const data = response.data;

            // 4. Ejecutamos la función de login del contexto
            // IMPORTANTE: Verifica si tu AuthContext espera (user, token) o (token, user)
            login(data.token, data.user); 
            
            setSuccess(true);
            
            setTimeout(() => {
                navigate('/dashboard'); 
            }, 1000); 

        } catch (err) {
            // 5. Gestión de errores con Axios
            console.error("Error en login:", err);
            const mensajeError = err.response?.data?.message || 'Error en el inicio de sesión.';
            setError(mensajeError);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-gray-50 p-4">
            {/* Logo */}
            <div className="absolute top-8 left-8 flex items-center">
                <div className="w-3 h-3 bg-amber-500 transform rotate-45 mr-1"></div> 
                <span className="text-gray-800 font-serif font-bold text-lg">Adolfo Valarezo DECE</span>
            </div>

            {/* Tarjeta */}
            <div className="w-full max-w-sm md:max-w-md p-6 md:p-10 bg-white rounded-2xl shadow-2xl">
                <h1 className="text-2xl md:text-3xl font-bold text-gray-800 mb-8 text-center">
                    Iniciar sesión
                </h1>

                {error && (
                    <div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm font-medium">
                        {error}
                    </div>
                )}
                {success && (
                    <div className="bg-green-50 border border-green-300 text-green-700 px-4 py-3 rounded-lg mb-4 text-sm font-medium">
                        ¡Acceso concedido! Redirigiendo...
                    </div>
                )}

                <form onSubmit={handleSubmit}> 
                    <div className="mb-4">
                        <label htmlFor="usuario" className="block text-gray-800 font-medium mb-1">Usuario</label>
                        <input
                            type="email" // Cambiado a email para mejor validación
                            id="usuario"
                            placeholder="correo@ejemplo.com"
                            value={usuario}
                            onChange={(e) => setUsuario(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>

                    <div className="mb-8">
                        <label htmlFor="contrasena" className="block text-gray-800 font-medium mb-1">Contraseña</label>
                        <input
                            type="password"
                            id="contrasena"
                            placeholder="********"
                            value={contrasena}
                            onChange={(e) => setContrasena(e.target.value)}
                            required
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className={`w-full font-semibold py-3 px-4 rounded-lg duration-300 shadow-lg transform active:scale-95
                          ${loading ? 'bg-gray-400' : 'bg-amber-500 hover:bg-amber-600 text-white'}`}
                    >
                        {loading ? 'Verificando...' : 'Acceder'}
                    </button>
                </form>
            </div>
        </div>
    );
};

export default LoginCard;



