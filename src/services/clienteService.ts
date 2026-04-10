import { db } from "../config/firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "firebase/firestore";
import { Cliente } from "../models/Cliente";

const clientesCollection = collection(db, "clientes");

//  Crear cliente
export const crearCliente = async (cliente: Omit<Cliente, "id">) => {
  const docRef = await addDoc(clientesCollection, cliente);
  return docRef.id;
};

//  Obtener clientes
export const obtenerClientes = async (): Promise<Cliente[]> => {
  const snapshot = await getDocs(clientesCollection);

  return snapshot.docs.map((docu) => ({
    id: docu.id,
    ...docu.data(),
  })) as Cliente[];
};

//  Editar cliente
export const actualizarCliente = async (
  id: string,
  cliente: Partial<Cliente>
) => {
  const clienteRef = doc(db, "clientes", id);
  await updateDoc(clienteRef, cliente);
};

//  Eliminar cliente
export const eliminarClienteDB = async (id: string) => {
  const clienteRef = doc(db, "clientes", id);
  await deleteDoc(clienteRef);
};