---
tags:
  - tecnico/banco
criado: 2026-06-12
atualizado: 2026-06-15
---

# Banco de Dados (PostgreSQL)

Migration: `backend/migrations/001_init.sql` (idempotente — `IF NOT EXISTS`). Rodar com `npm run migrate`.

## Tabelas

### apartamentos
| Coluna | Tipo | Regra |
|---|---|---|
| id | SERIAL PK | |
| nome | TEXT NOT NULL | ex.: "Ed. Florença" |
| localidade | TEXT | CHECK: `praia` \| `restante` |
| rua, numero, complemento, cidade | TEXT | endereço |
| capacidade | INTEGER | nº máx. de pessoas |
| observacoes | TEXT | texto livre com características do apto |
| ativo | BOOLEAN default TRUE | soft delete |
| ref | TEXT UNIQUE | referência externa (ex.: `REF.402`, `REF.22`) — adicionada via seed |

#### Apartamentos reais cadastrados (seed)

| ref | nome | localidade | capacidade | endereço |
|---|---|---|---|---|
| REF.402 | Ed. Florença | praia | 6 | Rua Tepé s/n, Apto 402 — Capão da Canoa |
| REF.22 | Ed. Andorinha | praia | 7 | Rua Tepé s/n — 2 quadras do mar — Capão da Canoa |

> [!NOTE] Contato de anúncios: `@alziraritter` — (55) 99975-0085. Seed: `backend/seed-apartamentos.js` (idempotente via `ON CONFLICT (ref) DO NOTHING`).

### clientes
nome (NOT NULL), telefone, email, rua, numero, cidade, estado, documento (CPF, opcional), observacoes.

### alugueis
| Coluna | Tipo | Regra |
|---|---|---|
| apartamento_id | FK apartamentos | NOT NULL |
| cliente_id | FK clientes | NOT NULL |
| data_entrada / data_saida | DATE | CHECK saida >= entrada |
| tipo | TEXT | `temporada` \| `fixo` |
| valor_total | NUMERIC(12,2) | bruto |
| desconto_valor / desconto_percentual | NUMERIC | opcionais |
| inclui_limpeza | BOOLEAN | |
| limpeza_separada | BOOLEAN | TRUE = cobrada à parte; FALSE = embutida |
| valor_limpeza | NUMERIC | |
| status | TEXT | `confirmado` \| `pendente` \| `cancelado` |

### pagamentos (N por aluguel)
aluguel_id (FK), data_pagamento (DATE NOT NULL), valor (NUMERIC NOT NULL), pagador_nome, pagador_telefone, forma_pagamento, observacoes.

### despesas
apartamento_id (FK), categoria (CHECK: condominio, luz, internet, gas, iptu, limpeza, reposicao, outros), competencia (DATE, dia 01 do mês de referência), vencimento (DATE), valor, pago (BOOLEAN), data_pagamento, comprovante_url, observacoes.

## Relações

```mermaid
erDiagram
  APARTAMENTOS ||--o{ ALUGUEIS : possui
  CLIENTES ||--o{ ALUGUEIS : faz
  ALUGUEIS ||--o{ PAGAMENTOS : recebe
  APARTAMENTOS ||--o{ DESPESAS : gera
```

## Regras de negócio refletidas no schema

> [!NOTE] Histórico preservado: apartamentos usam soft delete (`ativo`); aluguéis/pagamentos/despesas nunca são apagados em fluxo normal.

- Pagamento parcelado = múltiplas linhas em `pagamentos` por aluguel.
- Limpeza paga pelo locatário → campos do aluguel; paga pelo proprietário → linha em `despesas` categoria `limpeza`.
- Localidades são valores fixos por CHECK; novos aptos não exigem mudança de código.
