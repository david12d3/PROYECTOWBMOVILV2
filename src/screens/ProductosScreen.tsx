import { View, Text, StyleSheet, FlatList, Alert } from "react-native";
import { useState, useEffect } from "react";
import Input from "../components/Input";
import Button from "../components/Button";
import { Producto } from "../models/Producto";
import {
  crearProducto,
  obtenerProductos,
  actualizarProducto,
  eliminarProductoDB,
} from "../services/productoService";

export default function ProductosScreen() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [valorUnitario, setValorUnitario] = useState("");
  const [stock, setStock] = useState("");
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);

  useEffect(() => {
    cargarProductos();
  }, []);

  const cargarProductos = async () => {
    try {
      const data = await obtenerProductos();
      setProductos(data);
    } catch (error) {
      console.log("Error cargando productos:", error);
    }
  };

  const guardarProducto = async () => {
    if (!nombre || !descripcion || !valorUnitario || !stock) {
      Alert.alert("Error", "Todos los campos son obligatorios");
      return;
    }

    try {
      if (productoEditando) {
        await actualizarProducto(productoEditando.id, {
          nombre,
          descripcion,
          valorUnitario: Number(valorUnitario),
          stock: Number(stock),
        });

        setProductoEditando(null);
      } else {
        await crearProducto({
          nombre,
          descripcion,
          valorUnitario: Number(valorUnitario),
          stock: Number(stock),
        });
      }

      setNombre("");
      setDescripcion("");
      setValorUnitario("");
      setStock("");

      cargarProductos();

    } catch (error) {
      console.log("Error guardando producto:", error);
      Alert.alert("Error", "No se pudo guardar");
    }
  };

  const editarProducto = (producto: Producto) => {
    setNombre(producto.nombre);
    setDescripcion(producto.descripcion);
    setValorUnitario(producto.valorUnitario.toString());
    setStock(producto.stock.toString());
    setProductoEditando(producto);
  };

  const eliminarProducto = async (id: string) => {
    try {
      await eliminarProductoDB(id);
      cargarProductos();
    } catch (error) {
      console.log("Error eliminando:", error);
      Alert.alert("Error", "No se pudo eliminar");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Productos</Text>

      <Input placeholder="Nombre" value={nombre} onChangeText={setNombre} />
      <Input
        placeholder="Descripción"
        value={descripcion}
        onChangeText={setDescripcion}
      />
      <Input
        placeholder="Valor Unitario"
        value={valorUnitario}
        onChangeText={setValorUnitario}
        keyboardType="numeric"
      />
      <Input
        placeholder="Stock"
        value={stock}
        onChangeText={setStock}
        keyboardType="numeric"
      />

      <Button
        title={productoEditando ? "Actualizar Producto" : "Agregar Producto"}
        onPress={guardarProducto}
      />

      <FlatList
        data={productos}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.itemContainer}>
            <View style={styles.info}>
              <Text style={styles.nombre}>{item.nombre}</Text>
              <Text>{item.descripcion}</Text>
              <Text>$ {item.valorUnitario}</Text>
              <Text>Stock: {item.stock}</Text>
            </View>

            <View style={styles.actions}>
              <Button title="✏️" onPress={() => editarProducto(item)} />
              <Button title="🗑️" onPress={() => eliminarProducto(item.id)} />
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
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 15,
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
  actions: {
    gap: 5,
  },
});