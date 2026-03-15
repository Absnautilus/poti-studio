import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyC9R7zptrbDKC06xodqQyP9twGDEKrLQUM",
  authDomain: "the-planner-84b88.firebaseapp.com",
  projectId: "the-planner-84b88",
  storageBucket: "the-planner-84b88.firebasestorage.app",
  messagingSenderId: "938137207790",
  appId: "1:938137207790:web:097f00698fe3244e0744ff",
  measurementId: "G-T69BZXR7MK"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);
