import { useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  sendPasswordResetEmail,
  signOut,
  type User,
} from 'firebase/auth';
import { auth, googleProvider } from './firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRedirectResult(auth).catch(console.error);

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

  const loginGoogle = () => {
    const isMobile = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
    if (isMobile) return signInWithRedirect(auth, googleProvider);
    return signInWithPopup(auth, googleProvider);
  };

  const resetPassword = (email: string) =>
    sendPasswordResetEmail(auth, email);

  const logout = () => signOut(auth);

  return { user, loading, loginEmail, registerEmail, loginGoogle, resetPassword, logout };
}
