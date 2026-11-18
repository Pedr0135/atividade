import { DatabaseSync } from 'node:sqlite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const email = String(process.argv[2] ?? '').trim().toLowerCase();
if (!email) {
  throw new Error('Uso: node server/scripts/grant-admin.mjs email@exemplo.com');
}

const serverDirectory = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const databasePath = process.env.FUTUROVEST_DB_PATH
  ? resolve(process.env.FUTUROVEST_DB_PATH)
  : resolve(serverDirectory, 'data', 'futurovest.sqlite');
const db = new DatabaseSync(databasePath);
const result = db.prepare('UPDATE users SET role = ? WHERE email = ?').run('admin', email);
db.close();

if (result.changes === 0) {
  throw new Error('Conta não encontrada. Crie-a primeiro pelo formulário /register.');
}

console.log(`Permissão admin concedida a ${email}. Saia e entre novamente no site.`);