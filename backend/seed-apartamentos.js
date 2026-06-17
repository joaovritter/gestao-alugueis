#!/usr/bin/env node
// seed-apartamentos.js
// Uso: node seed-apartamentos.js
// Requer: DATABASE_URL no .env  (ex.: postgres://user:pass@localhost:5432/gestao_alugueis)
// Seguro para re-executar: ON CONFLICT DO NOTHING

import 'dotenv/config';
import pg from 'pg';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const { Pool } = pg;
const __dirname = dirname(fileURLToPath(import.meta.url));

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function run() {
  const client = await pool.connect();
  try {
    console.log('🌱  Executando seed de apartamentos...\n');

    // Garante coluna `ref` caso não exista
    await client.query(`
      ALTER TABLE apartamentos
        ADD COLUMN IF NOT EXISTS ref TEXT UNIQUE;
    `);

    // ── Ed. Florença REF.402 ────────────────────────────────────
    const florenca = await client.query(`
      INSERT INTO apartamentos (
        nome, localidade, rua, numero, complemento,
        cidade, capacidade, observacoes, ativo, ref
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10
      )
      ON CONFLICT (ref) DO NOTHING
      RETURNING id, nome, ref;
    `, [
      'Ed. Florença',
      'praia',
      'Rua Tepé',
      's/n',
      'Apto 402, Ed. Florença — próximo à Praça Flávio Boianovski',
      'Capão da Canoa',
      6,
      [
        'REF.402 | @alziraritter',
        'Temporada verão — Capão da Canoa',
        '',
        '🏠 CARACTERÍSTICAS:',
        '• 2 dormitórios (1 suíte + 1 quarto)',
        '• Sala de TV e sala de jantar',
        '• Sacada de frente para a rua',
        '• Cozinha equipada (microondas, geladeira, cafeteira)',
        '• Lavanderia com máquina de lavar',
        '• 2 banheiros (social + suíte)',
        '• Churrasqueira',
        '• Internet (Wi-Fi), Ar-condicionado, TV Smart',
        '• Vaga de garagem • Prédio com elevador',
        '',
        '📍 Rua Tepé, próximo à Praça Flávio Boianovski e Av. Beira-Mar — Capão da Canoa',
        '📞 (55) 99975-0085',
      ].join('\n'),
      true,
      'REF.402',
    ]);

    if (florenca.rowCount > 0) {
      console.log(`✅  Ed. Florença inserido  (id=${florenca.rows[0].id})`);
    } else {
      console.log('⏭️   Ed. Florença já existe — ignorado (ON CONFLICT)');
    }

    // ── Ed. Andorinha REF.22 ────────────────────────────────────
    const andorinha = await client.query(`
      INSERT INTO apartamentos (
        nome, localidade, rua, numero, complemento,
        cidade, capacidade, observacoes, ativo, ref
      ) VALUES (
        $1, $2, $3, $4, $5,
        $6, $7, $8, $9, $10
      )
      ON CONFLICT (ref) DO NOTHING
      RETURNING id, nome, ref;
    `, [
      'Ed. Andorinha',
      'praia',
      'Rua Tepé',
      's/n',
      'Ed. Andorinha — 2 quadras do mar, 1 quadra da Praça Flávio Boianovski',
      'Capão da Canoa',
      7,
      [
        'REF.22 | @alziraritter',
        'Temporada verão — Capão da Canoa',
        '',
        '🏠 CARACTERÍSTICAS:',
        '• 2 dormitórios espaçosos e iluminados',
        '• Dependência com beliche + banheiro próprio',
        '• Sala ampla (TV + jantar)',
        '• Sacada de frente para a rua',
        '• Cozinha equipada',
        '• Banheiro social com barras para idosos',
        '• Churrasqueira, Internet, TV Smart, Ar-condicionado, Ventilador de teto',
        '• Lavanderia com máquina de lavar',
        '• Vaga de garagem • Prédio seguro',
        '',
        '📍 Rua Tepé — 2 quadras do mar, 1 quadra da Praça Flávio Boianovski — Capão da Canoa',
        '📞 (55) 99975-0085',
      ].join('\n'),
      true,
      'REF.22',
    ]);

    if (andorinha.rowCount > 0) {
      console.log(`✅  Ed. Andorinha inserido (id=${andorinha.rows[0].id})`);
    } else {
      console.log('⏭️   Ed. Andorinha já existe — ignorado (ON CONFLICT)');
    }

    // ── Resumo ──────────────────────────────────────────────────
    const { rows } = await client.query(`
      SELECT id, nome, localidade, cidade, capacidade, ref
      FROM apartamentos
      WHERE ref IN ('REF.402', 'REF.22')
      ORDER BY ref;
    `);
    console.log('\n📋  Estado atual no banco:');
    console.table(rows);

  } catch (err) {
    console.error('❌  Erro no seed:', err.message);
    process.exit(1);
  } finally {
    client.release();
    await pool.end();
  }
}

run();
