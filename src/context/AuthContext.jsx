// src/context/AuthContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // 1. EFECTO DE CARGA INICIAL: Se ejecuta cuando abres o refrescas la app
    useEffect(() => {
        const cargarSesionPersistente = () => {
            try {
                const storedUser = localStorage.getItem('user');
                const token = localStorage.getItem('token');

                if (token && storedUser) {
                    // Si existen datos, los subimos al estado de React
                    setUser(JSON.parse(storedUser));
                }
            } catch (error) {
                console.error("Error al recuperar la sesión:", error);
                localStorage.clear(); // Limpiamos si los datos están corruptos
            } finally {
                // IMPORTANTÍSIMO: Pase lo que pase, dejamos de cargar
                setLoading(false);
            }
        };

        cargarSesionPersistente();
    }, []);

    // 2. FUNCIÓN DE LOGIN: La llamarás desde tu LoginCard
    const login = (token, userData) => {
        // Guardamos en el disco (localStorage)
        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        
        // Actualizamos el estado de React (Cerebro)
        setUser(userData);
        setLoading(false); // Apagamos la carga para que el PrivateRoute deje pasar
    };

    // 3. FUNCIÓN DE LOGOUT: La llamarás desde el Topbar
    const logout = () => {
        // Limpiamos todo
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setUser(null);
        setLoading(false);
        
        // No es necesario recargar, React detectará que user es null 
        // y te mandará al "/" automáticamente por el PrivateRoute
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

// Hook personalizado para usar el contexto fácilmente
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth debe usarse dentro de un AuthProvider');
    }
    return context;
};


