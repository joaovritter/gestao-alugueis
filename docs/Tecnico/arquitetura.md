---
tags:
  - tecnico/arquitetura
criado: 2026-06-12
atualizado: 2026-06-12
---

# Arquitetura

## Stack

| Camada | Tecnologia |
|---|---|
| Frontend | React 18 + Vite + react-router-dom 6 (sem lib de estado — useState/useEffect) |
| Backend | Node 20+ (ES Modules) + Express 4 |
| Banco | PostgreSQL 14+ (driver `pg`, SQL puro, sem ORM) |
| Deploy | VM Google Cloud (Ubuntu) + nginx (proxy reverso) + pm2 |

## Estrutura de pastas

```
gestao-alugueis/
├── backend/
│   ├── migrations/001_init.sql     # schema completo, idempotente
│   └── src/
│       ├── server.js               # bootstrap Express + rotas
│       ├── db.js                   # pool pg via DATABASE_URL
│       ├── migrate.js              # roda migrations em ordem
│       └── routes/                 # 1 arquivo por recurso
│           ├── apartamentos.js
│           ├── clientes.js
│           ├── alugueis.js
│           ├── pagamentos.js
│           ├── despesas.js
│           └── dashboard.js        # agregações financeiras
├── frontend/
│   └── src/
│       ├── api/client.js           # fetch wrapper + formatadores BRL/data
│       ├── App.jsx                 # layout sidebar + rotas
│       └── pages/                  # Home, ApartamentoDetalhe, Alugueis, ...
├── deploy/                         # nginx.conf, guia GCP
├── docs/                           # este vault
└── docker-compose.yml              # postgres para dev
```

## Fluxo principal

Request → nginx (`/` → estáticos do build Vite; `/api` → proxy localhost:3001) → Express router → SQL parametrizado via pool pg → JSON.

Em dev, o Vite faz o proxy de `/api` (ver `vite.config.js`), então o frontend nunca precisa saber a URL do backend.

## Conceitos de domínio

- **Localidade**: `praia` | `restante` — módulos logicamente separados; só a Visão Geral cruza os dois.
- **Aluguel**: vínculo apto + cliente + período. Tipos `temporada` e `fixo`.
- **Pagamento**: N por aluguel (entrada + saldo). Receita = soma de pagamentos por `data_pagamento`.
- **Despesa**: sempre por apartamento, com `competencia` (mês de referência) distinta de `vencimento`.
- **Status do apto** (tela inicial): calculado na query — ocupado / despesa pendente / livre.
