// Import the functions you need
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getAnalytics } from "firebase/analytics";

// Your Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDGIwz2tO_jA2lyamOt0vBg-r6FOSelWw0",
  authDomain: "guard-55d70.firebaseapp.com",
  projectId: "guard-55d70",
  storageBucket: "guard-55d70.firebasestorage.app",
  messagingSenderId: "68057369482",
  appId: "1:68057369482:web:dda156018dddc5fdb69673",
  measurementId: "G-BPFMWP3ZZG"
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);

// 🔹 Initialize Analytics (optional)
const analytics = getAnalytics(app);

// 🔹 Initialize Firebase Authentication and export it
export const auth = getAuth(app);

export default app;
