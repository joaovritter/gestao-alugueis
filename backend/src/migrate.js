// Executa todas as migrations em ordem alfabética (idempotentes via IF NOT EXISTS)
import { readdirSync, readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { pool } from './db.js';

const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

for (const file of readdirSync(dir).sort()) {
  if (!file.endsWith('.sql')) continue;
  process.stdout.write(`Aplicando ${file}... `);
  await pool.query(readFileSync(join(dir, file), 'utf8'));
  console.log('ok');
}
await pool.end();
console.log('Migrations concluídas.');
