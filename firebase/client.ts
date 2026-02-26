// Import the functions you need from the SDKs you need
import { initializeApp,getApp,getApps } from "firebase/app";
// import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
import {getAuth} from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
const firebaseConfig = {
  apiKey: "AIzaSyD_xsR5aKJoK5FdOiSMGJ7-zNbvvq_TanI",
  authDomain: "prepwise2-7300d.firebaseapp.com",
  projectId: "prepwise2-7300d",
  storageBucket: "prepwise2-7300d.firebasestorage.app",
  messagingSenderId: "306242318450",
  appId: "1:306242318450:web:367489b2151c8c3e0112eb",
  measurementId: "G-0ST0Z5SLXP"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
// const analytics = getAnalytics(app);

export const auth = getAuth(app);
export const db = getFirestore(app);