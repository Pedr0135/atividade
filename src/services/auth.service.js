// ─── Auth Service — Backend local SQLite ────────────────────────────────────
// Mantém a interface usada pela UI independente do banco de autenticação.

async function requestAuth(path, options = {}) {
  const response = await fetch(`/api/auth${path}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    return { error: { code: payload.error, message: payload.message } };
  }
  return payload;
}

// Mapeia códigos de erro locais para mensagens da interface
const ERROR_MAP = {
  'auth/user-not-found':       'auth.errors.userNotFound',
  'auth/wrong-password':       'auth.errors.wrongPassword',
  'auth/invalid-credential':   'auth.errors.invalidCredentials',
  'auth/email-already-in-use': 'auth.errors.emailInUse',
  'auth/invalid-email':        'auth.errors.invalidEmail',
  'auth/weak-password':        'auth.errors.weakPassword',
  'auth/network-request-failed': 'errors.networkError',
};

// Normaliza erro do backend local em objeto padronizado
function normalizeError(error) {
  const key = ERROR_MAP[error.code] || 'errors.generic';
  const messages = {
    'invalid-credentials': 'E-mail ou senha incorretos.',
    'account-disabled': 'Esta conta está desativada. Fale com a administração.',
    'email-already-in-use': 'Este e-mail já possui uma conta. Faça login.',
    'weak-password': 'A senha deve ter pelo menos 6 caracteres.',
    'missing-fields': 'Preencha todos os campos para criar sua conta.',
    'invalid-email': 'Informe um endereço de e-mail válido.',
    'invalid-age': 'Informe uma idade válida entre 1 e 120 anos.',
    'invalid-cpf-format': 'Informe o CPF com 11 números.',
    'invalid-cnpj-format': 'Informe o CNPJ no formato válido.',
    'company-banned': 'Este CNPJ está bloqueado para novos cadastros.',
    'unauthenticated': 'Faça login para continuar.',
  };
  return {
    code: error.code,
    messageKey: key,
    message: messages[error.code]
      || error.message
      || 'Não foi possível concluir a operação. Tente novamente.',
  };
}

// ─── Operações ────────────────────────────────────────────────────────────────

/**
 * Registra a conta e salva o perfil privado vinculado ao UID do usuário
 * @param {{name: string, email: string, password: string, age: number, cpf: string, cnpj: string}} profile
 * @returns {Promise<{user}|{error}>}
 */
export async function registerUser(profile) {
  try {
    return await requestAuth('/register', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  } catch (err) {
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
  try {
    return await requestAuth('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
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
    await requestAuth('/logout', { method: 'POST', body: '{}' });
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
  return {
    error: {
      code: 'reset-password-not-configured',
      message: `A redefinição de senha local não está disponível nesta versão. Conta: ${email}`,
    },
  };
}

/**
 * Observa mudanças no estado de autenticação
 * Retorna função de unsubscribe para cleanup no useEffect
 * @param {function} callback - recebe (user | null)
 * @returns {function} unsubscribe
 */
export function onAuthChange(callback) {
  let active = true;

  requestAuth('/me', { method: 'GET', headers: {} })
    .then((payload) => {
      if (active) callback(payload.user || null);
    })
    .catch(() => {
      if (active) callback(null);
    });

  return () => {
    active = false;
  };
}
