---
tags:
  - tecnico/deploy
criado: 2026-06-12
atualizado: 2026-06-12
---

# Guia de Deploy — VM Google Cloud (Ubuntu 22.04/24.04)

Resultado final: nginx na porta 80 servindo o frontend e fazendo proxy de `/api` para o backend Node gerenciado pelo pm2, com Postgres local na VM.

## 0. Pré-requisitos na VM

- VM Ubuntu com IP externo (Compute Engine)
- Firewall do GCP: regra liberando **tcp:80** (e tcp:443 se for usar HTTPS). No console: VPC Network → Firewall → criar regra `allow-http` com target na sua VM ou tag `http-server` (marque a checkbox "Allow HTTP traffic" na VM, que é o atalho).
- **Não** libere a porta 5432 (Postgres) nem a 3001 (API) no firewall — só o nginx fica exposto.

## 1. Instalar dependências

```bash
sudo apt update && sudo apt upgrade -y
# Node 20 LTS
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs nginx postgresql postgresql-contrib git
sudo npm install -g pm2
```

## 2. Configurar o Postgres

```bash
sudo -u postgres psql << 'SQL'
CREATE USER alugueis WITH PASSWORD 'TROQUE-POR-UMA-SENHA-FORTE';
CREATE DATABASE gestao_alugueis OWNER alugueis;
SQL
```

> [!WARNING] Use uma senha forte e guarde-a. Ela vai no `.env` do backend.

## 3. Subir o código

```bash
sudo mkdir -p /opt/gestao-alugueis && sudo chown $USER /opt/gestao-alugueis
# Opção A: git clone do seu repositório
git clone SEU_REPOSITORIO /opt/gestao-alugueis
# Opção B: scp/upload do zip e descompactar em /opt/gestao-alugueis
```

## 4. Backend

```bash
cd /opt/gestao-alugueis/backend
npm install --omit=dev
cat > .env << 'ENV'
PORT=3001
DATABASE_URL=postgres://alugueis:TROQUE-POR-UMA-SENHA-FORTE@localhost:5432/gestao_alugueis
ENV
npm run migrate     # cria as tabelas

pm2 start ../deploy/ecosystem.config.cjs
pm2 save
pm2 startup         # siga o comando que ele imprimir (sudo env ...) para iniciar no boot
```

Teste: `curl http://localhost:3001/api/health` → `{"ok":true}`.

## 5. Frontend (build estático)

```bash
cd /opt/gestao-alugueis/frontend
npm install
npm run build
sudo mkdir -p /var/www/gestao-alugueis
sudo cp -r dist/* /var/www/gestao-alugueis/
```

## 6. nginx

```bash
sudo cp /opt/gestao-alugueis/deploy/nginx.conf /etc/nginx/sites-available/gestao-alugueis
sudo ln -sf /etc/nginx/sites-available/gestao-alugueis /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Acesse `http://IP-EXTERNO-DA-VM` no navegador (funciona em desktop e celular).

## 7. Atualizações futuras (rotina)

```bash
cd /opt/gestao-alugueis && git pull
cd backend && npm install --omit=dev && npm run migrate && pm2 restart gestao-alugueis-api
cd ../frontend && npm install && npm run build && sudo cp -r dist/* /var/www/gestao-alugueis/
```

## 8. Recomendado antes de usar de verdade

- [ ] **Autenticação**: o sistema não tem login na v1. Enquanto não houver, proteja com Basic Auth no nginx:
  ```bash
  sudo apt install -y apache2-utils
  sudo htpasswd -c /etc/nginx/.htpasswd ritter
  # e dentro do bloco server do nginx.conf, adicione:
  #   auth_basic "Restrito";
  #   auth_basic_user_file /etc/nginx/.htpasswd;
  sudo nginx -t && sudo systemctl reload nginx
  ```
- [ ] **HTTPS**: com um domínio apontando para a VM: `sudo apt install certbot python3-certbot-nginx && sudo certbot --nginx`
- [ ] **Backup do banco**: cron diário com `pg_dump`:
  ```bash
  crontab -e
  # 0 3 * * * pg_dump postgres://alugueis:SENHA@localhost:5432/gestao_alugueis | gzip > /opt/backups/alugueis-$(date +\%F).sql.gz
  ```
