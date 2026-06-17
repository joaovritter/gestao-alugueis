import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { useFeedback } from '../components/Feedback.jsx';

const vazio = { nome: '', localidade: 'praia', rua: '', numero: '', complemento: '', cidade: '', capacidade: '', observacoes: '' };

export default function ApartamentoForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState(vazio);
  const feedback = useFeedback();

  useEffect(() => {
    if (id) api.get(`/apartamentos/${id}`).then((a) => setF({ ...vazio, ...a, capacidade: a.capacidade ?? '' }));
  }, [id]);

  const m = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const salvar = async () => {
    try {
      const body = { ...f, capacidade: f.capacidade ? Number(f.capacidade) : null };
      const salvo = id ? await api.put(`/apartamentos/${id}`, body) : await api.post('/apartamentos', body);
      feedback.sucesso(id ? 'Apartamento atualizado.' : 'Apartamento cadastrado.');
      nav(`/apartamentos/${salvo.id}`);
    } catch (e) { feedback.erro(e.message); }
  };

  return (
    <PaginaAnimada titulo={id ? 'Editar apartamento' : 'Cadastrar apartamento'}>
      <div className="painel">
        <div className="campos">
          <div><label>Nome / identificação *</label><input value={f.nome} onChange={m('nome')} placeholder="Ex.: Apto 101 — Praia" /></div>
          <div><label>Localidade *</label>
            <select value={f.localidade} onChange={m('localidade')}>
              <option value="praia">Praia</option>
              <option value="restante">Restante</option>
            </select>
          </div>
          <div><label>Rua</label><input value={f.rua || ''} onChange={m('rua')} /></div>
          <div><label>Número</label><input value={f.numero || ''} onChange={m('numero')} /></div>
          <div><label>Complemento</label><input value={f.complemento || ''} onChange={m('complemento')} /></div>
          <div><label>Cidade</label><input value={f.cidade || ''} onChange={m('cidade')} /></div>
          <div><label>Capacidade (pessoas)</label><input type="number" min="1" value={f.capacidade} onChange={m('capacidade')} /></div>
        </div>
        <div style={{ marginTop: 14 }}>
          <label>Observações gerais</label>
          <textarea value={f.observacoes || ''} onChange={m('observacoes')} placeholder="Características, itens inclusos, regras da casa" />
        </div>
        <div className="acoes-form">
          <button onClick={salvar}>Salvar apartamento</button>
          <button className="sec" onClick={() => nav(-1)}>Cancelar</button>
        </div>
      </div>
    </PaginaAnimada>
  );
}
