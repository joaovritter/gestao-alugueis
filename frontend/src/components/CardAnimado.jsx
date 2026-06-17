import { motion } from 'framer-motion';
import { useVariantesCard } from '../animacoes.js';

// Envelopa um card (ou KPI) com a entrada em stagger (delay = indice * 0.08),
// escala 0.9→1 e hover que sobe 6px. Repassa onClick/className/style ao motion.div.
export default function CardAnimado({ indice = 0, children, ...resto }) {
  const variantes = useVariantesCard(indice);
  return (
    <motion.div {...variantes} {...resto}>
      {children}
    </motion.div>
  );
}
