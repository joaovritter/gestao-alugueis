---
tags:
  - projeto/deploy-gcp
status: planejando
criado: 2026-06-12
atualizado: 2026-06-12
---

# Deploy na VM Google Cloud

## Objetivo
Colocar o sistema no ar na VM existente do proprietário, acessível via web (desktop e celular).

## Escopo
Inclui: Postgres na VM, pm2 para o backend, nginx servindo o build do front + proxy /api, firewall GCP. Fora: domínio/HTTPS (recomendado, decidir).

## Tarefas
- [ ] Seguir [[../../deploy/guia-deploy-gcp]] (na pasta deploy/ do repositório)
- [ ] Criar usuário/senha fortes no Postgres
- [ ] Adicionar autenticação básica antes de expor ([[../CLAUDE]] TODO)
- [ ] (Recomendado) domínio + certbot HTTPS

## Decisões técnicas

