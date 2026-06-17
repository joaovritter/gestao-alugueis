---
tags:
  - meta/claude
criado: 2026-06-12
atualizado: 2026-06-12
---

# CLAUDE.md — Sistema de Gestão de Imóveis para Aluguel

Sistema web de uso interno do proprietário (Ritter) para gerenciar apartamentos de aluguel por temporada e/ou fixo em duas localidades (**Praia** e **Restante**), com registro de aluguéis, pagamentos parcelados, despesas por apartamento, cadastro de clientes e dashboards consolidados. Sem acesso de locatários.

## Mapa do vault

| Pasta | Conteúdo |
|---|---|
| [[Tecnico/arquitetura]] | Stack, estrutura de pastas, fluxo da aplicação |
| [[Tecnico/api]] | Todas as rotas da API REST |
| [[Tecnico/banco-de-dados]] | Schema Postgres completo |
| [[Tecnico/decisoes]] | Decisões técnicas e trade-offs |
| [[Tecnico/changelog]] | Histórico de mudanças por data |
| Projetos/ | Features com status |
| Diario/ | Notas de sessão (YYYY-MM-DD.md) |
| Inbox/ | Captura rápida de ideias e pendências |

## Como rodar localmente

```bash
# Banco (Docker)
docker compose up -d postgres

# Backend
cd backend && cp .env.example .env && npm install
npm run migrate && npm run dev      # porta 3001

# Frontend
cd frontend && npm install && npm run dev   # porta 5173, proxy /api -> 3001
```

Variáveis de ambiente: ver `backend/.env.example` (`PORT`, `DATABASE_URL`).

## Projetos / Features

| Feature | Status | Nota |
|---|---|---|
| [[Projetos/cadastro-apartamentos]] | testando | CRUD com soft delete |
| [[Projetos/registro-alugueis]] | testando | Com aviso de conflito de datas |
| [[Projetos/pagamentos]] | testando | Múltiplos pagamentos por aluguel |
| [[Projetos/despesas]] | testando | 8 categorias, competência mensal |
| [[Projetos/clientes]] | testando | Lista global + histórico |
| [[Projetos/dashboards]] | testando | Por apto, por localidade e geral |
| [[Projetos/deploy-gcp]] | planejando | VM Google Cloud, nginx + pm2 |
| [[Projetos/contrato-pdf]] | ideia | Aguardando decisão do proprietário |

## Regras do vault

- Nomes de arquivo: sem acentos, sem espaços, hífens (`banco-de-dados.md`)
- Frontmatter obrigatório: `tags`, `criado`, `atualizado`
- Wikilinks `[[arquivo]]` para referências entre notas
- Destaques: `> [!NOTE]`, `> [!WARNING]`, `> [!TODO]`
- Idioma: português brasileiro; nomes técnicos do código em inglês quando for convenção (ex.: `Router`, `pool`)
- Ao modificar código: atualizar [[Tecnico/changelog]] sempre; [[Tecnico/api]] e [[Tecnico/banco-de-dados]] quando afetados; status em Projetos/ quando mudar

## TODO

- [x] Responder [[Inbox/questoes-em-aberto]] — nomes dos aptos definidos: Ed. Florença (REF.402) e Ed. Andorinha (REF.22)
- [x] Popular os apartamentos reais no banco — seed criado e pronto (`npm run seed:aptos`)
- [ ] Executar deploy na VM GCP ([[Projetos/deploy-gcp]])
- [ ] Upload de comprovante de despesa (campo `comprovante_url` existe, falta o upload em si)
- [ ] Autenticação simples (login único do proprietário) antes de expor na internet
