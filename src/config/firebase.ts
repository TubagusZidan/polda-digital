import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getStorage, type FirebaseStorage } from 'firebase/storage';

export interface FirebaseRuntimeConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

export const FIREBASE_RUNTIME_STORAGE_KEY = 'binops_firebase_runtime_config_v1';

function readEnvFirebaseConfig(): FirebaseRuntimeConfig {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '',
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '',
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '',
  };
}

function readStoredFirebaseConfig(): FirebaseRuntimeConfig | null {
  try {
    const raw = localStorage.getItem(FIREBASE_RUNTIME_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<FirebaseRuntimeConfig>;
    if (
      parsed.apiKey &&
      parsed.authDomain &&
      parsed.projectId &&
      parsed.storageBucket &&
      parsed.appId
    ) {
      return {
        apiKey: parsed.apiKey.trim(),
        authDomain: parsed.authDomain.trim(),
        projectId: parsed.projectId.trim(),
        storageBucket: parsed.storageBucket.trim(),
        messagingSenderId: (parsed.messagingSenderId || '').trim(),
        appId: parsed.appId.trim(),
      };
    }
    return null;
  } catch {
    return null;
  }
}

const envConfig = readEnvFirebaseConfig();
const hasEnvConfig = Boolean(
  envConfig.apiKey &&
  envConfig.authDomain &&
  envConfig.projectId &&
  envConfig.storageBucket &&
  envConfig.appId
);

const storedConfig = hasEnvConfig ? null : readStoredFirebaseConfig();
const firebaseConfig: FirebaseRuntimeConfig = hasEnvConfig
  ? envConfig
  : storedConfig || envConfig;

/**
 * Bernilai `true` apabila kredensial Firebase sudah terisi (dari `.env` atau
 * koneksi cepat di menu Akun & Firebase). Jika `false`, aplikasi berjalan pada
 * Mode Simulasi Lokal (IndexedDB).
 */
export const isFirebaseConfigured: boolean = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.authDomain &&
  firebaseConfig.projectId &&
  firebaseConfig.storageBucket &&
  firebaseConfig.appId
);

export const firebaseConfigSource: 'env' | 'runtime' | 'none' = hasEnvConfig
  ? 'env'
  : storedConfig
    ? 'runtime'
    : 'none';

export const firebaseProjectInfo = {
  projectId: firebaseConfig.projectId || '(belum diatur)',
  storageBucket: firebaseConfig.storageBucket || '(belum diatur)',
  authDomain: firebaseConfig.authDomain || '(belum diatur)',
};

export function saveRuntimeFirebaseConfig(cfg: FirebaseRuntimeConfig): void {
  localStorage.setItem(FIREBASE_RUNTIME_STORAGE_KEY, JSON.stringify(cfg));
}

export function clearRuntimeFirebaseConfig(): void {
  localStorage.removeItem(FIREBASE_RUNTIME_STORAGE_KEY);
}

/**
 * Mengekstrak firebaseConfig baik dari format JS snippet Firebase Console
 * (`const firebaseConfig = { apiKey: "...", ... };`) maupun JSON standar.
 */
export function parseFirebaseConfigInput(rawText: string): FirebaseRuntimeConfig | null {
  const extract = (key: keyof FirebaseRuntimeConfig): string => {
    const regex = new RegExp(`["']?${key}["']?\\s*:\\s*["'\`]([^"'\`]+)["'\`]`, 'i');
    const match = rawText.match(regex);
    return match?.[1]?.trim() || '';
  };

  const parsed: FirebaseRuntimeConfig = {
    apiKey: extract('apiKey'),
    authDomain: extract('authDomain'),
    projectId: extract('projectId'),
    storageBucket: extract('storageBucket'),
    messagingSenderId: extract('messagingSenderId'),
    appId: extract('appId'),
  };

  if (!parsed.apiKey || !parsed.authDomain || !parsed.projectId || !parsed.storageBucket || !parsed.appId) {
    return null;
  }
  return parsed;
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

if (isFirebaseConfigured) {
  app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
  storage = getStorage(app);
}

export { app, auth, db, storage };
