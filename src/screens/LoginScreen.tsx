import React, { useState, useContext } from "react";
import { View, Text, StyleSheet, Alert } from "react-native";
import Input from "../components/Input";
import Button from "../components/Button";
import { AuthContext } from "../context/AuthContext";
  import { Platform } from "react-native";

export default function LoginScreen({ navigation }: any) {

    //Para guardar la sesión globalmente en la app
    const { login } = useContext(AuthContext);

    //estados para guardar correo y contraseña
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

//función de mostrar alertas que funciona para web y móvil
const mostrarAlerta = (titulo: string, mensaje: string) => {
  if (Platform.OS === "web") {
    alert(`${titulo}: ${mensaje}`);
  } else {
    Alert.alert(titulo, mensaje);
  }
};

  //función del login que se ejecuta al presionar el botón
 const handleLogin = () => {
  if (!email.trim() || !password.trim()) {
    mostrarAlerta("Error", "Completa todos los campos");
    return;
  }
 //usuario simulado 
  const user = {
    email: "admin@gmail.com",
    password: "123456",
  };

  if (
    email.toLowerCase() === user.email &&
    password === user.password
  ) {
    mostrarAlerta("Éxito", "Bienvenido 👋");
    login(user);
  } else {
    mostrarAlerta("Error", "Credenciales incorrectas");
  }
};
//parte visual
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Bienvenido a mi app</Text>

      <Input 
        placeholder="Correo"
        value={email}
        onChangeText={setEmail}
      />

      <Input 
        placeholder="Contraseña"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <Button 
        title="Iniciar sesión" 
        onPress={handleLogin}
      />

      <Text style={styles.footer}>
        ¿No tienes cuenta? Regístrate
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f2f2f2",
    paddingHorizontal: 30,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    marginBottom: 30,
  },
  footer: {
    marginTop: 20,
    color: "#555",
  },
});