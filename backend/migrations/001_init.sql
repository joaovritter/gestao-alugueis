-- 001_init.sql — Schema inicial do Sistema de Gestão de Imóveis para Aluguel
-- Localidades fixas: 'praia' e 'restante' (módulos separados, consolidados na Visão Geral)

BEGIN;

CREATE TABLE IF NOT EXISTS apartamentos (
  id            SERIAL PRIMARY KEY,
  nome          TEXT NOT NULL,                          -- ex.: "Apto 101 — Praia"
  localidade    TEXT NOT NULL CHECK (localidade IN ('praia', 'restante')),
  rua           TEXT,
  numero        TEXT,
  complemento   TEXT,
  cidade        TEXT,
  capacidade    INTEGER,                                -- nº máximo de pessoas
  observacoes   TEXT,
  ativo         BOOLEAN NOT NULL DEFAULT TRUE,          -- histórico preservado: nunca deletar
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clientes (
  id            SERIAL PRIMARY KEY,
  nome          TEXT NOT NULL,
  telefone      TEXT,
  email         TEXT,
  rua           TEXT,
  numero        TEXT,
  cidade        TEXT,
  estado        TEXT,
  documento     TEXT,                                   -- CPF/Documento (opcional)
  observacoes   TEXT,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS alugueis (
  id                  SERIAL PRIMARY KEY,
  apartamento_id      INTEGER NOT NULL REFERENCES apartamentos(id),
  cliente_id          INTEGER NOT NULL REFERENCES clientes(id),
  data_entrada        DATE NOT NULL,
  data_saida          DATE NOT NULL,
  tipo                TEXT NOT NULL DEFAULT 'temporada' CHECK (tipo IN ('temporada', 'fixo')),
  valor_total         NUMERIC(12,2) NOT NULL,           -- valor bruto
  desconto_valor      NUMERIC(12,2),                    -- desconto em R$ (opcional)
  desconto_percentual NUMERIC(5,2),                     -- desconto em % (opcional)
  inclui_limpeza      BOOLEAN NOT NULL DEFAULT FALSE,
  limpeza_separada    BOOLEAN NOT NULL DEFAULT FALSE,   -- TRUE = cobrada à parte; FALSE = embutida
  valor_limpeza       NUMERIC(12,2),
  status              TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('confirmado', 'pendente', 'cancelado')),
  observacoes         TEXT,
  criado_em           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (data_saida >= data_entrada)
);

-- Um aluguel pode ter múltiplos pagamentos (entrada + saldo)
CREATE TABLE IF NOT EXISTS pagamentos (
  id               SERIAL PRIMARY KEY,
  aluguel_id       INTEGER NOT NULL REFERENCES alugueis(id),
  data_pagamento   DATE NOT NULL,
  valor            NUMERIC(12,2) NOT NULL,
  pagador_nome     TEXT,
  pagador_telefone TEXT,
  forma_pagamento  TEXT,                                -- pix, dinheiro, transferência, boleto...
  observacoes      TEXT,
  criado_em        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS despesas (
  id              SERIAL PRIMARY KEY,
  apartamento_id  INTEGER NOT NULL REFERENCES apartamentos(id),
  categoria       TEXT NOT NULL CHECK (categoria IN (
                    'condominio', 'luz', 'internet', 'gas', 'iptu',
                    'limpeza', 'reposicao', 'outros')),
  competencia     DATE NOT NULL,                        -- mês/ano de referência (usar dia 01)
  vencimento      DATE,
  valor           NUMERIC(12,2) NOT NULL,
  pago            BOOLEAN NOT NULL DEFAULT FALSE,
  data_pagamento  DATE,
  comprovante_url TEXT,                                 -- caminho do anexo (opcional)
  observacoes     TEXT,
  criado_em       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_alugueis_apto    ON alugueis(apartamento_id);
CREATE INDEX IF NOT EXISTS idx_alugueis_cliente ON alugueis(cliente_id);
CREATE INDEX IF NOT EXISTS idx_alugueis_periodo ON alugueis(data_entrada, data_saida);
CREATE INDEX IF NOT EXISTS idx_pagamentos_alug  ON pagamentos(aluguel_id);
CREATE INDEX IF NOT EXISTS idx_despesas_apto    ON despesas(apartamento_id);
CREATE INDEX IF NOT EXISTS idx_despesas_comp    ON despesas(competencia);

COMMIT;
