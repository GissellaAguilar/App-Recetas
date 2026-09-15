import { initializeApp, getApps } from 'firebase/app';
import type { FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  initializeFirestore, 
  persistentLocalCache, 
  persistentMultipleTabManager,
  Firestore,
  collection,
  getDocs,
  limit,
  query
} from 'firebase/firestore';
import { getStorage } from 'firebase/storage';
import type { FirebaseStorage } from 'firebase/storage';
import { getAuth, browserLocalPersistence, setPersistence } from 'firebase/auth';
import type { Auth } from 'firebase/auth';

const STORAGE_KEY = 'recetas_perfectas_firebase_config';

export interface FirebaseConfigObject {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export function loadFirebaseConfig(): FirebaseConfigObject {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn('Error leyendo firebase config de localStorage:', e);
  }

  return {
    apiKey: (import.meta as any).env?.VITE_FIREBASE_API_KEY || '',
    authDomain: (import.meta as any).env?.VITE_FIREBASE_AUTH_DOMAIN || '',
    projectId: (import.meta as any).env?.VITE_FIREBASE_PROJECT_ID || '',
    storageBucket: (import.meta as any).env?.VITE_FIREBASE_STORAGE_BUCKET || '',
    messagingSenderId: (import.meta as any).env?.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: (import.meta as any).env?.VITE_FIREBASE_APP_ID || ''
  };
}

export function saveFirebaseConfig(config: Partial<FirebaseConfigObject>): void {
  const current = loadFirebaseConfig();
  const merged = { ...current, ...config };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
}

export function clearStoredFirebaseConfig(): void {
  localStorage.removeItem(STORAGE_KEY);
}

const firebaseConfig = loadFirebaseConfig();

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && 
  firebaseConfig.projectId && 
  firebaseConfig.apiKey !== 'tu-api-key' &&
  !firebaseConfig.apiKey.includes('tu_firebase')
);

let app: FirebaseApp | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;
let auth: Auth | null = null;

if (isFirebaseConfigured) {
  try {
    app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
    
    try {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      });
    } catch {
      db = getFirestore(app);
    }

    storage = getStorage(app);
    auth = getAuth(app);
    setPersistence(auth, browserLocalPersistence).catch(() => {});
  } catch (error) {
    console.warn('Firebase no pudo inicializarse con la configuración dada, usando almacenamiento local:', error);
  }
}

export async function testFirebaseConnection(): Promise<{ success: boolean; message: string }> {
  if (!isFirebaseConfigured || !db) {
    return {
      success: false,
      message: 'Firebase no está configurado. Añade tu apiKey y projectId en .env o en Ajustes.'
    };
  }

  try {
    const q = query(collection(db, 'recipes'), limit(1));
    await getDocs(q);
    return {
      success: true,
      message: '¡Conexión a Firestore y Firebase Auth establecida con éxito! ✨'
    };
  } catch (err: any) {
    return {
      success: false,
      message: `Error al conectar con Firestore: ${err.message || err}`
    };
  }
}

export { app, db, storage, auth };
