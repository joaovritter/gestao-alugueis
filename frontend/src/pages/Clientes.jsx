import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { SkeletonTabela } from '../components/Skeleton.jsx';
import { useFeedback } from '../components/Feedback.jsx';

const vazio = { nome: '', telefone: '', email: '', rua: '', numero: '', cidade: '', estado: '', documento: '', observacoes: '' };

export default function Clientes() {
  const [lista, setLista] = useState(null);
  const [busca, setBusca] = useState('');
  const [form, setForm] = useState(null);
  const feedback = useFeedback();

  const carregar = () => api.get(`/clientes${busca ? '?busca=' + encodeURIComponent(busca) : ''}`).then(setLista);
  useEffect(() => { carregar(); }, [busca]);

  const salvar = async () => {
    try {
      await api.post('/clientes', form);
      setForm(null);
      feedback.sucesso('Cliente cadastrado.');
      carregar();
    } catch (e) { feedback.erro(e.message); }
  };

  return (
    <PaginaAnimada
      titulo="Clientes"
      subtitulo="Locatários cadastrados"
      acao={<button onClick={() => setForm(form ? null : { ...vazio })}>{form ? 'Fechar' : 'Cadastrar cliente'}</button>}
    >
      {form && (
        <div className="painel">
          <div className="campos">
            <div><label>Nome completo *</label><input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></div>
            <div><label>Telefone / WhatsApp</label><input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} /></div>
            <div><label>Email</label><input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div><label>Rua</label><input value={form.rua} onChange={(e) => setForm({ ...form, rua: e.target.value })} /></div>
            <div><label>Número</label><input value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} /></div>
            <div><label>Cidade</label><input value={form.cidade} onChange={(e) => setForm({ ...form, cidade: e.target.value })} /></div>
            <div><label>Estado</label><input value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value })} /></div>
            <div><label>CPF / Documento</label><input value={form.documento} onChange={(e) => setForm({ ...form, documento: e.target.value })} /></div>
          </div>
          <div style={{ marginTop: 14 }}>
            <label>Observações</label>
            <textarea value={form.observacoes} onChange={(e) => setForm({ ...form, observacoes: e.target.value })} />
          </div>
          <div className="acoes-form"><button onClick={salvar}>Salvar cliente</button></div>
        </div>
      )}

      <div className="filtros">
        <div style={{ minWidth: 260 }}>
          <label>Buscar por nome ou telefone</label>
          <input value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Digite para filtrar" />
        </div>
      </div>

      {lista === null ? <SkeletonTabela linhas={6} colunas={4} /> : lista.length === 0 ? (
        <div className="vazio">Nenhum cliente cadastrado ainda.</div>
      ) : (
        <table>
          <thead><tr><th>Nome</th><th>Telefone</th><th>Cidade</th><th className="num">Aluguéis</th></tr></thead>
          <tbody>
            {lista.map((c) => (
              <tr key={c.id}>
                <td><Link to={`/clientes/${c.id}`}>{c.nome}</Link></td>
                <td>{c.telefone || '—'}</td>
                <td>{[c.cidade, c.estado].filter(Boolean).join(' / ') || '—'}</td>
                <td className="num">{c.total_alugueis}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </PaginaAnimada>
  );
}
