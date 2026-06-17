import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

r.get('/', async (req, res, next) => {
  try {
    const { apartamento_id, localidade, categoria, pago, inicio, fim } = req.query;
    const params = [];
    const conds = [];
    if (apartamento_id) { params.push(apartamento_id); conds.push(`d.apartamento_id = $${params.length}`); }
    if (localidade)     { params.push(localidade);     conds.push(`a.localidade = $${params.length}`); }
    if (categoria)      { params.push(categoria);      conds.push(`d.categoria = $${params.length}`); }
    if (pago !== undefined && pago !== '') { params.push(pago === 'true'); conds.push(`d.pago = $${params.length}`); }
    if (inicio) { params.push(inicio); conds.push(`d.competencia >= $${params.length}`); }
    if (fim)    { params.push(fim);    conds.push(`d.competencia <= $${params.length}`); }
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
    const { rows } = await query(`
      SELECT d.*, a.nome AS apartamento_nome, a.localidade
      FROM despesas d JOIN apartamentos a ON a.id = d.apartamento_id
      ${where}
      ORDER BY d.competencia DESC, d.vencimento DESC NULLS LAST
    `, params);
    res.json(rows);
  } catch (e) { next(e); }
});

r.post('/', async (req, res, next) => {
  try {
    const { apartamento_id, categoria, competencia, vencimento, valor, pago, data_pagamento, comprovante_url, observacoes } = req.body;
    if (!apartamento_id || !categoria || !competencia || valor == null)
      return res.status(400).json({ erro: 'apartamento_id, categoria, competencia e valor são obrigatórios' });
    const { rows } = await query(`
      INSERT INTO despesas (apartamento_id, categoria, competencia, vencimento, valor, pago, data_pagamento, comprovante_url, observacoes)
      VALUES ($1,$2,$3,$4,$5,COALESCE($6,FALSE),$7,$8,$9) RETURNING *
    `, [apartamento_id, categoria, competencia, vencimento, valor, pago, data_pagamento, comprovante_url, observacoes]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

r.put('/:id', async (req, res, next) => {
  try {
    const campos = ['apartamento_id','categoria','competencia','vencimento','valor','pago','data_pagamento','comprovante_url','observacoes'];
    const sets = [];
    const params = [];
    for (const c of campos) {
      if (req.body[c] !== undefined) {
        params.push(req.body[c]);
        sets.push(`${c} = $${params.length}`);
      }
    }
    if (!sets.length) return res.status(400).json({ erro: 'Nenhum campo para atualizar' });
    params.push(req.params.id);
    const { rows } = await query(
      `UPDATE despesas SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING *`, params);
    if (!rows[0]) return res.status(404).json({ erro: 'Despesa não encontrada' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

r.delete('/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM despesas WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default r;
