import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { useFeedback } from '../components/Feedback.jsx';

export default function AluguelForm() {
  const nav = useNavigate();
  const [params] = useSearchParams();
  const [aptos, setAptos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [novoCliente, setNovoCliente] = useState(false);
  const feedback = useFeedback();
  const [f, setF] = useState({
    apartamento_id: params.get('apartamento_id') || '',
    cliente_id: '', data_entrada: '', data_saida: '', tipo: 'temporada',
    valor_total: '', desconto_valor: '', desconto_percentual: '',
    inclui_limpeza: false, limpeza_separada: false, valor_limpeza: '',
    status: 'pendente', observacoes: '',
  });
  const [nc, setNc] = useState({ nome: '', telefone: '', cidade: '' });

  useEffect(() => {
    api.get('/apartamentos').then(setAptos);
    api.get('/clientes').then(setClientes);
  }, []);

  const m = (k) => (e) => setF({ ...f, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  const salvar = async () => {
    try {
      let clienteId = f.cliente_id;
      if (novoCliente) {
        if (!nc.nome) throw new Error('Informe o nome do novo cliente');
        const c = await api.post('/clientes', nc);
        clienteId = c.id;
      }
      const body = {
        ...f,
        cliente_id: Number(clienteId),
        apartamento_id: Number(f.apartamento_id),
        valor_total: Number(f.valor_total),
        desconto_valor: f.desconto_valor ? Number(f.desconto_valor) : null,
        desconto_percentual: f.desconto_percentual ? Number(f.desconto_percentual) : null,
        valor_limpeza: f.valor_limpeza ? Number(f.valor_limpeza) : null,
      };
      const salvo = await api.post('/alugueis', body);
      if (salvo.aviso_conflito) {
        feedback.info('Aluguel salvo, mas há sobreposição de datas com outro aluguel confirmado nesse apartamento.');
      } else {
        feedback.sucesso('Aluguel registrado.');
      }
      nav('/alugueis');
    } catch (e) { feedback.erro(e.message); }
  };

  return (
    <PaginaAnimada titulo="Registrar aluguel">
      <div className="painel">
        <div className="campos">
          <div><label>Apartamento *</label>
            <select value={f.apartamento_id} onChange={m('apartamento_id')}>
              <option value="">Selecione…</option>
              {aptos.map((a) => <option key={a.id} value={a.id}>{a.nome} ({a.localidade})</option>)}
            </select>
          </div>
          <div><label>Tipo</label>
            <select value={f.tipo} onChange={m('tipo')}>
              <option value="temporada">Temporada (dias)</option>
              <option value="fixo">Fixo (contrato)</option>
            </select>
          </div>
          <div><label>Entrada *</label><input type="date" value={f.data_entrada} onChange={m('data_entrada')} /></div>
          <div><label>Saída *</label><input type="date" value={f.data_saida} onChange={m('data_saida')} /></div>
        </div>

        <h2 style={{ marginTop: 20 }}>Locatário</h2>
        <div style={{ marginBottom: 10 }}>
          <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
            <input type="checkbox" style={{ width: 'auto' }} checked={novoCliente} onChange={(e) => setNovoCliente(e.target.checked)} />
            Cadastrar novo cliente
          </label>
        </div>
        {novoCliente ? (
          <div className="campos">
            <div><label>Nome *</label><input value={nc.nome} onChange={(e) => setNc({ ...nc, nome: e.target.value })} /></div>
            <div><label>Telefone / WhatsApp</label><input value={nc.telefone} onChange={(e) => setNc({ ...nc, telefone: e.target.value })} /></div>
            <div><label>Cidade</label><input value={nc.cidade} onChange={(e) => setNc({ ...nc, cidade: e.target.value })} /></div>
          </div>
        ) : (
          <div className="campos">
            <div><label>Cliente *</label>
              <select value={f.cliente_id} onChange={m('cliente_id')}>
                <option value="">Selecione…</option>
                {clientes.map((c) => <option key={c.id} value={c.id}>{c.nome}{c.telefone ? ` — ${c.telefone}` : ''}</option>)}
              </select>
            </div>
          </div>
        )}

        <h2 style={{ marginTop: 20 }}>Valores</h2>
        <div className="campos">
          <div><label>Valor total (R$) *</label><input type="number" step="0.01" value={f.valor_total} onChange={m('valor_total')} /></div>
          <div><label>Desconto (R$)</label><input type="number" step="0.01" value={f.desconto_valor} onChange={m('desconto_valor')} /></div>
          <div><label>Desconto (%)</label><input type="number" step="0.01" value={f.desconto_percentual} onChange={m('desconto_percentual')} /></div>
          <div><label>Status</label>
            <select value={f.status} onChange={m('status')}>
              <option value="pendente">Pendente</option>
              <option value="confirmado">Confirmado</option>
              <option value="cancelado">Cancelado</option>
            </select>
          </div>
        </div>

        <h2 style={{ marginTop: 20 }}>Limpeza</h2>
        <div className="campos">
          <div>
            <label style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}>
              <input type="checkbox" style={{ width: 'auto' }} checked={f.inclui_limpeza} onChange={m('inclui_limpeza')} />
              Inclui limpeza?
            </label>
          </div>
          {f.inclui_limpeza && (
            <>
              <div><label>Cobrança</label>
                <select value={f.limpeza_separada ? 'separada' : 'embutida'} onChange={(e) => setF({ ...f, limpeza_separada: e.target.value === 'separada' })}>
                  <option value="embutida">Embutida no valor do aluguel</option>
                  <option value="separada">Cobrada separadamente</option>
                </select>
              </div>
              <div><label>Valor da limpeza (R$)</label><input type="number" step="0.01" value={f.valor_limpeza} onChange={m('valor_limpeza')} /></div>
            </>
          )}
        </div>

        <div style={{ marginTop: 14 }}>
          <label>Observações</label>
          <textarea value={f.observacoes} onChange={m('observacoes')} />
        </div>
        <div className="acoes-form">
          <button onClick={salvar}>Salvar aluguel</button>
          <button className="sec" onClick={() => nav(-1)}>Cancelar</button>
        </div>
      </div>
    </PaginaAnimada>
  );
}
