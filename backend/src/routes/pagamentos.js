import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

r.get('/', async (req, res, next) => {
  try {
    const { aluguel_id, apartamento_id } = req.query;
    const params = [];
    const conds = [];
    if (aluguel_id)     { params.push(aluguel_id);     conds.push(`p.aluguel_id = $${params.length}`); }
    if (apartamento_id) { params.push(apartamento_id); conds.push(`al.apartamento_id = $${params.length}`); }
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
    const { rows } = await query(`
      SELECT p.*, al.apartamento_id, a.nome AS apartamento_nome, c.nome AS cliente_nome
      FROM pagamentos p
      JOIN alugueis al ON al.id = p.aluguel_id
      JOIN apartamentos a ON a.id = al.apartamento_id
      JOIN clientes c ON c.id = al.cliente_id
      ${where}
      ORDER BY p.data_pagamento DESC
    `, params);
    res.json(rows);
  } catch (e) { next(e); }
});

r.post('/', async (req, res, next) => {
  try {
    const { aluguel_id, data_pagamento, valor, pagador_nome, pagador_telefone, forma_pagamento, observacoes } = req.body;
    if (!aluguel_id || !data_pagamento || valor == null)
      return res.status(400).json({ erro: 'aluguel_id, data_pagamento e valor são obrigatórios' });
    const { rows } = await query(`
      INSERT INTO pagamentos (aluguel_id, data_pagamento, valor, pagador_nome, pagador_telefone, forma_pagamento, observacoes)
      VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *
    `, [aluguel_id, data_pagamento, valor, pagador_nome, pagador_telefone, forma_pagamento, observacoes]);
    res.status(201).json(rows[0]);
  } catch (e) { next(e); }
});

r.delete('/:id', async (req, res, next) => {
  try {
    await query('DELETE FROM pagamentos WHERE id = $1', [req.params.id]);
    res.json({ ok: true });
  } catch (e) { next(e); }
});

export default r;
