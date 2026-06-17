import { createContext, useContext, useState, useCallback, useMemo, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Feedback global em toast (Snackbar). Qualquer componente chama
// useFeedback().sucesso('...') / .erro('...') / .info('...') após uma ação.
// Auto-some em 4s, ancorado embaixo/centro.
const FeedbackContext = createContext(null);

const ICONE = { success: '✓', error: '!', info: 'i' };

export function FeedbackProvider({ children }) {
  const [estado, setEstado] = useState({ aberto: false, mensagem: '', tipo: 'success' });
  const timer = useRef();

  const fechar = useCallback(() => setEstado((e) => ({ ...e, aberto: false })), []);

  const mostrar = useCallback((mensagem, tipo) => {
    clearTimeout(timer.current);
    setEstado({ aberto: true, mensagem, tipo });
    timer.current = setTimeout(() => setEstado((e) => ({ ...e, aberto: false })), 4000);
  }, []);

  const valor = useMemo(
    () => ({
      sucesso: (msg) => mostrar(msg, 'success'),
      erro: (msg) => mostrar(msg, 'error'),
      info: (msg) => mostrar(msg, 'info'),
    }),
    [mostrar],
  );

  return (
    <FeedbackContext.Provider value={valor}>
      {children}
      <div className="toast-wrap">
        <AnimatePresence>
          {estado.aberto && (
            <motion.div
              key="toast"
              className={`toast ${estado.tipo}`}
              role="status"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
            >
              <span className="toast-icone" aria-hidden="true">{ICONE[estado.tipo]}</span>
              <span className="toast-msg">{estado.mensagem}</span>
              <button type="button" className="toast-fechar" onClick={fechar} aria-label="Fechar">×</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </FeedbackContext.Provider>
  );
}

export const useFeedback = () => useContext(FeedbackContext);
