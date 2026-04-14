import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAg5U38WmemoaiJXCSFGN0BfOpX1fShKSM",
  authDomain: "seraxa-9a3a3.firebaseapp.com",
  projectId: "seraxa-9a3a3",
  storageBucket: "seraxa-9a3a3.firebasestorage.app",
  messagingSenderId: "474298714685",
  appId: "1:474298714685:web:7375759976c28734363854",
  measurementId: "G-1Q009GRZB0"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;
