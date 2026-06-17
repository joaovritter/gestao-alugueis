---
tags:
  - projeto/pagamentos
status: testando
criado: 2026-06-12
atualizado: 2026-06-12
---

# Pagamentos Recebidos

## Objetivo
Registrar N pagamentos por aluguel (entrada + saldo) com pagador, forma e data. Base da receita dos dashboards.

## Escopo
Inclui: registro inline na lista de aluguéis, exclusão para correção. Fora: conciliação bancária.

## Tarefas
- [x] Rotas + UI inline
- [x] total_pago por aluguel
- [x] Pendências calculadas (valor líquido − pago)

## Decisões técnicas
Receita por regime de caixa — ver [[../Tecnico/decisoes]].
