import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const loginEmail = (email: string, password: string) =>
    signInWithEmailAndPassword(auth, email, password);

  const registerEmail = (email: string, password: string) =>
    createUserWithEmailAndPassword(auth, email, password);

  const loginGoogle = () =>
    signInWithPopup(auth, googleProvider);

  const resetPassword = (email: string) =>
    sendPasswordResetEmail(auth, email);

  const logout = () => signOut(auth);

  return { user, loading, loginEmail, registerEmail, loginGoogle, resetPassword, logout };
}
