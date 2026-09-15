import type { UserProfile } from '../types/recipe';
import { auth, db, isFirebaseConfigured } from './firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  getAdditionalUserInfo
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
  createdAt: new Date().toISOString().split('T')[0],
  hasCompletedTutorial: false,
  isNewUser: false
};

function loadStoredUser(): UserProfile {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.email === 'gissella@recetasperfectas.com' || parsed.email === 'invitado@recetasperfectas.com')) {
        localStorage.removeItem(USER_STORAGE_KEY);
        return DEFAULT_USER;
      }
      return parsed;
    }
  } catch (err) {
    console.warn('Error leyendo perfil de usuario local:', err);
  }
  return DEFAULT_USER;
}

let currentUser: UserProfile = loadStoredUser();
type UserListener = (user: UserProfile) => void;
const listeners: Set<UserListener> = new Set();

function notifyListeners() {
  listeners.forEach(fn => fn(currentUser));
}

let authReady = !isFirebaseConfigured || !auth;
const readyCallbacks: Array<() => void> = [];

function setAuthReady() {
  if (!authReady) {
    authReady = true;
    readyCallbacks.forEach(cb => cb());
    readyCallbacks.length = 0;
  }
}

// Escuchar cambios de sesión si Firebase está configurado
if (isFirebaseConfigured && auth) {
  onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      const localTutorialFlag = localStorage.getItem(`recetas_tutorial_completed_${fbUser.uid}`) === 'true';

      let profile: UserProfile = {
        uid: fbUser.uid,
        displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Cocinero',
        email: fbUser.email || '',
        photoURL: fbUser.photoURL || undefined,
        isProfilePrivate: false,
        defaultRecipePublic: true,
        followersCount: 0,
        followingCount: 0,
        createdAt: new Date().toISOString().split('T')[0],
        hasCompletedTutorial: localTutorialFlag,
        isNewUser: false
      };

      if (db) {
        try {
          const userDoc = await getDoc(doc(db, 'users', fbUser.uid));
          if (userDoc.exists()) {
            const data = userDoc.data();
            profile = { 
              ...profile, 
              ...data,
              hasCompletedTutorial: Boolean(data.hasCompletedTutorial || localTutorialFlag)
            } as UserProfile;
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
    } else {
      currentUser = { ...DEFAULT_USER };
      localStorage.removeItem(USER_STORAGE_KEY);
      notifyListeners();
    }
    setAuthReady();
  });
}

export const authService = {
  isAuthReady(): boolean {
    return authReady;
  },

  waitForAuthReady(): Promise<void> {
    if (authReady) return Promise.resolve();
    return new Promise(resolve => {
      readyCallbacks.push(resolve);
    });
  },

  isAuthenticated(): boolean {
    if (isFirebaseConfigured && auth) {
      return Boolean(auth.currentUser && currentUser.email);
    }
    return Boolean(currentUser.email && currentUser.uid !== 'usuario-local' && currentUser.email !== 'invitado@recetasperfectas.com');
  },

  getCurrentUser(): UserProfile {
    return { ...currentUser };
  },

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  },

  subscribe(listener: UserListener): () => void {
    listeners.add(listener);
    listener(currentUser);
    return () => {
      listeners.delete(listener);
    };
  },

  async completeTutorial(): Promise<void> {
    currentUser = {
      ...currentUser,
      hasCompletedTutorial: true,
      isNewUser: false
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    localStorage.setItem(`recetas_tutorial_completed_${currentUser.uid}`, 'true');

    if (isFirebaseConfigured && db && auth?.currentUser) {
      try {
        await setDoc(doc(db, 'users', currentUser.uid), { hasCompletedTutorial: true }, { merge: true });
      } catch (err) {
        console.warn('Error marcando tutorial como completado en Firestore:', err);
      }
    }
    notifyListeners();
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
      // Las cuentas por email existentes se asumen con tutorial completado a menos que su perfil indique lo contrario
      const localTutorial = localStorage.getItem(`recetas_tutorial_completed_${currentUser.uid}`) === 'true';
      currentUser = {
        ...currentUser,
        isNewUser: false,
        hasCompletedTutorial: currentUser.hasCompletedTutorial ?? (localTutorial || true)
      };
      notifyListeners();
      return this.getCurrentUser();
    }
    // Modo local / demo
    const localTutorial = localStorage.getItem(`recetas_tutorial_completed_${email}`) === 'true';
    currentUser = {
      ...currentUser,
      uid: 'user-' + btoa(email).replace(/=/g, ''),
      email,
      displayName: email.split('@')[0],
      isNewUser: false,
      hasCompletedTutorial: localTutorial || true
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async registerWithEmail(email: string, pass: string, displayName: string): Promise<UserProfile> {
    if (isFirebaseConfigured && auth) {
      const cred = await createUserWithEmailAndPassword(auth, email, pass);
      const uid = cred.user.uid;
      const newProfile: UserProfile = {
        uid,
        displayName: displayName || email.split('@')[0],
        email,
        followersCount: 0,
        followingCount: 0,
        defaultRecipePublic: true,
        isProfilePrivate: false,
        createdAt: new Date().toISOString().split('T')[0],
        hasCompletedTutorial: false,
        isNewUser: true
      };

      if (db) {
        try {
          await setDoc(doc(db, 'users', uid), newProfile);
        } catch (e) {
          console.warn('Error guardando nuevo usuario en Firestore:', e);
        }
      }

      currentUser = newProfile;
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      notifyListeners();
      return currentUser;
    }

    // Modo local / demo
    currentUser = {
      ...currentUser,
      uid: 'user-' + btoa(email).replace(/=/g, ''),
      email,
      displayName: displayName || email.split('@')[0],
      hasCompletedTutorial: false,
      isNewUser: true
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async loginWithGoogle(): Promise<UserProfile> {
    if (isFirebaseConfigured && auth) {
      const provider = new GoogleAuthProvider();
      provider.addScope('profile');
      provider.addScope('email');
      provider.setCustomParameters({
        prompt: 'select_account'
      });
      const result = await signInWithPopup(auth, provider);
      const additional = getAdditionalUserInfo(result);
      const isNew = Boolean(
        additional?.isNewUser || 
        result.user.metadata.creationTime === result.user.metadata.lastSignInTime
      );

      const localTutorial = localStorage.getItem(`recetas_tutorial_completed_${result.user.uid}`) === 'true';
      const hasCompleted = !isNew || localTutorial;

      currentUser = {
        ...currentUser,
        uid: result.user.uid,
        displayName: result.user.displayName || result.user.email?.split('@')[0] || 'Cocinero',
        email: result.user.email || '',
        photoURL: result.user.photoURL || undefined,
        isNewUser: isNew && !localTutorial,
        hasCompletedTutorial: hasCompleted
      };

      if (db) {
        try {
          await setDoc(doc(db, 'users', result.user.uid), {
            displayName: currentUser.displayName,
            email: currentUser.email,
            photoURL: currentUser.photoURL || null,
            hasCompletedTutorial: hasCompleted
          }, { merge: true });
        } catch (e) {
          console.warn('Error sincronizando Google user en Firestore:', e);
        }
      }

      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      notifyListeners();
      return this.getCurrentUser();
    }

    currentUser = {
      ...currentUser,
      uid: 'google-demo-user',
      displayName: 'Usuario Google',
      email: 'google_user@demo.com',
      isNewUser: true,
      hasCompletedTutorial: false
    };
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
    notifyListeners();
    return currentUser;
  },

  async logout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
    }
    currentUser = {
      ...DEFAULT_USER,
      email: ''
    };
    localStorage.removeItem(USER_STORAGE_KEY);
    notifyListeners();
  }
};
