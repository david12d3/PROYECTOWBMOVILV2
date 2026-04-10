import { View, Text, StyleSheet, FlatList, Alert } from "react-native";
import { useState, useEffect, useContext } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import { Cliente } from "../models/Cliente";
import { AuthContext } from "../context/AuthContext";
import {
  crearCliente,
  obtenerClientes,
  actualizarCliente,
  eliminarClienteDB,
} from "../services/clienteService";

export default function HomeScreen() {

    //estado glogal logout
    //estados del home
  const { logout } = useContext(AuthContext);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [correo, setCorreo] = useState("");
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  //  Cargar clientes guardados
 useEffect(() => {
  cargarClientes();
}, []);

const cargarClientes = async () => {
  try {
    const data = await obtenerClientes();
    setClientes(data);
  } catch (error) {
    console.log("Error cargando clientes:", error);
  }
};

  //  Crear o  Editar cliente
const agregarCliente = async () => {
  if (!nombre || !apellido || !correo) {
    Alert.alert("Error", "Todos los campos son obligatorios");
    return;
  }

  try {
    if (clienteEditando) {
      await actualizarCliente(clienteEditando.id, {
        nombre,
        apellido,
        correo,
      });

      setClienteEditando(null);

    } else {
      await crearCliente({
        nombre,
        apellido,
        correo,
        fecha: new Date().toLocaleDateString(),
      });
    }

    setNombre("");
    setApellido("");
    setCorreo("");

    cargarClientes();

  } catch (error) {
    console.log("Error guardando cliente:", error);
    Alert.alert("Error", "No se pudo guardar el cliente");
  }
};

  //  Cargar cliente para editar
  const editarCliente = (cliente: Cliente) => {
    setNombre(cliente.nombre);
    setApellido(cliente.apellido);
    setCorreo(cliente.correo);
    setClienteEditando(cliente);
  };

  //  Eliminar cliente
const eliminarCliente = async (id: string) => {
  try {
    await eliminarClienteDB(id);
    cargarClientes();
  } catch (error) {
    console.log("Error eliminando cliente:", error);
    Alert.alert("Error", "No se pudo eliminar");
  }
};
  return (
    <View style={styles.container}>

      {/*  HEADER */}
      <View style={styles.header}>
        <Text style={styles.title}>Clientes</Text>
        <Button title="Salir" onPress={logout} />
      </View>

      {/*  FORMULARIO */}
      <Input placeholder="Nombre" value={nombre} onChangeText={setNombre} />
      <Input placeholder="Apellido" value={apellido} onChangeText={setApellido} />
      <Input placeholder="Correo" value={correo} onChangeText={setCorreo} />

      <Button 
        title={clienteEditando ? "Actualizar Cliente" : "Agregar Cliente"} 
        onPress={agregarCliente} 
      />

      {/*  LISTA */}
      <FlatList
        data={clientes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>

            <View style={styles.info}>
              <Text style={styles.nombre}>
                {item.nombre} {item.apellido}
              </Text>
              <Text style={styles.correo}>{item.correo}</Text>
              <Text style={styles.fecha}>{item.fecha}</Text>
            </View>

            <View style={styles.actions}>
              <Button title="✏️" onPress={() => editarCliente(item)} />
              <Button title="🗑️" onPress={() => eliminarCliente(item.id)} />
            </View>

          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f2f2f2",
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
  },

  itemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
  },

  info: {
    flex: 1,
  },

  nombre: {
    fontWeight: "bold",
    fontSize: 16,
  },

  correo: {
    color: "#555",
  },

  fecha: {
    fontSize: 12,
    color: "#888",
  },

  actions: {
    justifyContent: "center",
    gap: 5,
  },
});