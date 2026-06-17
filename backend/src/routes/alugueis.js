import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

// Lista com filtros: apartamento_id, localidade, status
r.get('/', async (req, res, next) => {
  try {
    const { apartamento_id, localidade, status } = req.query;
    const params = [];
    const conds = [];
    if (apartamento_id) { params.push(apartamento_id); conds.push(`al.apartamento_id = $${params.length}`); }
    if (localidade)     { params.push(localidade);     conds.push(`a.localidade = $${params.length}`); }
    if (status)         { params.push(status);         conds.push(`al.status = $${params.length}`); }
    const where = conds.length ? 'WHERE ' + conds.join(' AND ') : '';
    const { rows } = await query(`
      SELECT al.*, a.nome AS apartamento_nome, a.localidade,
             c.nome AS cliente_nome, c.telefone AS cliente_telefone,
             COALESCE((SELECT SUM(p.valor) FROM pagamentos p WHERE p.aluguel_id = al.id), 0) AS total_pago
      FROM alugueis al
      JOIN apartamentos a ON a.id = al.apartamento_id
      JOIN clientes c ON c.id = al.cliente_id
      ${where}
      ORDER BY al.data_entrada DESC
    `, params);
    res.json(rows);
  } catch (e) { next(e); }
});

r.get('/:id', async (req, res, next) => {
  try {
    const { rows } = await query(`
      SELECT al.*, a.nome AS apartamento_nome, a.localidade, c.nome AS cliente_nome
      FROM alugueis al
      JOIN apartamentos a ON a.id = al.apartamento_id
      JOIN clientes c ON c.id = al.cliente_id
      WHERE al.id = $1
    `, [req.params.id]);
    if (!rows[0]) return res.status(404).json({ erro: 'Aluguel não encontrado' });
    const pagamentos = await query(
      'SELECT * FROM pagamentos WHERE aluguel_id = $1 ORDER BY data_pagamento', [req.params.id]);
    res.json({ ...rows[0], pagamentos: pagamentos.rows });
  } catch (e) { next(e); }
});

r.post('/', async (req, res, next) => {
  try {
    const {
      apartamento_id, cliente_id, data_entrada, data_saida, tipo,
      valor_total, desconto_valor, desconto_percentual,
      inclui_limpeza, limpeza_separada, valor_limpeza, status, observacoes,
    } = req.body;
    if (!apartamento_id || !cliente_id || !data_entrada || !data_saida || valor_total == null)
      return res.status(400).json({ erro: 'apartamento_id, cliente_id, data_entrada, data_saida e valor_total são obrigatórios' });

    // Aviso de sobreposição com aluguel confirmado no mesmo apto
    const conflito = await query(`
      SELECT id FROM alugueis
      WHERE apartamento_id = $1 AND status = 'confirmado'
        AND daterange(data_entrada, data_saida, '[]') && daterange($2::date, $3::date, '[]')
    `, [apartamento_id, data_entrada, data_saida]);

    const { rows } = await query(`
      INSERT INTO alugueis (apartamento_id, cliente_id, data_entrada, data_saida, tipo,
        valor_total, desconto_valor, desconto_percentual,
        inclui_limpeza, limpeza_separada, valor_limpeza, status, observacoes)
      VALUES ($1,$2,$3,$4,COALESCE($5,'temporada'),$6,$7,$8,
        COALESCE($9,FALSE),COALESCE($10,FALSE),$11,COALESCE($12,'pendente'),$13)
      RETURNING *
    `, [apartamento_id, cliente_id, data_entrada, data_saida, tipo,
        valor_total, desconto_valor, desconto_percentual,
        inclui_limpeza, limpeza_separada, valor_limpeza, status, observacoes]);

    res.status(201).json({ ...rows[0], aviso_conflito: conflito.rows.length > 0 });
  } catch (e) { next(e); }
});

r.put('/:id', async (req, res, next) => {
  try {
    const campos = ['apartamento_id','cliente_id','data_entrada','data_saida','tipo',
      'valor_total','desconto_valor','desconto_percentual','inclui_limpeza',
      'limpeza_separada','valor_limpeza','status','observacoes'];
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
      `UPDATE alugueis SET ${sets.join(', ')} WHERE id = $${params.length} RETURNING *`, params);
    if (!rows[0]) return res.status(404).json({ erro: 'Aluguel não encontrado' });
    res.json(rows[0]);
  } catch (e) { next(e); }
});

export default r;
