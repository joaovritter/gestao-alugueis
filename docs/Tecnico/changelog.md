---
tags:
  - tecnico/changelog
criado: 2026-06-12
atualizado: 2026-06-15
---

# Changelog

## [2026-06-15] — Seed de apartamentos reais
- Criado `backend/seed-apartamentos.js` (e versão SQL `seed_apartamentos.sql`) com os 2 aptos reais.
- Adicionada coluna `ref TEXT UNIQUE` em `apartamentos` via `ALTER TABLE … ADD COLUMN IF NOT EXISTS`.
- **Ed. Florença (REF.402)**: Rua Tepé s/n, Apto 402, Capão da Canoa — cap. 6 pessoas.
- **Ed. Andorinha (REF.22)**: Rua Tepé s/n, 2 quadras do mar, Capão da Canoa — cap. 7 pessoas.
- Seed é idempotente: `ON CONFLICT (ref) DO NOTHING`. Rodar com `npm run seed:aptos`.
- Vault atualizado: [[banco-de-dados]] com tabela de aptos reais e coluna `ref`.

## [2026-06-12] — Setup inicial
- Criado o projeto completo a partir do documento de requisitos v1.0 (Ritter).
- Backend Node/Express com rotas: apartamentos, clientes, alugueis, pagamentos, despesas, dashboard.
- Migration `001_init.sql` com as 5 tabelas, índices e constraints de domínio.
- Frontend React (Vite) com: tela inicial em cards por localidade com status, detalhe do apto, registro de aluguéis com cadastro rápido de cliente, lançamento de despesas com "marcar pago", lista global de clientes com histórico, dashboards Praia/Restante/Geral com filtros de período e apto.
- `docker-compose.yml` com Postgres para desenvolvimento.
- Pasta `deploy/` com nginx.conf e guia passo a passo para VM Google Cloud (pm2 + nginx).
- Vault `docs/` criado e populado (este arquivo).
