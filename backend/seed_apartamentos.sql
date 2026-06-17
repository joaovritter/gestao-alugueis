-- =============================================================
-- SEED — Apartamentos reais (Alzira Ritter / Aluguéis de Verão)
-- Gerado em: 2026-06-14
-- Seguro para re-executar: usa INSERT ... ON CONFLICT DO NOTHING
-- Schema alvo: tabela `apartamentos` da migration 001_init.sql
-- =============================================================

BEGIN;

-- -------------------------------------------------------------
-- Garante que a coluna `ref` existe (identificador externo)
-- Se não existir no schema original, adiciona sem quebrar nada
-- -------------------------------------------------------------
ALTER TABLE apartamentos
  ADD COLUMN IF NOT EXISTS ref TEXT;

-- -------------------------------------------------------------
-- 1. Ed. Florença — REF.402
--    Localidade: Praia (Capão da Canoa)
--    Rua Tepé, próximo à Avenida Beira-Mar
-- -------------------------------------------------------------
INSERT INTO apartamentos (
  nome,
  localidade,
  rua,
  numero,
  complemento,
  cidade,
  capacidade,
  observacoes,
  ativo,
  ref
)
VALUES (
  'Ed. Florença',
  'praia',
  'Rua Tepé',
  's/n',
  'Apto 402, Ed. Florença — próximo à Praça Flávio Boianovski',
  'Capão da Canoa',
  6,
  E'REF.402 | @alziraritter\n'
  'Temporada verão — Capão da Canoa\n\n'
  '🏠 CARACTERÍSTICAS:\n'
  '• 2 dormitórios (1 suíte + 1 quarto)\n'
  '• Sala de TV e sala de jantar\n'
  '• Sacada de frente para a rua\n'
  '• Cozinha equipada (microondas, geladeira, cafeteira)\n'
  '• Lavanderia com máquina de lavar\n'
  '• 2 banheiros (social + suíte)\n'
  '• Churrasqueira\n'
  '• Internet (Wi-Fi)\n'
  '• Ar-condicionado\n'
  '• TV Smart\n'
  '• Vaga de garagem\n'
  '• Prédio com elevador\n\n'
  '📍 LOCALIZAÇÃO:\n'
  'Próximo à praia e ao centro. Rua Tepé, próximo à Praça Flávio Boianovski e à Avenida Beira-Mar.\n'
  'Fácil acesso a supermercados, restaurantes e lazer.\n\n'
  '📞 Contato: (55) 99975-0085',
  TRUE,
  'REF.402'
)
ON CONFLICT (ref) DO NOTHING;

-- -------------------------------------------------------------
-- 2. Ed. Andorinha — REF.22
--    Localidade: Praia (Capão da Canoa)
--    Rua Tepé, 2 quadras do mar / 1 quadra da Praça F. Boianovski
-- -------------------------------------------------------------
INSERT INTO apartamentos (
  nome,
  localidade,
  rua,
  numero,
  complemento,
  cidade,
  capacidade,
  observacoes,
  ativo,
  ref
)
VALUES (
  'Ed. Andorinha',
  'praia',
  'Rua Tepé',
  's/n',
  'Ed. Andorinha — 2 quadras do mar, 1 quadra da Praça Flávio Boianovski',
  'Capão da Canoa',
  7,
  E'REF.22 | @alziraritter\n'
  'Temporada verão — Capão da Canoa\n\n'
  '🏠 CARACTERÍSTICAS:\n'
  '• 2 dormitórios espaçosos e iluminados\n'
  '• Dependência com beliche (quarto extra) + banheiro próprio\n'
  '• Sala ampla (TV + jantar)\n'
  '• Sacada de frente para a rua\n'
  '• Cozinha equipada\n'
  '• Banheiro social com barras para idosos\n'
  '• Churrasqueira\n'
  '• Internet (Wi-Fi)\n'
  '• TV Smart\n'
  '• Ar-condicionado\n'
  '• Ventilador de teto\n'
  '• Lavanderia com máquina de lavar\n'
  '• Vaga de garagem\n'
  '• Prédio seguro e bem cuidado\n\n'
  '📍 LOCALIZAÇÃO:\n'
  '2 quadras do mar e 1 quadra da Praça Flávio Boianovski.\n'
  'Área tranquila, próximo a supermercados, restaurantes e comércio local.\n\n'
  '📞 Contato: (55) 99975-0085',
  TRUE,
  'REF.22'
)
ON CONFLICT (ref) DO NOTHING;

COMMIT;

-- Verificação rápida após insert
SELECT id, nome, localidade, cidade, capacidade, ref, ativo
FROM apartamentos
WHERE ref IN ('REF.402', 'REF.22')
ORDER BY ref;
