// Valores de movimento do projeto (centralizados para manter a identidade do
// movimento consistente em todas as telas). Cada hook respeita
// prefers-reduced-motion: quando o usuário pede menos animação, mantemos só um
// fade curto, sem deslocamento.
import { useReducedMotion } from 'framer-motion';

const SUAVE = 'easeOut';

// Entrada/saída de página: fade + sobe 16px na entrada, sai subindo 16px.
export function useVariantesPagina() {
  const reduzir = useReducedMotion();
  if (reduzir) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      exit: { opacity: 0 },
      transition: { duration: 0.2, ease: SUAVE },
    };
  }
  return {
    initial: { opacity: 0, y: 16 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -16 },
    transition: { duration: 0.3, ease: SUAVE },
  };
}

// Cards de métrica/listagem: fade + escala 0.9→1, com stagger por índice e
// hover que sobe 6px.
export function useVariantesCard(indice = 0) {
  const reduzir = useReducedMotion();
  if (reduzir) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.2 },
    };
  }
  return {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    transition: { delay: indice * 0.08, duration: 0.35 },
    whileHover: { y: -6 },
  };
}

// Seções reveladas em sequência: fade + sobe 12px, com delay crescente
// (0.1, 0.2, 0.3…).
export function useVariantesSecao(indice = 0) {
  const reduzir = useReducedMotion();
  if (reduzir) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.2 },
    };
  }
  return {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { delay: 0.1 * (indice + 1), duration: 0.3, ease: SUAVE },
  };
}

// Entrada de tela cheia (hero/login): fade + sobe 24px, mais lenta (0.4s).
export function useVariantesTela() {
  const reduzir = useReducedMotion();
  if (reduzir) {
    return {
      initial: { opacity: 0 },
      animate: { opacity: 1 },
      transition: { duration: 0.25 },
    };
  }
  return {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.4, ease: SUAVE },
  };
}
