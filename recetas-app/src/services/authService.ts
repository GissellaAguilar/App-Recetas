import type { UserProfile } from '../types/recipe';
import { auth, db, isFirebaseConfigured } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const USER_STORAGE_KEY = 'recetas_perfectas_user_profile';

const DEFAULT_USER: UserProfile = {
  uid: 'usuario-local',
  displayName: 'Mi Perfil de Cocinero',
  email: '',
  photoURL: '',
  bio: '',
  isProfilePrivate: false,
  defaultRecipePublic: true,
  followersCount: 0,
  followingCount: 0,
  createdAt: new Date().toISOString().split('T')[0]
};

function loadStoredUser(): UserProfile {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      // Limpiar perfil simulado previo
      if (parsed && parsed.email === 'gissella@recetasperfectas.com') {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEFAULT_USER));
        return DEFAULT_USER;
      }
      return parsed;
    }
  } catch (err) {
    console.warn('Error leyendo perfil de usuario local:', err);
  }
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(DEFAULT_USER));
  return DEFAULT_USER;
}

let currentUser: UserProfile = loadStoredUser();
type UserListener = (user: UserProfile) => void;
const listeners: Set<UserListener> = new Set();

function notifyListeners() {
  listeners.forEach(fn => fn(currentUser));
}

// Escuchar cambios de sesión si Firebase está configurado
if (isFirebaseConfigured && auth) {
  onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      // Intentar cargar perfil desde Firestore
      let profile: UserProfile = {
        uid: fbUser.uid,
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Cocinero',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || undefined,
        isProfilePrivate: false,
        defaultRecipePublic: true,
        followersCount: 0,
        followingCount: 0,
        createdAt: new Date().toISOString().split('T')[0]
      };

      if (db) {
        try {
          const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
          if (userDoc.exists()) {
            profile = { ...profile, ...userDoc.data() } as UserProfile;
          } else {
            await setDoc(doc(db, 'users', fbUser.uid), profile);
          }
        } catch (e) {
          console.warn('Error sincronizando perfil en Firestore:', e);
        }
      }

      currentUser = profile;
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      notifyListeners();
    }
  });
}

export const authService = {
  getCurrentUser(): UserProfile {
    return { ...currentUser };
  },

  isLoggedIn(): boolean {
    return Boolean(currentUser && currentUser.uid);
  },

  subscribe(listener: UserListener): () => void {
    listeners.add(listener);
    listener(currentUser);
    return () => {
      listeners.delete(listener);
    };
  },

  async updateProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    currentUser = {
      ...currentUser,
      ...updates
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));

    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'users', currentUser.uid), currentUser, { merge: true });
      } catch (err) {
        console.warn('Error guardando perfil en Firestore:', err);
      }
    }

    notifyListeners();
    return currentUser;
  },

  async updateUserProfile(updates: Partial<UserProfile>): Promise<UserProfile> {
    return this.updateProfile(updates);
  },

  async loginWithEmail(email: string, pass: string): Promise<UserProfile> {
    if (isFirebaseConfigured && auth) {
      await signInWithEmailAndPassword(auth, email, pass);
      return this.getCurrentUser();
    }
    // Modo local / demo
    currentUser = {
      ...currentUser,
      email,
      displayName: email.split('@')[0]
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async registerWithEmail(email: string, pass: string, displayName: string): Promise<UserProfile> {
    if (isFirebaseConfigured && auth) {
      await createUserWithEmailAndPassword(auth, email, pass);
      return this.updateProfile({ displayName });
    }
    currentUser = {
      ...currentUser,
      email,
      displayName
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async loginWithGoogle(): Promise<UserProfile> {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      return this.getCurrentUser();
    }
    currentUser = {
      ...currentUser,
      displayName: 'Usuario Google'
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async logout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    // Restablecer a usuario invitado limpio
    currentUser = {
      ...DEFAULT_USER,
      displayName: 'Invitado Culinario',
      email: 'invitado@recetasperfectas.com'
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
  }
};
