import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, fmtMoeda, LOCALIDADES } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import CardAnimado from '../components/CardAnimado.jsx';
import { SkeletonKpis, SkeletonTabela } from '../components/Skeleton.jsx';
import { useVariantesSecao } from '../animacoes.js';

const TITULOS = { praia: 'Dashboard Praia', restante: 'Dashboard Restante', geral: 'Visão Geral' };

export default function Dashboard() {
  const { escopo } = useParams();
  const hoje = new Date();
  const [inicio, setInicio] = useState(new Date(hoje.getFullYear(), hoje.getMonth(), 1).toISOString().slice(0, 10));
  const [fim, setFim] = useState(new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).toISOString().slice(0, 10));
  const [aptoId, setAptoId] = useState('');
  const [aptos, setAptos] = useState([]);
  const [dados, setDados] = useState(null);

  const secao1 = useVariantesSecao(0);
  const secao2 = useVariantesSecao(1);

  useEffect(() => {
    const q = escopo !== 'geral' ? `?localidade=${escopo}` : '';
    api.get(`/apartamentos${q}`).then(setAptos);
    setAptoId('');
  }, [escopo]);

  useEffect(() => {
    setDados(null);
    const p = new URLSearchParams({ inicio, fim });
    if (escopo !== 'geral') p.set('localidade', escopo);
    if (aptoId) p.set('apartamento_id', aptoId);
    api.get(`/dashboard?${p}`).then(setDados);
  }, [escopo, inicio, fim, aptoId]);

  const kpis = dados && [
    { rotulo: 'Receita recebida', valor: fmtMoeda(dados.receita) },
    { rotulo: 'Despesas', valor: fmtMoeda(dados.despesas) },
    { rotulo: 'Resultado', valor: fmtMoeda(dados.resultado), classe: dados.resultado >= 0 ? 'pos' : 'neg' },
    { rotulo: 'Taxa de ocupação', valor: `${dados.taxa_ocupacao}%` },
    { rotulo: 'Aluguéis no período', valor: dados.num_alugueis },
  ];

  return (
    <PaginaAnimada titulo={TITULOS[escopo] || 'Dashboard'} subtitulo="Resultados do período selecionado">
      <div className="filtros">
        <div><label>Início</label><input type="date" value={inicio} onChange={(e) => setInicio(e.target.value)} /></div>
        <div><label>Fim</label><input type="date" value={fim} onChange={(e) => setFim(e.target.value)} /></div>
        <div><label>Apartamento</label>
          <select value={aptoId} onChange={(e) => setAptoId(e.target.value)}>
            <option value="">Todos</option>
            {aptos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
        </div>
      </div>

      {!dados ? (
        <>
          <SkeletonKpis quantidade={5} />
          <SkeletonTabela linhas={5} colunas={5} />
        </>
      ) : (
        <>
          <div className="kpis">
            {kpis.map((k, i) => (
              <CardAnimado key={k.rotulo} indice={i}>
                <div className="kpi">
                  <div className="rotulo">{k.rotulo}</div>
                  <div className={`valor ${k.classe || ''}`}>{k.valor}</div>
                </div>
              </CardAnimado>
            ))}
          </div>

          {escopo === 'geral' && dados.por_localidade?.length > 0 && (
            <motion.div {...secao1}>
              <h2>Receita por localidade (período)</h2>
              <table style={{ marginBottom: 24 }}>
                <thead><tr><th>Localidade</th><th className="num">Receita</th></tr></thead>
                <tbody>
                  {dados.por_localidade.map((l) => (
                    <tr key={l.localidade}><td>{LOCALIDADES[l.localidade]}</td><td className="num">{fmtMoeda(l.receita)}</td></tr>
                  ))}
                </tbody>
              </table>
            </motion.div>
          )}

          <motion.div {...secao2}>
            <h2>Pagamentos pendentes / em aberto</h2>
            {dados.pendentes.length === 0 ? <div className="vazio">Nenhum pagamento pendente no período. Tudo em dia.</div> : (
              <table>
                <thead><tr><th>Apto</th><th>Cliente</th><th className="num">Valor líquido</th><th className="num">Pago</th><th className="num">Falta</th></tr></thead>
                <tbody>
                  {dados.pendentes.map((p) => (
                    <tr key={p.id}>
                      <td>{p.apartamento_nome}</td>
                      <td>{p.cliente_nome}</td>
                      <td className="num">{fmtMoeda(p.valor_liquido)}</td>
                      <td className="num">{fmtMoeda(p.total_pago)}</td>
                      <td className="num" style={{ color: 'var(--terracota)', fontWeight: 600 }}>{fmtMoeda(p.valor_liquido - p.total_pago)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </motion.div>
        </>
      )}
    </PaginaAnimada>
  );
}
