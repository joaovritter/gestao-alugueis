import { Router } from 'express';
import { query } from '../db.js';

const r = Router();

// GET /api/dashboard?inicio=YYYY-MM-DD&fim=YYYY-MM-DD&localidade=praia|restante&apartamento_id=N
// Indicadores: receita, despesas, resultado, taxa de ocupação, nº de aluguéis, pendências
r.get('/', async (req, res, next) => {
  try {
    const hoje = new Date();
    const inicio = req.query.inicio || new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0, 10);
    const fim = req.query.fim || new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().slice(0, 10);
    const { localidade, apartamento_id } = req.query;

    const filtroApto = (alias) => {
      const conds = [];
      if (localidade) conds.push(`${alias}.localidade = $3`);
      if (apartamento_id) conds.push(`${alias}.id = $${localidade ? 4 : 3}`);
      return conds.length ? 'AND ' + conds.join(' AND ') : '';
    };
    const params = [inicio, fim];
    if (localidade) params.push(localidade);
    if (apartamento_id) params.push(apartamento_id);

    // Receita: pagamentos recebidos no período
    const receita = await query(`
      SELECT COALESCE(SUM(p.valor), 0) AS total
      FROM pagamentos p
      JOIN alugueis al ON al.id = p.aluguel_id
      JOIN apartamentos a ON a.id = al.apartamento_id
      WHERE p.data_pagamento BETWEEN $1 AND $2 ${filtroApto('a')}
    `, params);

    // Despesas por competência no período
    const despesas = await query(`
      SELECT COALESCE(SUM(d.valor), 0) AS total
      FROM despesas d
      JOIN apartamentos a ON a.id = d.apartamento_id
      WHERE d.competencia BETWEEN $1 AND $2 ${filtroApto('a')}
    `, params);

    // Ocupação: dias ocupados por aluguéis confirmados / dias disponíveis no período
    const ocupacao = await query(`
      WITH aptos AS (
        SELECT a.id FROM apartamentos a
        WHERE a.ativo = TRUE ${filtroApto('a')}
      ),
      dias AS (
        SELECT COALESCE(SUM(
          GREATEST(0, LEAST(al.data_saida, $2::date) - GREATEST(al.data_entrada, $1::date) + 1)
        ), 0) AS ocupados
        FROM alugueis al
        WHERE al.status = 'confirmado'
          AND al.apartamento_id IN (SELECT id FROM aptos)
          AND al.data_entrada <= $2::date AND al.data_saida >= $1::date
      )
      SELECT
        (SELECT ocupados FROM dias)::int AS dias_ocupados,
        (SELECT COUNT(*) FROM aptos)::int * (($2::date - $1::date) + 1) AS dias_disponiveis
    `, params);

    // Nº de aluguéis com interseção no período
    const numAlugueis = await query(`
      SELECT COUNT(*)::int AS total
      FROM alugueis al
      JOIN apartamentos a ON a.id = al.apartamento_id
      WHERE al.status <> 'cancelado'
        AND al.data_entrada <= $2::date AND al.data_saida >= $1::date ${filtroApto('a')}
    `, params);

    // Pagamentos pendentes: aluguéis não cancelados cujo total pago < valor líquido
    const pendentes = await query(`
      SELECT al.id, a.nome AS apartamento_nome, c.nome AS cliente_nome,
             al.valor_total, al.desconto_valor, al.desconto_percentual,
             (al.valor_total
               - COALESCE(al.desconto_valor, 0)
               - al.valor_total * COALESCE(al.desconto_percentual, 0) / 100
               + CASE WHEN al.limpeza_separada THEN COALESCE(al.valor_limpeza, 0) ELSE 0 END
             ) AS valor_liquido,
             COALESCE(SUM(p.valor), 0) AS total_pago
      FROM alugueis al
      JOIN apartamentos a ON a.id = al.apartamento_id
      JOIN clientes c ON c.id = al.cliente_id
      LEFT JOIN pagamentos p ON p.aluguel_id = al.id
      WHERE al.status <> 'cancelado'
        AND al.data_entrada <= $2::date AND al.data_saida >= $1::date ${filtroApto('a')}
      GROUP BY al.id, a.nome, c.nome
      HAVING COALESCE(SUM(p.valor), 0) < (al.valor_total
               - COALESCE(al.desconto_valor, 0)
               - al.valor_total * COALESCE(al.desconto_percentual, 0) / 100
               + CASE WHEN al.limpeza_separada THEN COALESCE(al.valor_limpeza, 0) ELSE 0 END)
    `, params);

    // Comparativo por localidade (para o dashboard geral)
    const porLocalidade = await query(`
      SELECT a.localidade,
        COALESCE(SUM(p.valor) FILTER (WHERE p.data_pagamento BETWEEN $1 AND $2), 0) AS receita
      FROM apartamentos a
      LEFT JOIN alugueis al ON al.apartamento_id = a.id
      LEFT JOIN pagamentos p ON p.aluguel_id = al.id
      GROUP BY a.localidade
    `, [inicio, fim]);

    const o = ocupacao.rows[0];
    const receitaTotal = Number(receita.rows[0].total);
    const despesasTotal = Number(despesas.rows[0].total);

    res.json({
      periodo: { inicio, fim },
      receita: receitaTotal,
      despesas: despesasTotal,
      resultado: receitaTotal - despesasTotal,
      dias_ocupados: o.dias_ocupados,
      dias_disponiveis: o.dias_disponiveis,
      taxa_ocupacao: o.dias_disponiveis > 0 ? +(100 * o.dias_ocupados / o.dias_disponiveis).toFixed(1) : 0,
      num_alugueis: numAlugueis.rows[0].total,
      pendentes: pendentes.rows,
      por_localidade: porLocalidade.rows,
    });
  } catch (e) { next(e); }
});

export default r;
