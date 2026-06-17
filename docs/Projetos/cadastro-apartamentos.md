---
tags:
  - projeto/cadastro-apartamentos
status: testando
criado: 2026-06-12
atualizado: 2026-06-15
---

# Cadastro de Apartamentos

## Objetivo
CRUD de apartamentos com localidade (Praia/Restante), endereço, capacidade e observações. Tela inicial em cards agrupados por localidade com status (livre / ocupado / despesa pendente).

## Escopo
Inclui: cadastro, edição, desativação (soft delete), status calculado. Fora: fotos do apto (questão em aberto).

## Tarefas
- [x] Tabela e rotas CRUD
- [x] Cards na Home agrupados por localidade
- [x] Status calculado na query
- [x] Seed com 2 aptos reais populados (Ed. Florença REF.402 + Ed. Andorinha REF.22) — ver [[../Tecnico/banco-de-dados]]

## Decisões técnicas
Ver [[../Tecnico/decisoes]] — soft delete; localidade como CHECK.
