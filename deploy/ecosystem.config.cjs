// pm2: mantém a API rodando e reinicia em caso de queda ou reboot da VM
module.exports = {
  apps: [
    {
      name: 'gestao-alugueis-api',
      cwd: '/opt/gestao-alugueis/backend',
      script: 'src/server.js',
      env: { NODE_ENV: 'production', PORT: 3001 },
      // DATABASE_URL fica no arquivo backend/.env (lido pelo dotenv)
      max_memory_restart: '300M',
    },
  ],
};
