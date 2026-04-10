import { db } from "../config/firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Producto } from "../models/Producto";

const productosCollection = collection(db, "productos");

//  Crear producto
export const crearProducto = async (producto: Omit<Producto, "id">) => {
  const docRef = await addDoc(productosCollection, producto);
  return docRef.id;
};

//  Obtener productos
export const obtenerProductos = async (): Promise<Producto[]> => {
  const snapshot = await getDocs(productosCollection);

  return snapshot.docs.map((docu) => ({
    id: docu.id,
    ...docu.data(),
  })) as Producto[];
};

//  Editar producto
export const actualizarProducto = async (
  id: string,
  producto: Partial<Producto>
) => {
  const productoRef = doc(db, "productos", id);
  await updateDoc(productoRef, producto);
};

//  Eliminar producto
export const eliminarProductoDB = async (id: string) => {
  const productoRef = doc(db, "productos", id);
  await deleteDoc(productoRef);
};

// descontar stock producto
export const descontarStockProducto = async (
  id: string,
  nuevoStock: number
) => {
  const productoRef = doc(db, "productos", id);
  await updateDoc(productoRef, { stock: nuevoStock });
};