// Cliente HTTP mínimo. Em produção o nginx faz proxy de /api para o backend.
const BASE = '/api';

async function req(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  if (!res.ok) {
    const erro = await res.json().catch(() => ({}));
    throw new Error(erro.erro || `Erro ${res.status}`);
  }
  return res.json();
}

export const api = {
  get: (path) => req(path),
  post: (path, body) => req(path, { method: 'POST', body }),
  put: (path, body) => req(path, { method: 'PUT', body }),
  del: (path) => req(path, { method: 'DELETE' }),
};

export const fmtMoeda = (v) =>
  Number(v ?? 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const fmtData = (d) =>
  d ? new Date(d + (d.length === 10 ? 'T12:00:00' : '')).toLocaleDateString('pt-BR') : '—';

export const CATEGORIAS = {
  condominio: 'Condomínio', luz: 'Luz / Energia', internet: 'Internet',
  gas: 'Gás', iptu: 'IPTU', limpeza: 'Limpeza',
  reposicao: 'Reposição de equipamentos', outros: 'Outros',
};

export const LOCALIDADES = { praia: 'Praia', restante: 'Restante' };
