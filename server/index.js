import { createHash, randomBytes, randomUUID, scrypt as nodeScrypt, timingSafeEqual } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { promisify } from 'node:util';

const scrypt = promisify(nodeScrypt);
const serverDirectory = dirname(fileURLToPath(import.meta.url));
const databasePath = process.env.FUTUROVEST_DB_PATH
  ? resolve(process.env.FUTUROVEST_DB_PATH)
  : resolve(serverDirectory, 'data', 'futurovest.sqlite');
const sessionLifetime = 8 * 60 * 60 * 1000;
const maxRequestBytes = 32 * 1024;
const loginAttempts = new Map();
const loginWindowMs = 15 * 60 * 1000;
const loginMaxAttempts = 5;

mkdirSync(dirname(databasePath), { recursive: true });
const db = new DatabaseSync(databasePath);
db.exec(`
  PRAGMA foreign_keys = ON;
  PRAGMA journal_mode = WAL;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    password_salt TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    age INTEGER NOT NULL,
    cpf TEXT NOT NULL,
    cnpj TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'vendedor',
    disabled INTEGER NOT NULL DEFAULT 0,
    disabled_by_company INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS banned_companies (
    cnpj TEXT PRIMARY KEY,
    created_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS users_cnpj_idx ON users(cnpj);
  CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
`);

db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());

class ApiError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function sendJson(response, status, payload, headers = {}) {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    ...headers,
  });
  response.end(JSON.stringify(payload));
}

function readJson(request) {
  return new Promise((resolveBody, reject) => {
    let body = '';
    request.on('data', (chunk) => {
      body += chunk;
      if (Buffer.byteLength(body) > maxRequestBytes) {
        reject(new ApiError(413, 'payload-too-large', 'A solicitação excede o tamanho permitido.'));
        request.destroy();
      }
    });
    request.on('end', () => {
      try {
        resolveBody(body ? JSON.parse(body) : {});
      } catch {
        reject(new ApiError(400, 'invalid-json', 'O conteúdo enviado não é JSON válido.'));
      }
    });
    request.on('error', reject);
  });
}

function normalizeEmail(value) {
  return String(value ?? '').trim().toLowerCase();
}

function digitsOnly(value) {
  return String(value ?? '').replace(/\D/g, '');
}

function normalizeCNPJ(value) {
  return String(value ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function isValidCPF(value) {
  const cpf = digitsOnly(value);
  if (cpf.length !== 11 || /^([0-9])\1+$/.test(cpf)) return false;
  const digit = (length) => {
    const sum = cpf.slice(0, length).split('').reduce((total, char, index) =>
      total + Number(char) * (length + 1 - index), 0);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

function isValidCNPJ(value) {
  const cnpj = normalizeCNPJ(value);
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) return false;
  if (/^([A-Z0-9])\1+$/.test(cnpj)) return false;
  const weights = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const digit = (length) => {
    const activeWeights = length === 12
      ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
      : weights;
    const sum = cnpj.slice(0, length).split('').reduce((total, char, index) =>
      total + (char.charCodeAt(0) - 48) * activeWeights[index], 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };
  return digit(12) === Number(cnpj[12]) && digit(13) === Number(cnpj[13]);
}

function isStrongPassword(password) {
  return password.length >= 12
    && password.length <= 128
    && /[a-z]/.test(password)
    && /[A-Z]/.test(password)
    && /\d/.test(password)
    && /[^A-Za-z0-9]/.test(password);
}

function getClientKey(request) {
  const forwarded = String(request.headers['x-forwarded-for'] ?? '').split(',')[0].trim();
  return forwarded || request.socket.remoteAddress || 'local';
}

function checkLoginLimit(request) {
  const key = getClientKey(request);
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record || record.resetAt <= now) {
    loginAttempts.set(key, { count: 0, resetAt: now + loginWindowMs });
    return;
  }
  if (record.count >= loginMaxAttempts) {
    throw new ApiError(429, 'too-many-login-attempts', 'Muitas tentativas de login. Aguarde 15 minutos.');
  }
}

function recordLoginFailure(request) {
  const key = getClientKey(request);
  const now = Date.now();
  const record = loginAttempts.get(key);
  if (!record || record.resetAt <= now) {
    loginAttempts.set(key, { count: 1, resetAt: now + loginWindowMs });
  } else {
    record.count += 1;
  }
}

function clearLoginFailures(request) {
  loginAttempts.delete(getClientKey(request));
}

function assertSafeMutation(request) {
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(request.method)) return;
  const origin = request.headers.origin;
  if (!origin) return;
  try {
    const originHost = new URL(origin).hostname;
    const requestHost = String(request.headers.host ?? '').split(':')[0];
    if (originHost !== requestHost) {
      throw new ApiError(403, 'cross-origin-blocked', 'A origem da solicitação não é autorizada.');
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(403, 'cross-origin-blocked', 'A origem da solicitação não é autorizada.');
  }
}

function publicUser(user) {
  return {
    uid: user.id,
    name: user.name,
    email: user.email,
    age: user.age,
    cpf: user.cpf,
    cnpj: user.cnpj,
    role: user.role,
  };
}

function cookieValue(request, key) {
  const cookies = String(request.headers.cookie ?? '').split(';');
  const pair = cookies.map((cookie) => cookie.trim()).find((cookie) => cookie.startsWith(`${key}=`));
  return pair ? decodeURIComponent(pair.slice(key.length + 1)) : '';
}

function clearSessionCookie(response) {
  response.setHeader('Set-Cookie', 'fv_session=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0');
}

function startSession(response, userId) {
  const token = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const expiresAt = Date.now() + sessionLifetime;
  db.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)')
    .run(tokenHash, userId, expiresAt);

  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  response.setHeader('Set-Cookie', `fv_session=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(sessionLifetime / 1000)}${secure}`);
}

function getSessionUser(request, response) {
  const token = cookieValue(request, 'fv_session');
  if (!token) return null;

  const tokenHash = createHash('sha256').update(token).digest('hex');
  const user = db.prepare(`
    SELECT users.* FROM sessions
    JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(tokenHash, Date.now());

  if (!user || user.disabled) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    clearSessionCookie(response);
    return null;
  }

  return user;
}

function requireUser(request, response) {
  const user = getSessionUser(request, response);
  if (!user) throw new ApiError(401, 'unauthenticated', 'Faça login para continuar.');
  return user;
}

function requireAdmin(request, response) {
  const user = requireUser(request, response);
  if (user.role !== 'admin') throw new ApiError(403, 'permission-denied', 'Acesso restrito à administração.');
  return user;
}

function runTransaction(action) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = action();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

async function createUser(body) {
  const name = String(body.name ?? '').trim();
  const email = normalizeEmail(body.email);
  const password = String(body.password ?? '');
  const age = Number(body.age);
  const cpf = digitsOnly(body.cpf);
  const cnpj = normalizeCNPJ(body.cnpj);

  if (!name || !email || !password || !body.age || !body.cpf || !body.cnpj) {
    throw new ApiError(400, 'missing-fields', 'Preencha todos os campos para criar sua conta.');
  }
  if (name.length < 2 || name.length > 100) {
    throw new ApiError(400, 'invalid-name', 'O nome deve ter entre 2 e 100 caracteres.');
  }
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new ApiError(400, 'invalid-email', 'Informe um endereço de e-mail válido.');
  }
  if (!isStrongPassword(password)) {
    throw new ApiError(400, 'weak-password', 'Use 12 caracteres com maiúscula, minúscula, número e símbolo.');
  }
  if (!Number.isInteger(age) || age < 18 || age > 120) {
    throw new ApiError(400, 'invalid-age', 'Informe uma idade válida entre 18 e 120 anos.');
  }
  if (!isValidCPF(cpf)) {
    throw new ApiError(400, 'invalid-cpf', 'Informe um CPF válido.');
  }
  if (!isValidCNPJ(cnpj)) {
    throw new ApiError(400, 'invalid-cnpj', 'Informe um CNPJ válido.');
  }
  if (db.prepare('SELECT 1 FROM banned_companies WHERE cnpj = ?').get(cnpj)) {
    throw new ApiError(403, 'company-banned', 'Este CNPJ está bloqueado para novos cadastros.');
  }

  const salt = randomBytes(16);
  const passwordHash = await scrypt(password, salt, 64);
  const userId = randomUUID();
  try {
    db.prepare(`
      INSERT INTO users (id, name, email, password_salt, password_hash, age, cpf, cnpj, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(userId, name, email, salt.toString('hex'), passwordHash.toString('hex'), age, cpf, cnpj, new Date().toISOString());
  } catch (error) {
    if (String(error.message).includes('UNIQUE constraint failed')) {
      throw new ApiError(409, 'email-already-in-use', 'Este e-mail já possui uma conta. Faça login.');
    }
    throw error;
  }

  return db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
}

async function verifyPassword(password, user) {
  const actual = await scrypt(password, Buffer.from(user.password_salt, 'hex'), 64);
  const expected = Buffer.from(user.password_hash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

function normalizeAdminCNPJ(value) {
  const cnpj = normalizeCNPJ(value);
  if (!/^[A-Z0-9]{12}\d{2}$/.test(cnpj)) {
    throw new ApiError(400, 'invalid-cnpj-format', 'Informe um CNPJ no formato válido.');
  }
  return cnpj;
}

async function handleRequest(request, response) {
  assertSafeMutation(request);
  db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
  const url = new URL(request.url, 'http://localhost');
  const path = url.pathname;

  if (request.method === 'GET' && path === '/api/health') {
    return sendJson(response, 200, { status: 'ok', database: 'sqlite' });
  }

  if (request.method === 'GET' && path === '/api/auth/me') {
    const user = getSessionUser(request, response);
    return sendJson(response, 200, { user: user ? publicUser(user) : null });
  }

  if (request.method === 'POST' && path === '/api/auth/register') {
    const body = await readJson(request);
    const user = await createUser(body);
    startSession(response, user.id);
    return sendJson(response, 201, { user: publicUser(user) });
  }

  if (request.method === 'POST' && path === '/api/auth/login') {
    checkLoginLimit(request);
    const body = await readJson(request);
    const email = normalizeEmail(body.email);
    const password = String(body.password ?? '');
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user || !(await verifyPassword(password, user))) {
      recordLoginFailure(request);
      throw new ApiError(401, 'invalid-credentials', 'E-mail ou senha incorretos.');
    }
    if (user.disabled) {
      recordLoginFailure(request);
      throw new ApiError(403, 'account-disabled', 'Esta conta está desativada. Fale com a administração.');
    }

    clearLoginFailures(request);
    db.prepare('DELETE FROM sessions WHERE expires_at <= ?').run(Date.now());
    startSession(response, user.id);
    return sendJson(response, 200, { user: publicUser(user) });
  }

  if (request.method === 'POST' && path === '/api/auth/logout') {
    const token = cookieValue(request, 'fv_session');
    if (token) {
      const tokenHash = createHash('sha256').update(token).digest('hex');
      db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(tokenHash);
    }
    clearSessionCookie(response);
    return sendJson(response, 200, { success: true });
  }

  if (path.startsWith('/api/admin/')) {
    const admin = requireAdmin(request, response);

    if (request.method === 'GET' && path === '/api/admin/registrations') {
      const registrations = db.prepare(`
        SELECT id AS uid, name, email, age, cpf, cnpj, role,
          CASE WHEN disabled_by_company = 1 THEN 1 ELSE 0 END AS banned,
          1 AS profileComplete
        FROM users ORDER BY created_at DESC
      `).all().map((user) => ({
        ...user,
        banned: Boolean(user.banned),
        profileComplete: Boolean(user.profileComplete),
      }));
      return sendJson(response, 200, { registrations });
    }

    const companyAction = path.match(/^\/api\/admin\/companies\/([^/]+)\/(ban|unban|registrations)$/);
    if (companyAction) {
      const cnpj = normalizeAdminCNPJ(decodeURIComponent(companyAction[1]));
      const action = companyAction[2];
      const companyUsers = db.prepare('SELECT id, role FROM users WHERE cnpj = ?').all(cnpj);

      if (companyUsers.some((user) => user.role === 'admin')) {
        throw new ApiError(409, 'admin-company-protected', 'Não é possível banir ou excluir uma empresa com conta administrativa.');
      }

      if (request.method === 'POST' && action === 'ban') {
        runTransaction(() => {
          db.prepare('INSERT OR IGNORE INTO banned_companies (cnpj, created_at) VALUES (?, ?)')
            .run(cnpj, new Date().toISOString());
          db.prepare('UPDATE users SET disabled = 1, disabled_by_company = 1 WHERE cnpj = ?').run(cnpj);
          db.prepare('DELETE FROM sessions WHERE user_id IN (SELECT id FROM users WHERE cnpj = ?)').run(cnpj);
        });
        return sendJson(response, 200, { affectedAccounts: companyUsers.length });
      }

      if (request.method === 'POST' && action === 'unban') {
        runTransaction(() => {
          db.prepare('DELETE FROM banned_companies WHERE cnpj = ?').run(cnpj);
          db.prepare('UPDATE users SET disabled = 0, disabled_by_company = 0 WHERE cnpj = ? AND disabled_by_company = 1').run(cnpj);
        });
        return sendJson(response, 200, { reenabledAccounts: companyUsers.length });
      }

      if (request.method === 'DELETE' && action === 'registrations') {
        runTransaction(() => {
          db.prepare('DELETE FROM users WHERE cnpj = ?').run(cnpj);
          db.prepare('DELETE FROM banned_companies WHERE cnpj = ?').run(cnpj);
        });
        return sendJson(response, 200, { deletedAccounts: companyUsers.length });
      }
    }

    const registration = path.match(/^\/api\/admin\/registrations\/([^/]+)$/);
    if (request.method === 'DELETE' && registration) {
      const userId = decodeURIComponent(registration[1]);
      if (userId === admin.id) {
        throw new ApiError(409, 'cannot-delete-self', 'Não é possível excluir a própria conta administrativa.');
      }
      const target = db.prepare('SELECT role FROM users WHERE id = ?').get(userId);
      if (target?.role === 'admin') {
        throw new ApiError(409, 'admin-account-protected', 'Não é possível excluir outra conta administrativa por esta tela.');
      }
      db.prepare('DELETE FROM users WHERE id = ?').run(userId);
      return sendJson(response, 200, { deleted: true });
    }
  }

  return sendJson(response, 404, { error: 'not-found', message: 'Rota não encontrada.' });
}

const server = createServer(async (request, response) => {
  try {
    await handleRequest(request, response);
  } catch (error) {
    const status = error instanceof ApiError ? error.status : 500;
    if (status >= 500) console.error('[API local]', error);
    sendJson(response, status, {
      error: error.code || 'internal-error',
      message: error instanceof ApiError ? error.message : 'Erro interno. Tente novamente.',
    });
  }
});

const port = Number(process.env.API_PORT || 8787);
server.listen(port, '127.0.0.1', () => {
  console.log(`[FuturoVest] API local com SQLite em http://127.0.0.1:${port}`);
  console.log(`[FuturoVest] Banco local: ${databasePath}`);
});