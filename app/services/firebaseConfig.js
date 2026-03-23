// /app/services/firebaseConfig.js
import { initializeApp, getApps, getApp } from "@firebase/app";
import { getFirestore } from "@firebase/firestore";
import { initializeAuth, getReactNativePersistence } from "firebase/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const firebaseConfig = {
  apiKey: "AIzaSyBM2otx-LBdJLj8eaEVSMf7RR5OaErYloU",
  authDomain: "parkingapp-b9f73.firebaseapp.com",
  projectId: "parkingapp-b9f73",
  storageBucket: "parkingapp-b9f73.appspot.com",
  messagingSenderId: "465505946709",
  appId: "1:465505946709:web:1544aea8a61a7e57c718dc",
  measurementId: "G-HDD813C6HX"
};

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();

// Инициализация Auth с AsyncStorage
export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const db = getFirestore(app);
