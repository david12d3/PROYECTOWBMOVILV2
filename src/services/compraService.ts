import { db } from "../config/firebaseConfig";
import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  deleteDoc,
} from "firebase/firestore";
import { Encabezado } from "../models/Encabezado";
import { Detalle } from "../models/Detalle";

const encabezadosCollection = collection(db, "encabezados");
const detallesCollection = collection(db, "detalles");

//  Crear encabezado
export const crearEncabezado = async (encabezado: Omit<Encabezado, "id">) => {
  const docRef = await addDoc(encabezadosCollection, encabezado);
  return docRef.id;
};

//  Crear detalle
export const crearDetalle = async (detalle: Omit<Detalle, "id">) => {
  const docRef = await addDoc(detallesCollection, detalle);
  return docRef.id;
};

//  Obtener encabezados
export const obtenerEncabezados = async (): Promise<Encabezado[]> => {
  const snapshot = await getDocs(encabezadosCollection);
  return snapshot.docs.map((docu) => ({
    id: docu.id,
    ...docu.data(),
  })) as Encabezado[];
};

//  Obtener detalles por encabezado
export const obtenerDetallesPorEncabezado = async (
  idEncabezado: string
): Promise<Detalle[]> => {
  const snapshot = await getDocs(detallesCollection);
  return snapshot.docs
    .filter((d) => d.data().idEncabezado === idEncabezado)
    .map((d) => ({ id: d.id, ...d.data() })) as Detalle[];
};