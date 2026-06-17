import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

// Lista aptos (filtro opcional por localidade) com status calculado:
// ocupado (aluguel confirmado cobrindo hoje) | despesa_pendente (vencida e não paga) | livre
r.get('/', async (req, res, next) => {
  try {
    const { localidade } = req.query;
    const params = [];
    let where = 'WHERE a.ativo = TRUE';
    if (localidade) {
      params.push(localidade);
      where += ` AND a.localidade = $${params.length}`;
    }
    const { rows } = await query(`
      SELECT a.*,
        EXISTS (
          SELECT 1 FROM alugueis al
          WHERE al.apartamento_id = a.id AND al.status = 'confirmado'
            AND CURRENT_DATE BETWEEN al.data_entrada AND al.data_saida
        ) AS ocupado,
        EXISTS (
          SELECT 1 FROM despesas d
          WHERE d.apartamento_id = a.id AND d.pago = FALSE
            AND d.vencimento IS NOT NULL AND d.vencimento < CURRENT_DATE
        ) AS despesa_pendente
      FROM apartamentos a
      ${where}
      ORDER BY a.localidade, a.nome
    `, params);
    res.json(rows);
  } catch (e) { next(e); }
});

r.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query('SELECT * FROM apartamentos WHERE id = $1', [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: 'Apartamento não encontrado' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

r.post('/', async (req, res, next) => {
  try {
    const { nome, localidade, rua, numero, complemento, cidade, capacidade, observacoes } = req.body;
    if (!nome || !localidade) return res.status(400).json({ erro: 'nome e localidade são obrigatórios' });
    const { rows } = await query(`
      INSERT INTO apartamentos (nome, localidade, rua, numero, complemento, cidade, capacidade, observacoes)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *
    `, [nome, localidade, rua, numero, complemento, cidade, capacidade, observacoes]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

r.put('/:id', async (req, res, next) => {
  try {
    const { nome, localidade, rua, numero, complemento, cidade, capacidade, observacoes, ativo } = req.body;
    const { rows } = await query(`
      UPDATE apartamentos SET
        nome = COALESCE($1, nome), localidade = COALESCE($2, localidade),
        rua = COALESCE($3, rua), numero = COALESCE($4, numero),
        complemento = COALESCE($5, complemento), cidade = COALESCE($6, cidade),
        capacidade = COALESCE($7, capacidade), observacoes = COALESCE($8, observacoes),
        ativo = COALESCE($9, ativo)
      WHERE id = $10 RETURNING *
    `, [nome, localidade, rua, numero, complemento, cidade, capacidade, observacoes, ativo, req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: 'Apartamento não encontrado' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

// Regra de negócio: histórico preservado — desativa em vez de deletar
r.delete('/:id', async (req, res, next) => {
  try {
    await query('UPDATE apartamentos SET ativo = FALSE WHERE id = $1', [req.params.id]);
    res.json({ ok: true, mensagem: 'Apartamento desativado (histórico preservado)' });
  } catch (e) { next(e); }
});

export default r;
