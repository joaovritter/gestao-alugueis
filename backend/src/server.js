import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apartamentos from './routes/apartamentos.js';
import clientes from './routes/clientes.js';
import alugueis from './routes/alugueis.js';
import pagamentos from './routes/pagamentos.js';
import despesas from './routes/despesas.js';
import dashboard from './routes/dashboard.js';

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/apartamentos', apartamentos);
app.use('/api/clientes', clientes);
app.use('/api/alugueis', alugueis);
app.use('/api/pagamentos', pagamentos);
app.use('/api/despesas', despesas);
app.use('/api/dashboard', dashboard);

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ erro: 'Erro interno', detalhe: err.message });
});

const port = process.env.PORT || 3001;
app.listen(port, () => console.log(`API rodando na porta ${port}`));
