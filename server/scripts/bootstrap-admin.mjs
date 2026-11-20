import { randomBytes, randomUUID, scrypt as nodeScrypt } from 'node:crypto';
import { promisify } from 'node:util';
import { DatabaseSync } from 'node:sqlite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scrypt = promisify(nodeScrypt);
const email = String(process.argv[2] ?? '').trim().toLowerCase();
const password = String(process.argv[3] ?? '');

if (!email || !password) {
  throw new Error('Uso: npm run admin:bootstrap -- email@exemplo.com senha');
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  throw new Error('Informe um e-mail válido.');
}
if (password.length < 12 || password.length > 128
  || !/[a-z]/.test(password)
  || !/[A-Z]/.test(password)
  || !/\d/.test(password)
  || !/[^A-Za-z0-9]/.test(password)) {
  throw new Error('Use 12 caracteres com maiúscula, minúscula, número e símbolo.');
}

const serverDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const databasePath = process.env.FUTUROVEST_DB_PATH
  ? resolve(process.env.FUTUROVEST_DB_PATH)
  : resolve(serverDirectory, 'data', 'futurovest.sqlite');

const db = new DatabaseSync(databasePath);
const existing = db.prepare('SELECT id FROM users WHERE email = ? COLLATE NOCASE').get(email);
const salt = randomBytes(16);
const passwordHash = await scrypt(password, salt, 64);

if (existing) {
  db.prepare(`
    UPDATE users
    SET password_salt = ?, password_hash = ?, role = 'admin', disabled = 0,
        disabled_by_company = 0
    WHERE id = ?
  `).run(salt.toString('hex'), passwordHash.toString('hex'), existing.id);
} else {
  db.prepare(`
    INSERT INTO users (
      id, name, email, password_salt, password_hash, age, cpf, cnpj,
      role, disabled, disabled_by_company, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'admin', 0, 0, ?)
  `).run(
    randomUUID(),
    'Administrador',
    email,
    salt.toString('hex'),
    passwordHash.toString('hex'),
    30,
    '00000000000',
    '00000000000191',
    new Date().toISOString(),
  );
}

db.close();
console.log(`Conta administrativa preparada: ${email}`);
