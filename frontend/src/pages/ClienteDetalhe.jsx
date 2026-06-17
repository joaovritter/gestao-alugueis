import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { api, fmtMoeda, fmtData, LOCALIDADES } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import { Skeleton, SkeletonTabela } from '../components/Skeleton.jsx';
import { useVariantesSecao } from '../animacoes.js';

export default function ClienteDetalhe() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const secao = useVariantesSecao(0);

  useEffect(() => { api.get(`/clientes/${id}`).then(setC); }, [id]);

  if (!c) {
    return (
      <PaginaAnimada titulo={<Skeleton largura={200} altura={26} />}>
        <SkeletonTabela linhas={4} colunas={5} />
      </PaginaAnimada>
    );
  }

  const subtitulo = `${[c.telefone, c.email, [c.cidade, c.estado].filter(Boolean).join('/')].filter(Boolean).join(' · ') || 'Sem contatos cadastrados'}${c.documento ? ` · Doc: ${c.documento}` : ''}`;

  return (
    <PaginaAnimada titulo={c.nome} subtitulo={subtitulo}>
      {c.observacoes && <div className="painel">{c.observacoes}</div>}

      <motion.div {...secao}>
        <h2>Histórico de aluguéis</h2>
        {c.historico.length === 0 ? <div className="vazio">Este cliente ainda não tem aluguéis registrados.</div> : (
          <table>
            <thead><tr><th>Apto</th><th>Localidade</th><th>Período</th><th className="num">Valor</th><th>Status</th></tr></thead>
            <tbody>
              {c.historico.map((al) => (
                <tr key={al.id}>
                  <td><Link to={`/apartamentos/${al.apartamento_id}`}>{al.apartamento_nome}</Link></td>
                  <td>{LOCALIDADES[al.localidade]}</td>
                  <td>{fmtData(al.data_entrada)} → {fmtData(al.data_saida)}</td>
                  <td className="num">{fmtMoeda(al.valor_total)}</td>
                  <td><span className={`badge ${al.status}`}>{al.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </motion.div>
    </PaginaAnimada>
  );
}
