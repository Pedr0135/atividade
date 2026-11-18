// ─── Firebase — Inicialização Isolada ────────────────────────────────────────
// Toda a configuração vem de variáveis de ambiente (VITE_FIREBASE_*)
// A UI nunca importa firebase diretamente — usa os services e hooks

import { initializeApp, getApps } from 'firebase/app';
import { getAuth }                 from 'firebase/auth';
import { getFirestore }            from 'firebase/firestore';

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

// Guard: avisa no console se variáveis não estiverem configuradas
const missingVars = Object.entries(firebaseConfig)
  .filter(([, v]) => !v || v.includes('your_'))
  .map(([k]) => k);

export const isFirebaseConfigured = missingVars.length === 0;

if (missingVars.length > 0) {
  console.warn(
    '[FuturoVest] Firebase não configurado. Preencha o arquivo .env com suas credenciais.\n' +
    'Variáveis ausentes: ' + missingVars.join(', ') + '\n' +
    'Consulte .env.example para referência.'
  );
}

// Evita reinicializar se já existir uma instância (hot reload do Vite)
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApps()[0];

export const auth = getAuth(app);
export const db   = getFirestore(app);
export default app;
