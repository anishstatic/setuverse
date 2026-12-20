
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey:import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: "setuverse-5dd93.firebaseapp.com",
  projectId: "setuverse-5dd93",
  storageBucket: "setuverse-5dd93.firebasestorage.app",
  messagingSenderId: "4276701398",
  appId: "1:4276701398:web:1588fd36c5812a6e29a177"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

export const auth = getAuth(app)
export const googleProvider = new GoogleAuthProvider()