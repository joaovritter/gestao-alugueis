---
tags:
  - tecnico/api
criado: 2026-06-12
atualizado: 2026-06-12
---

# API REST

Base: `/api`. Sem autenticação na v1 (> [!WARNING] adicionar antes de expor publicamente — ver TODO no [[../CLAUDE]]). Todas as respostas em JSON. Erros: `{ "erro": "mensagem" }` com status 4xx/5xx.

## Rotas

| Método | Path | Descrição |
|---|---|---|
| GET | /api/health | Healthcheck |
| GET | /api/apartamentos | Lista aptos ativos + status calculado (`ocupado`, `despesa_pendente`). Filtro: `?localidade=praia\|restante` |
| GET | /api/apartamentos/:id | Detalhe de um apto |
| POST | /api/apartamentos | Cria apto |
| PUT | /api/apartamentos/:id | Atualiza (campos parciais via COALESCE) |
| DELETE | /api/apartamentos/:id | **Soft delete** (`ativo=false`) — histórico preservado |
| GET | /api/clientes | Lista + `total_alugueis`. Filtro: `?busca=texto` (nome/telefone) |
| GET | /api/clientes/:id | Cliente + `historico` de aluguéis em qualquer apto |
| POST | /api/clientes | Cria cliente |
| PUT | /api/clientes/:id | Atualiza cliente |
| GET | /api/alugueis | Filtros: `apartamento_id`, `localidade`, `status`. Inclui `total_pago` |
| GET | /api/alugueis/:id | Aluguel + lista de `pagamentos` |
| POST | /api/alugueis | Cria; retorna `aviso_conflito: true` se houver sobreposição com aluguel confirmado |
| PUT | /api/alugueis/:id | Atualização parcial dinâmica |
| GET | /api/pagamentos | Filtros: `aluguel_id`, `apartamento_id` |
| POST | /api/pagamentos | Registra pagamento |
| DELETE | /api/pagamentos/:id | Remove pagamento (correção de lançamento) |
| GET | /api/despesas | Filtros: `apartamento_id`, `localidade`, `categoria`, `pago`, `inicio`, `fim` |
| POST | /api/despesas | Lança despesa |
| PUT | /api/despesas/:id | Atualiza (ex.: marcar paga) |
| DELETE | /api/despesas/:id | Remove despesa |
| GET | /api/dashboard | Indicadores do período. Params: `inicio`, `fim` (default mês atual), `localidade`, `apartamento_id` |

## Payloads principais

**POST /api/alugueis** (request):
```json
{
  "apartamento_id": 1,
  "cliente_id": 2,
  "data_entrada": "2026-07-10",
  "data_saida": "2026-07-15",
  "tipo": "temporada",
  "valor_total": 2500,
  "desconto_valor": null,
  "desconto_percentual": 10,
  "inclui_limpeza": true,
  "limpeza_separada": true,
  "valor_limpeza": 150,
  "status": "confirmado",
  "observacoes": "Chegada à noite"
}
```

**GET /api/dashboard** (response):
```json
{
  "periodo": { "inicio": "2026-06-01", "fim": "2026-06-30" },
  "receita": 5400,
  "despesas": 1230.5,
  "resultado": 4169.5,
  "dias_ocupados": 18,
  "dias_disponiveis": 120,
  "taxa_ocupacao": 15.0,
  "num_alugueis": 3,
  "pendentes": [ { "id": 4, "apartamento_nome": "Apto 101", "cliente_nome": "Fulano", "valor_liquido": "2400.00", "total_pago": "1000.00" } ],
  "por_localidade": [ { "localidade": "praia", "receita": "4400" } ]
}
```

## Regras de cálculo

- **Valor líquido do aluguel** = `valor_total − desconto_valor − valor_total × desconto_percentual/100 + valor_limpeza` (limpeza só soma se `limpeza_separada = true`).
- **Receita do período** = soma de `pagamentos.valor` com `data_pagamento` no intervalo (regime de caixa).
- **Despesa do período** = soma por `competencia` no intervalo (regime de competência).
- **Taxa de ocupação** = dias ocupados por aluguéis confirmados ÷ (nº de aptos ativos × dias do período).
