# Sistema de Gestão de Imóveis para Aluguel — Ritter (uso interno)

Gestão de apartamentos de temporada/fixo em duas localidades (Praia e Restante): aluguéis, pagamentos parcelados, despesas por apto, clientes e dashboards.

**Stack:** Node 20 + Express · React 18 (Vite) · PostgreSQL · deploy em VM Google Cloud (nginx + pm2)

## Rodando localmente

```bash
docker compose up -d postgres                      # banco
cd backend && cp .env.example .env && npm install
npm run migrate && npm run dev                     # API em :3001
# em outro terminal:
cd frontend && npm install && npm run dev          # UI em :5173
```
como
## Documentação (vault Obsidian / Claude Code)

Toda a memória do projeto vive em `docs/` — comece por `docs/CLAUDE.md`:
- `docs/Tecnico/` — arquitetura, API, banco, decisões, changelog
- `docs/Projetos/` — features e status
- `docs/Inbox/questoes-em-aberto.md` — pendências do levantamento

## Deploy

Guia completo passo a passo em `deploy/guia-deploy-gcp.md`.
