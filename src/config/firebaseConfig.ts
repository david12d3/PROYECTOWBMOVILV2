import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyC3sZyBUUm703CQcxR-doty6x-_a2H0AuU",
  authDomain: "proyecto-web-movil-ecaa7.firebaseapp.com",
  projectId: "proyecto-web-movil-ecaa7",
  storageBucket: "proyecto-web-movil-ecaa7.firebasestorage.app",
  messagingSenderId: "530014018900",
  appId: "1:530014018900:web:a4bd4a8ea98c97fcfc3cc1"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);