import React, { createContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

//creo un almacen global en la app para el usuario
export const AuthContext = createContext<any>(null);

//componente provider acceso al login a toda la app
export const AuthProvider = ({ children }: any) => {

    //estados para guardar sesión 
  const [user, setUser] = useState(null);

  // Cargar sesión guardada
  useEffect(() => {
    const loadUser = async () => {
      const storedUser = await AsyncStorage.getItem("user");

      if (storedUser) {
        setUser(JSON.parse(storedUser));
      }
     };
    loadUser();
  }, []);

  //funcion global para login
  const login = async (userData: any) => {
    setUser(userData);
    await AsyncStorage.setItem("user", JSON.stringify(userData));
  };

  //funcion para logout
  const logout = async () => {
    setUser(null);
    await AsyncStorage.removeItem("user");
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};