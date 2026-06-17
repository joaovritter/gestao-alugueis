import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, LOCALIDADES } from '../api/client.js';
import PaginaAnimada from '../components/PaginaAnimada.jsx';
import CardAnimado from '../components/CardAnimado.jsx';
import { SkeletonGridCards } from '../components/Skeleton.jsx';

const statusDoApto = (a) =>
  a.ocupado ? ['ocupado', 'Ocupado']
  : a.despesa_pendente ? ['pendencia', 'Despesa pendente']
  : ['livre', 'Livre'];

export default function Home() {
  const [aptos, setAptos] = useState(null);
  const [erro, setErro] = useState('');

  useEffect(() => {
    api.get('/apartamentos').then(setAptos).catch((e) => setErro(e.message));
  }, []);

  return (
    <PaginaAnimada
      titulo="Apartamentos"
      subtitulo="Imóveis cadastrados por localidade"
      acao={<Link className="btn" to="/apartamentos/novo">Cadastrar apartamento</Link>}
    >
      {erro ? (
        <div className="aviso">Não foi possível carregar os apartamentos: {erro}</div>
      ) : aptos === null ? (
        <SkeletonGridCards quantidade={6} />
      ) : (
        ['praia', 'restante'].map((loc) => {
          const grupo = aptos.filter((a) => a.localidade === loc);
          return (
            <section key={loc} className={`grupo-localidade ${loc}`}>
              <h2>{LOCALIDADES[loc]}</h2>
              {grupo.length === 0 ? (
                <div className="vazio">Nenhum apartamento na localidade {LOCALIDADES[loc]} ainda. Cadastre o primeiro.</div>
              ) : (
                <div className="grid-cards">
                  {grupo.map((a, i) => {
                    const [classe, rotulo] = statusDoApto(a);
                    return (
                      <CardAnimado key={a.id} indice={i}>
                        <Link className="card" to={`/apartamentos/${a.id}`}>
                          <h3>{a.nome}</h3>
                          <span className={`badge ${classe}`}>{rotulo}</span>
                          <p className="meta">
                            {[a.rua, a.numero, a.cidade].filter(Boolean).join(', ') || 'Sem endereço'}
                            {a.capacidade ? ` · até ${a.capacidade} pessoas` : ''}
                          </p>
                        </Link>
                      </CardAnimado>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })
      )}
    </PaginaAnimada>
  );
}
