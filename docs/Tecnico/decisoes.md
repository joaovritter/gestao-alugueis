---
tags:
  - tecnico/decisoes
criado: 2026-06-12
atualizado: 2026-06-12
---

# Decisões Técnicas

## SQL puro com `pg` em vez de ORM
Contexto: sistema pequeno (5 tabelas), dashboards com agregações específicas (ocupação por daterange, pendências com HAVING). Alternativas: Prisma, Sequelize, Knex. Escolha: `pg` direto com SQL parametrizado. Motivo: as queries de dashboard são mais legíveis e performáticas em SQL; menos dependências para manter na VM; migrations simples em .sql idempotente.

## Soft delete em apartamentos
Contexto: requisito "todos os registros devem ser mantidos mesmo após encerramento" (seção 10 do doc de requisitos). Escolha: coluna `ativo` + DELETE vira UPDATE. Motivo: preserva integridade referencial do histórico de aluguéis/despesas.

## Receita por regime de caixa, despesa por competência
Contexto: dashboard precisa de "receita recebida" e "despesas do período". Escolha: receita soma `pagamentos.data_pagamento`; despesa soma `despesas.competencia`. Motivo: é como o proprietário pensa — dinheiro que entrou no mês vs. contas do mês.

## Localidades como CHECK constraint, não tabela
Contexto: requisito define exatamente 2 localidades fixas (Praia/Restante) como módulos separados. Alternativa: tabela `localidades`. Escolha: CHECK. Motivo: simplicidade; se um dia surgir 3ª localidade, é uma migration de 1 linha. Registrado como possível evolução.

## Aviso de conflito de datas em vez de bloqueio
Contexto: ao registrar aluguel com sobreposição em apto já confirmado. Escolha: a API grava e retorna `aviso_conflito: true`; o front alerta. Motivo: uso interno por 1 pessoa — bloquear atrapalharia casos legítimos (troca de hóspede no mesmo dia); o dono decide.

## Vite proxy em dev / nginx em produção
Contexto: front e back em portas diferentes. Escolha: caminho relativo `/api` sempre; o proxy muda por ambiente. Motivo: zero configuração de URL no código React; deploy mais simples.

## Tipos `temporada` e `fixo` no mesmo modelo
Contexto: questão em aberto nº 2 do levantamento (temporada vs fixo). Escolha provisória: campo `tipo` no aluguel, mesmo fluxo para ambos. Motivo: datas de entrada/saída atendem os dois; se contrato fixo precisar de recorrência mensal automática, vira feature nova ([[../Inbox/questoes-em-aberto]]).
