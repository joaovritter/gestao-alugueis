import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, fmtMoeda, fmtData, CATEGORIAS } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import CardAnimado from '../components/CardAnimado.jsx';
import { Skeleton, SkeletonKpis, SkeletonTabela } from '../components/Skeleton.jsx';
import { useVariantesSecao } from '../animacoes.js';

export default function ApartamentoDetalhe() {
  const { id } = useParams();
  const [apto, setApto] = useState(null);
  const [alugueis, setAlugueis] = useState([]);
  const [despesas, setDespesas] = useState([]);
  const [pagamentos, setPagamentos] = useState([]);
  const [resumo, setResumo] = useState(null);

  const secA = useVariantesSecao(0);
  const secB = useVariantesSecao(1);
  const secC = useVariantesSecao(2);

  useEffect(() => {
    api.get(`/apartamentos/${id}`).then(setApto);
    api.get(`/alugueis?apartamento_id=${id}`).then(setAlugueis);
    api.get(`/despesas?apartamento_id=${id}`).then(setDespesas);
    api.get(`/pagamentos?apartamento_id=${id}`).then(setPagamentos);
    api.get(`/dashboard?apartamento_id=${id}`).then(setResumo);
  }, [id]);

  if (!apto) {
    return (
      <PaginaAnimada titulo={<Skeleton largura={220} altura={26} />}>
        <SkeletonKpis quantidade={4} />
        <SkeletonTabela linhas={4} colunas={5} />
      </PaginaAnimada>
    );
  }

  const subtitulo = `${apto.localidade === 'praia' ? 'Praia' : 'Restante'} · ${[apto.rua, apto.numero, apto.cidade].filter(Boolean).join(', ') || 'sem endereço'}${apto.capacidade ? ` · até ${apto.capacidade} pessoas` : ''}`;

  return (
    <PaginaAnimada
      titulo={apto.nome}
      subtitulo={subtitulo}
      acao={
        <div style={{ display: 'flex', gap: 10 }}>
          <Link className="btn" to={`/alugueis/novo?apartamento_id=${id}`}>Registrar aluguel</Link>
          <Link className="btn sec" to={`/apartamentos/${id}/editar`}>Editar</Link>
        </div>
      }
    >
      {resumo && (
        <div className="kpis">
          {[
            { rotulo: 'Receita (mês atual)', valor: fmtMoeda(resumo.receita) },
            { rotulo: 'Despesas', valor: fmtMoeda(resumo.despesas) },
            { rotulo: 'Resultado', valor: fmtMoeda(resumo.resultado), classe: resumo.resultado >= 0 ? 'pos' : 'neg' },
            { rotulo: 'Ocupação', valor: `${resumo.taxa_ocupacao}%` },
          ].map((k, i) => (
            <CardAnimado key={k.rotulo} indice={i}>
              <div className="kpi">
                <div className="rotulo">{k.rotulo}</div>
                <div className={`valor ${k.classe || ''}`}>{k.valor}</div>
              </div>
            </CardAnimado>
          ))}
        </div>
      )}

      <motion.div {...secA}>
        <h2>Aluguéis</h2>
        {alugueis.length === 0 ? <div className="vazio">Nenhum aluguel registrado para este apartamento.</div> : (
          <table>
            <thead><tr><th>Período</th><th>Locatário</th><th className="num">Valor</th><th className="num">Pago</th><th>Status</th></tr></thead>
            <tbody>
              {alugueis.map((al) => (
                <tr key={al.id}>
                  <td>{fmtData(al.data_entrada)} → {fmtData(al.data_saida)}</td>
                  <td><Link to={`/clientes/${al.cliente_id}`}>{al.cliente_nome}</Link></td>
                  <td className="num">{fmtMoeda(al.valor_total)}</td>
                  <td className="num">{fmtMoeda(al.total_pago)}</td>
                  <td><span className={`badge ${al.status}`}>{al.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>

      <motion.div {...secB} style={{ marginTop: 26 }}>
        <h2>Despesas</h2>
        {despesas.length === 0 ? <div className="vazio">Nenhuma despesa lançada.</div> : (
          <table>
            <thead><tr><th>Categoria</th><th>Competência</th><th>Vencimento</th><th className="num">Valor</th><th>Pago?</th></tr></thead>
            <tbody>
              {despesas.map((d) => (
                <tr key={d.id}>
                  <td>{CATEGORIAS[d.categoria] || d.categoria}</td>
                  <td>{fmtData(d.competencia)}</td>
                  <td>{fmtData(d.vencimento)}</td>
                  <td className="num">{fmtMoeda(d.valor)}</td>
                  <td>{d.pago ? <span className="badge confirmado">Sim</span> : <span className="badge pendente">Não</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>

      <motion.div {...secC} style={{ marginTop: 26 }}>
        <h2>Pagamentos recebidos</h2>
        {pagamentos.length === 0 ? <div className="vazio">Nenhum pagamento recebido.</div> : (
          <table>
            <thead><tr><th>Data</th><th>Pagador</th><th>Forma</th><th className="num">Valor</th></tr></thead>
            <tbody>
              {pagamentos.map((p) => (
                <tr key={p.id}>
                  <td>{fmtData(p.data_pagamento)}</td>
                  <td>{p.pagador_nome || p.cliente_nome}</td>
                  <td>{p.forma_pagamento || '—'}</td>
                  <td className="num">{fmtMoeda(p.valor)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </PaginaAnimada>
  );
}
