import {
    doc,
    getDoc,
    setDoc,
    updateDoc,
  } from 'firebase/firestore';
  import { db } from './firebase';
  
  // ── Salva tutti i dati di un anno ──────────────────────────
  export const saveYearDataFS = async (
    userId: string,
    year: number,
    data: object
  ) => {
    const ref = doc(db, 'users', userId, 'years', String(year));
    await setDoc(ref, data, { merge: true });
  };
  
  // ── Leggi tutti i dati di un anno ─────────────────────────
  export const getYearDataFS = async (
    userId: string,
    year: number
  ) => {
    const ref = doc(db, 'users', userId, 'years', String(year));
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  };
  
  // ── Salva impostazioni utente ──────────────────────────────
  export const saveSettingsFS = async (
    userId: string,
    settings: object
  ) => {
    const ref = doc(db, 'users', userId, 'settings', 'main');
    await setDoc(ref, settings, { merge: true });
  };
  
  // ── Leggi impostazioni utente ──────────────────────────────
  export const getSettingsFS = async (userId: string) => {
    const ref = doc(db, 'users', userId, 'settings', 'main');
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  };
  
  // ── Salva profilo utente ───────────────────────────────────
  export const saveProfileFS = async (
    userId: string,
    profile: object
  ) => {
    const ref = doc(db, 'users', userId, 'profile', 'main');
    await setDoc(ref, profile, { merge: true });
  };
  
  // ── Leggi profilo utente ───────────────────────────────────
  export const getProfileFS = async (userId: string) => {
    const ref = doc(db, 'users', userId, 'profile', 'main');
    const snap = await getDoc(ref);
    return snap.exists() ? snap.data() : null;
  };