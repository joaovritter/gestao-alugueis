import { useEffect, useState } from 'react';
import { api, fmtMoeda, fmtData, CATEGORIAS } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { SkeletonTabela } from '../components/Skeleton.jsx';
import { useFeedback } from '../components/Feedback.jsx';

const vazio = { apartamento_id: '', categoria: 'condominio', competencia: '', vencimento: '', valor: '', pago: false, data_pagamento: '', observacoes: '' };

export default function Despesas() {
  const [lista, setLista] = useState(null);
  const [aptos, setAptos] = useState([]);
  const [filtros, setFiltros] = useState({ apartamento_id: '', categoria: '', pago: '' });
  const [form, setForm] = useState(null);
  const feedback = useFeedback();

  const carregar = () => {
    const q = new URLSearchParams(Object.entries(filtros).filter(([, v]) => v !== '')).toString();
    api.get(`/despesas${q ? '?' + q : ''}`).then(setLista);
  };
  useEffect(() => { api.get('/apartamentos').then(setAptos); }, []);
  useEffect(carregar, [filtros]);

  const salvar = async () => {
    try {
      await api.post('/despesas', {
        ...form,
        apartamento_id: Number(form.apartamento_id),
        valor: Number(form.valor),
        competencia: form.competencia.length === 7 ? form.competencia + '-01' : form.competencia,
        vencimento: form.vencimento || null,
        data_pagamento: form.data_pagamento || null,
      });
      setForm(null);
      feedback.sucesso('Despesa lançada.');
      carregar();
    } catch (e) { feedback.erro(e.message); }
  };

  const marcarPago = async (d) => {
    try {
      await api.put(`/despesas/${d.id}`, { pago: true, data_pagamento: new Date().toISOString().slice(0, 10) });
      feedback.sucesso('Despesa marcada como paga.');
      carregar();
    } catch (e) { feedback.erro(e.message); }
  };

  return (
    <PaginaAnimada
      titulo="Despesas"
      subtitulo="Custos por apartamento"
      acao={<button onClick={() => setForm(form ? null : { ...vazio })}>{form ? 'Fechar' : 'Lançar despesa'}</button>}
    >
      {form && (
        <div className="painel">
          <div className="campos">
            <div><label>Apartamento *</label>
              <select value={form.apartamento_id} onChange={(e) => setForm({ ...form, apartamento_id: e.target.value })}>
                <option value="">Selecione…</option>
                {aptos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
              </select>
            </div>
            <div><label>Categoria *</label>
              <select value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                {Object.entries(CATEGORIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </div>
            <div><label>Competência (mês/ano) *</label><input type="month" value={form.competencia.slice(0, 7)} onChange={(e) => setForm({ ...form, competencia: e.target.value })} /></div>
            <div><label>Vencimento</label><input type="date" value={form.vencimento} onChange={(e) => setForm({ ...form, vencimento: e.target.value })} /></div>
            <div><label>Valor (R$) *</label><input type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} /></div>
            <div>
              <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center', marginTop: 24 }}>
                <input type="checkbox" style={{ width: 'auto' }} checked={form.pago} onChange={(e) => setForm({ ...form, pago: e.target.checked })} />
                Já está pago
              </label>
            </div>
            {form.pago && <div><label>Data de pagamento</label><input type="date" value={form.data_pagamento} onChange={(e) => setForm({ ...form, data_pagamento: e.target.value })} /></div>}
          </div>
          <div style={{ marginTop: 14 }}>
            <label>Observações</label>
            <textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} />
          </div>
          <div className="acoes-form"><button onClick={salvar}>Salvar despesa</button></div>
        </div>
      )}

      <div className="filtros">
        <div><label>Apartamento</label>
          <select value={filtros.apartamento_id} onChange={(e) => setFiltros({ ...filtros, apartamento_id: e.target.value })}>
            <option value="">Todos</option>
            {aptos.map((a) => <option key={a.id} value={a.id}>{a.nome}</option>)}
          </select>
        </div>
        <div><label>Categoria</label>
          <select value={filtros.categoria} onChange={(e) => setFiltros({ ...filtros, categoria: e.target.value })}>
            <option value="">Todas</option>
            {Object.entries(CATEGORIAS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select>
        </div>
        <div><label>Situação</label>
          <select value={filtros.pago} onChange={(e) => setFiltros({ ...filtros, pago: e.target.value })}>
            <option value="">Todas</option><option value="false">Em aberto</option><option value="true">Pagas</option>
          </select>
        </div>
      </div>

      {lista === null ? <SkeletonTabela linhas={6} colunas={7} /> : lista.length === 0 ? (
        <div className="vazio">Nenhuma despesa encontrada.</div>
      ) : (
        <table>
          <thead><tr><th>Apto</th><th>Categoria</th><th>Competência</th><th>Vencimento</th><th className="num">Valor</th><th>Pago?</th><th></th></tr></thead>
          <tbody>
            {lista.map((d) => (
              <tr key={d.id}>
                <td>{d.apartamento_nome}</td>
                <td>{CATEGORIAS[d.categoria] || d.categoria}</td>
                <td>{fmtData(d.competencia)?.slice(3)}</td>
                <td>{fmtData(d.vencimento)}</td>
                <td className="num">{fmtMoeda(d.valor)}</td>
                <td>{d.pago ? <span className="badge confirmado">Sim · {fmtData(d.data_pagamento)}</span> : <span className="badge pendente">Não</span>}</td>
                <td>{!d.pago && <button className="sec" onClick={() => marcarPago(d)}>Marcar pago</button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PaginaAnimada>
  );
}
