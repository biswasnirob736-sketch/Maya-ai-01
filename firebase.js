
import { initializeApp, getApps, getApp } from "firebase/app";

import {
  getAuth,
  GoogleAuthProvider
} from "firebase/auth";

import {
  getFirestore
} from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBFkGzGbbJ2QAp_MVrNrb1lq-KJ47kY7Fc",
  authDomain: "project-b11d36b7-67b1-4577-8fc.firebaseapp.com",
  projectId: "project-b11d36b7-67b1-4577-8fc",
  storageBucket: "project-b11d36b7-67b1-4577-8fc.firebasestorage.app",
  messagingSenderId: "226140571415",
  appId: "1:226140571415:web:48aef3507a1647b70bd952",
  measurementId: "G-Q2KJ156M1R"
};

const app = getApps().length
  ? getApp()
  : initializeApp(firebaseConfig);

export const auth = getAuth(app);

export const db = getFirestore(app);

export const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

export default app;
