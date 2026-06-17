import { useEffect, useState, Fragment } from 'react';
import { Link } from 'react-router-dom';
import { api, fmtMoeda, fmtData, LOCALIDADES } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { SkeletonTabela } from '../components/Skeleton.jsx';
import { useFeedback } from '../components/Feedback.jsx';

export default function Alugueis() {
  const [lista, setLista] = useState(null);
  const [filtros, setFiltros] = useState({ localidade: '', status: '' });
  const [detalhe, setDetalhe] = useState(null); // aluguel expandido p/ registrar pagamento
  const [pg, setPg] = useState({ data_pagamento: '', valor: '', pagador_nome: '', pagador_telefone: '', forma_pagamento: 'pix', observacoes: '' });
  const feedback = useFeedback();

  const carregar = () => {
    const q = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v)).toString();
    api.get(`/alugueis${q ? '?' + q : ''}`).then(setLista);
  };
  useEffect(carregar, [filtros]);

  const registrarPagamento = async (aluguelId) => {
    try {
      await api.post('/pagamentos', { ...pg, aluguel_id: aluguelId, valor: Number(pg.valor) });
      feedback.sucesso('Pagamento registrado.');
      setDetalhe(null);
      setPg({ data_pagamento: '', valor: '', pagador_nome: '', pagador_telefone: '', forma_pagamento: 'pix', observacoes: '' });
      carregar();
    } catch (e) { feedback.erro(e.message); }
  };

  return (
    <PaginaAnimada
      titulo="Aluguéis"
      subtitulo="Reservas e contratos registrados"
      acao={<Link className="btn" to="/alugueis/novo">Registrar aluguel</Link>}
    >
      <div className="filtros">
        <div><label>Localidade</label>
          <select value={filtros.localidade} onChange={(e) => setFiltros({ ...filtros, localidade: e.target.value })}>
            <option value="">Todas</option><option value="praia">Praia</option><option value="restante">Restante</option>
          </select>
        </div>
        <div><label>Status</label>
          <select value={filtros.status} onChange={(e) => setFiltros({ ...filtros, status: e.target.value })}>
            <option value="">Todos</option><option value="confirmado">Confirmado</option>
            <option value="pendente">Pendente</option><option value="cancelado">Cancelado</option>
          </select>
        </div>
      </div>

      {lista === null ? <SkeletonTabela linhas={6} colunas={7} /> : lista.length === 0 ? (
        <div className="vazio">Nenhum aluguel encontrado com esses filtros.</div>
      ) : (
        <table>
          <thead><tr><th>Apto</th><th>Período</th><th>Locatário</th><th className="num">Valor</th><th className="num">Pago</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {lista.map((al) => (
              <Fragment key={al.id}>
                <tr>
                  <td><Link to={`/apartamentos/${al.apartamento_id}`}>{al.apartamento_nome}</Link><br /><small style={{ color: 'var(--cinza)' }}>{LOCALIDADES[al.localidade]}</small></td>
                  <td>{fmtData(al.data_entrada)} → {fmtData(al.data_saida)}</td>
                  <td>{al.cliente_nome}</td>
                  <td className="num">{fmtMoeda(al.valor_total)}</td>
                  <td className="num">{fmtMoeda(al.total_pago)}</td>
                  <td><span className={`badge ${al.status}`}>{al.status}</span></td>
                  <td><button className="sec" onClick={() => setDetalhe(detalhe === al.id ? null : al.id)}>+ Pagamento</button></td>
                </tr>
                {detalhe === al.id && (
                  <tr>
                    <td colSpan={7}>
                      <div className="campos">
                        <div><label>Data *</label><input type="date" value={pg.data_pagamento} onChange={(e) => setPg({ ...pg, data_pagamento: e.target.value })} /></div>
                        <div><label>Valor (R$) *</label><input type="number" step="0.01" value={pg.valor} onChange={(e) => setPg({ ...pg, valor: e.target.value })} /></div>
                        <div><label>Pagador (nome)</label><input value={pg.pagador_nome} onChange={(e) => setPg({ ...pg, pagador_nome: e.target.value })} /></div>
                        <div><label>Pagador (telefone)</label><input value={pg.pagador_telefone} onChange={(e) => setPg({ ...pg, pagador_telefone: e.target.value })} /></div>
                        <div><label>Forma</label>
                          <select value={pg.forma_pagamento} onChange={(e) => setPg({ ...pg, forma_pagamento: e.target.value })}>
                            <option value="pix">Pix</option><option value="dinheiro">Dinheiro</option>
                            <option value="transferencia">Transferência</option><option value="boleto">Boleto</option>
                          </select>
                        </div>
                      </div>
                      <div className="acoes-form">
                        <button onClick={() => registrarPagamento(al.id)}>Salvar pagamento</button>
                        <button className="sec" onClick={() => setDetalhe(null)}>Cancelar</button>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      )}
    </PaginaAnimada>
  );
}
