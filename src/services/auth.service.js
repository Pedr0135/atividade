// ─── Auth Service ─────────────────────────────────────────────────────────────
// Camada de serviço isolada — a UI nunca chama Firebase Auth diretamente
// Todos os erros são normalizados para mensagens de i18n keys

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  updateProfile,
  sendPasswordResetEmail,
  onAuthStateChanged,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from './firebase';
import { setDocument } from './firestore.service';
import { digitsOnly, normalizeCNPJ } from '../utils/brazilianDocuments';

// Mapeia códigos de erro Firebase → chaves i18n
const ERROR_MAP = {
  'auth/user-not-found':       'auth.errors.userNotFound',
  'auth/wrong-password':       'auth.errors.wrongPassword',
  'auth/invalid-credential':   'auth.errors.invalidCredentials',
  'auth/email-already-in-use': 'auth.errors.emailInUse',
  'auth/invalid-email':        'auth.errors.invalidEmail',
  'auth/weak-password':        'auth.errors.weakPassword',
  'auth/network-request-failed': 'errors.networkError',
};

// Normaliza erro Firebase em objeto padronizado
function normalizeError(error) {
  const key = ERROR_MAP[error.code] || 'errors.generic';
  const messages = {
    'auth/user-not-found': 'Conta não encontrada. Crie uma conta no Firebase ou confira o e-mail.',
    'auth/wrong-password': 'Senha incorreta. Confira a senha e tente novamente.',
    'auth/invalid-credential': 'E-mail ou senha incorretos, ou esta conta ainda não foi criada no Firebase.',
    'auth/email-already-in-use': 'Este e-mail já possui uma conta. Faça login.',
    'auth/weak-password': 'A senha deve ter pelo menos 6 caracteres.',
    'auth/user-disabled': 'Esta conta está desativada. Fale com a administração.',
    'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente novamente.',
    'auth/network-request-failed': 'Falha de conexão com o Firebase. Verifique a internet e tente novamente.',
    'auth/operation-not-allowed': 'O login por e-mail e senha não está habilitado no Firebase.',
    'auth/invalid-api-key': 'O Firebase não está configurado com credenciais válidas neste ambiente.',
    'auth/configuration-not-found': 'A configuração de autenticação Firebase não foi encontrada.',
    'auth/unauthorized-domain': 'Este domínio não está autorizado no Firebase Authentication. Adicione localhost aos domínios permitidos.',
    'permission-denied': 'O Firestore recusou salvar o perfil. Publique as regras de segurança do projeto.',
    unavailable: 'Sem conexão com o Firebase. Verifique sua internet e tente novamente.',
  };
  return {
    code: error.code,
    messageKey: key,
    message: messages[error.code]
      || `Não foi possível concluir a operação${error.code ? ` (código: ${error.code})` : ''}. Verifique a configuração Firebase e tente novamente.`,
  };
}

function firebaseSetupError() {
  return {
    code: 'firebase/not-configured',
    messageKey: 'errors.generic',
    message: 'Firebase ainda não está configurado neste projeto. Preencha as seis variáveis VITE_FIREBASE_* no arquivo .env, habilite e-mail/senha no Authentication e reinicie o servidor.',
  };
}

// ─── Operações ────────────────────────────────────────────────────────────────

/**
 * Registra a conta e salva o perfil privado vinculado ao UID do usuário
 * @param {{name: string, email: string, password: string, age: number, cpf: string, cnpj: string}} profile
 * @returns {Promise<{user}|{error}>}
 */
export async function registerUser(profile) {
  if (!isFirebaseConfigured) return { error: firebaseSetupError() };

  let user;

  try {
    const credential = await createUserWithEmailAndPassword(auth, profile.email, profile.password);
    user = credential.user;
    await updateProfile(user, { displayName: profile.name });

    const profileResult = await setDocument('users', user.uid, {
      uid: user.uid,
      name: profile.name,
      email: user.email,
      age: Number(profile.age),
      cpf: digitsOnly(profile.cpf),
      cnpj: normalizeCNPJ(profile.cnpj),
    });

    if (profileResult.error) {
      try {
        await deleteUser(user);
      } catch {
        await signOut(auth).catch(() => {});
      }
      return { error: normalizeError(profileResult.error) };
    }

    return { user };
  } catch (err) {
    if (user) {
      try {
        await deleteUser(user);
      } catch {
        await signOut(auth).catch(() => {});
      }
    }
    return { error: normalizeError(err) };
  }
}

/**
 * Autentica usuário existente
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{user}|{error}>}
 */
export async function loginUser(email, password) {
  if (!isFirebaseConfigured) return { error: firebaseSetupError() };

  try {
    const { user } = await signInWithEmailAndPassword(auth, email, password);
    return { user };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Encerra sessão do usuário atual
 * @returns {Promise<{success}|{error}>}
 */
export async function logoutUser() {
  try {
    await signOut(auth);
    return { success: true };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Envia e-mail de redefinição de senha
 * @param {string} email
 * @returns {Promise<{success}|{error}>}
 */
export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (err) {
    return { error: normalizeError(err) };
  }
}

/**
 * Observa mudanças no estado de autenticação
 * Retorna função de unsubscribe para cleanup no useEffect
 * @param {function} callback - recebe (user | null)
 * @returns {function} unsubscribe
 */
export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}
