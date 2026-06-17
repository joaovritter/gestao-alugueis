import { motion } from 'framer-motion';
import { useVariantesPagina } from '../animacoes.js';

// Raiz de toda página: anima entrada/saída (necessário para o AnimatePresence do
// App disparar o exit ao trocar de rota) e padroniza o cabeçalho
// (título + subtítulo + ação opcional) reaproveitando a classe .topo do projeto.
export default function PaginaAnimada({ titulo, subtitulo, acao, children }) {
  const variantes = useVariantesPagina();
  return (
    <motion.div {...variantes}>
      {(titulo || acao) && (
        <div className="topo">
          <div>
            {titulo && <h1>{titulo}</h1>}
            {subtitulo && <p className="subtitulo">{subtitulo}</p>}
          </div>
          {acao}
        </div>
      )}
      {children}
    </motion.div>
  );
}
