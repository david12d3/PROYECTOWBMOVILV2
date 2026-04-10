
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useEffect, useMemo, useState } from "react";
import Input from "../components/Input";
import Button from "../components/Button";
import { Cliente } from "../models/Cliente";
import { Producto } from "../models/Producto";
import { obtenerClientes } from "../services/clienteService";
import {
  obtenerProductos,
  descontarStockProducto,
} from "../services/productoService";
import { crearEncabezado, crearDetalle } from "../services/compraService";

export default function CompraScreen() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] =
    useState<Cliente | null>(null);
  const [productoSeleccionado, setProductoSeleccionado] =
    useState<Producto | null>(null);
  const [cantidad, setCantidad] = useState("");
  const [carrito, setCarrito] = useState<any[]>([]);

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const dataClientes = await obtenerClientes();
      const dataProductos = await obtenerProductos();
      setClientes(dataClientes);
      setProductos(dataProductos);
    } catch (error) {
      console.log("Error cargando datos:", error);
    }
  };

  const subtotalAcumulado = useMemo(
    () => carrito.reduce((acc, item) => acc + item.subtotal, 0),
    [carrito]
  );

  const agregarAlCarrito = () => {
    if (!clienteSeleccionado || !productoSeleccionado || !cantidad) {
      alert("Selecciona cliente, producto y cantidad");
      return;
    }

    const cantidadNum = Number(cantidad);

    if (cantidadNum <= 0) {
      alert("Cantidad inválida");
      return;
    }

    if (cantidadNum > productoSeleccionado.stock) {
      alert("No hay suficiente stock");
      return;
    }

    const nuevoItem = {
      idProducto: productoSeleccionado.id,
      nombre: productoSeleccionado.nombre,
      cantidad: cantidadNum,
      valorUnitario: productoSeleccionado.valorUnitario,
      subtotal: cantidadNum * productoSeleccionado.valorUnitario,
    };

    setCarrito([...carrito, nuevoItem]);
    setCantidad("");
  };

  const guardarCompra = async () => {
    if (!clienteSeleccionado || carrito.length === 0) {
      alert("Debes seleccionar cliente y agregar productos");
      return;
    }

    try {
      const idEncabezado = await crearEncabezado({
        idCliente: clienteSeleccionado.id,
        fecha: new Date().toLocaleDateString(),
        subTotal: subtotalAcumulado,
        total: subtotalAcumulado,
        descuentoTotal: 0,
        estado: "Pagado",
      });

      for (const item of carrito) {
        await crearDetalle({
          idEncabezado,
          idProducto: item.idProducto,
          cantidad: item.cantidad,
          valor: item.subtotal,
        });

        const productoActual = productos.find(
          (p) => p.id === item.idProducto
        );

        if (productoActual) {
          const nuevoStock = productoActual.stock - item.cantidad;
          await descontarStockProducto(productoActual.id, nuevoStock);
        }
      }

      alert("Compra guardada con éxito");
      setCarrito([]);
      setCantidad("");
      setProductoSeleccionado(null);
      cargarDatos();
    } catch (error) {
      console.log("Error guardando compra:", error);
      alert("No se pudo guardar la compra");
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detalle de Compra</Text>

      <Text style={styles.sectionTitle}>Selecciona cliente</Text>
      {clientes.map((cliente) => (
        <TouchableOpacity
          key={cliente.id}
          style={[
            styles.card,
            clienteSeleccionado?.id === cliente.id && styles.cardSeleccionada,
          ]}
          onPress={() => setClienteSeleccionado(cliente)}
        >
          <Text>
            {cliente.nombre} {cliente.apellido}
          </Text>
        </TouchableOpacity>
      ))}

      <View style={styles.encabezadoBox}>
        <Text style={styles.encabezadoTitle}>Encabezado de Compra</Text>
        <Text>ID Factura: {Date.now()}</Text>
        <Text>
          Cliente: {clienteSeleccionado ? `${clienteSeleccionado.nombre} ${clienteSeleccionado.apellido}` : "No seleccionado"}
        </Text>
        <Text>Estado: Pagado</Text>
        <Text>Fecha: {new Date().toLocaleDateString()}</Text>
      </View>

      <Text style={styles.sectionTitle}>Selecciona producto</Text>
      {productos.map((producto) => (
        <TouchableOpacity
          key={producto.id}
          style={[
            styles.card,
            productoSeleccionado?.id === producto.id && styles.cardSeleccionada,
          ]}
          onPress={() => setProductoSeleccionado(producto)}
        >
          <Text>
            {producto.nombre} - Stock: {producto.stock}
          </Text>
        </TouchableOpacity>
      ))}

      <Input
        placeholder="Cantidad"
        value={cantidad}
        onChangeText={setCantidad}
        keyboardType="numeric"
      />

      <Button title="Agregar al carrito" onPress={agregarAlCarrito} />

      <Text style={styles.sectionTitle}>Detalle de Compra</Text>

      <View style={styles.tableHeader}>
        <Text style={[styles.col, styles.headerCell]}>Producto</Text>
        <Text style={[styles.col, styles.headerCell]}>Cant.</Text>
        <Text style={[styles.col, styles.headerCell]}>V. Unit</Text>
        <Text style={[styles.col, styles.headerCell]}>Subtotal</Text>
      </View>

      {carrito.map((item, index) => (
        <View key={index} style={styles.tableRow}>
          <Text style={styles.col}>{item.nombre}</Text>
          <Text style={styles.col}>{item.cantidad}</Text>
          <Text style={styles.col}>$ {item.valorUnitario}</Text>
          <Text style={styles.col}>$ {item.subtotal}</Text>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => {
              const nuevoCarrito = carrito.filter((_, i) => i !== index);
              setCarrito(nuevoCarrito);
            }}
          >
            <Text style={styles.deleteButtonText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}

      <View style={styles.totalBox}>
        <Text style={styles.totalText}>Subtotal: $ {subtotalAcumulado}</Text>
        <Text style={styles.totalText}>Total a pagar: $ {subtotalAcumulado}</Text>
      </View>

      <Button title="Guardar Compra" onPress={guardarCompra} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f2f2f2",
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },
  card: {
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 10,
    marginBottom: 8,
  },
  cardSeleccionada: {
    borderWidth: 2,
    borderColor: "#007bff",
  },
  encabezadoBox: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginTop: 15,
  },
  encabezadoTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#e9ecef",
    padding: 10,
    borderRadius: 8,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "#fff",
    padding: 10,
    marginTop: 5,
    borderRadius: 8,
  },
  col: {
    flex: 1,
    fontSize: 12,
  },
  headerCell: {
    color: "#222",
    fontWeight: "bold",
  },
  deleteButton: {
    backgroundColor: "#dc3545",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "center",
  },
  deleteButtonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  totalBox: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 20,
  },
  totalText: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
  },
});
