---
tags:
  - projeto/registro-alugueis
status: testando
criado: 2026-06-12
atualizado: 2026-06-12
---

# Registro de Aluguéis

## Objetivo
Registrar aluguéis vinculados a apto + cliente, com período, valores, descontos, limpeza e status.

## Escopo
Inclui: formulário completo, cadastro rápido de cliente inline, aviso de conflito de datas. Fora: contrato em PDF ([[contrato-pdf]]).

## Tarefas
- [x] Rotas + formulário
- [x] Aviso de sobreposição de datas
- [x] Distinção limpeza embutida vs separada
- [ ] Decidir comportamento de aluguel fixo recorrente

## Decisões técnicas
Ver [[../Tecnico/decisoes]] — aviso em vez de bloqueio; tipos temporada/fixo no mesmo modelo.
