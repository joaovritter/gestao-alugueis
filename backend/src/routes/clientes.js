import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

r.get('/', async (req, res, next) => {
  try {
    const { busca } = req.query;
    const params = [];
    let where = '';
    if (busca) {
      params.push(`%${busca}%`);
      where = 'WHERE c.nome ILIKE $1 OR c.telefone ILIKE $1';
    }
    const { rows } = await query(`
      SELECT c.*, COUNT(al.id)::int AS total_alugueis
      FROM clientes c
      LEFT JOIN alugueis al ON al.cliente_id = c.id
      ${where}
      GROUP BY c.id
      ORDER BY c.nome
    `, params);
    res.json(rows);
  } catch (e) { next(e); }
});

// Cliente + histórico de aluguéis em qualquer apto
r.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM clientes WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: 'Cliente não encontrado' });
    const historico = await query(`
      SELECT al.*, a.nome AS apartamento_nome, a.localidade
      FROM alugueis al JOIN apartamentos a ON a.id = al.apartamento_id
      WHERE al.cliente_id = $1 ORDER BY al.data_entrada DESC
    `, [req.params.id]);
    res.json({ ...rows[0], historico: historico.rows });
  } catch (e) { next(e); }
});

r.post('/', async (req, res, next) => {
  try {
    const { nome, telefone, email, rua, numero, cidade, estado, documento, observacoes } = req.body;
    if (!nome) return res.status(400).json({ erro: 'nome é obrigatório' });
    const { rows } = await query(`
      INSERT INTO clientes (nome, telefone, email, rua, numero, cidade, estado, documento, observacoes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *
    `, [nome, telefone, email, rua, numero, cidade, estado, documento, observacoes]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

r.put('/:id', async (req, res, next) => {
  try {
    const { nome, telefone, email, rua, numero, cidade, estado, documento, observacoes } = req.body;
    const { rows } = await query(`
      UPDATE clientes SET
        nome = COALESCE($1, nome), telefone = COALESCE($2, telefone),
        email = COALESCE($3, email), rua = COALESCE($4, rua),
        numero = COALESCE($5, numero), cidade = COALESCE($6, cidade),
        estado = COALESCE($7, estado), documento = COALESCE($8, documento),
        observacoes = COALESCE($9, observacoes)
      WHERE id = $10 RETURNING *
    `, [nome, telefone, email, rua, numero, cidade, estado, documento, observacoes, req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: 'Cliente não encontrado' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

export default r;
