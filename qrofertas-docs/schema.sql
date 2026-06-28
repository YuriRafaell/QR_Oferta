-- ============================================================
-- QR Ofertas — Schema Supabase (Postgres)
-- Cole no Supabase Studio → SQL Editor → Run
-- ============================================================

-- ── esteiras ────────────────────────────────────────────────
-- Agrupamentos de produtos complementares (ex: "Hambúrguer Completo")
CREATE TABLE esteiras (
  id        TEXT PRIMARY KEY,
  name      TEXT NOT NULL,
  slug      TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── products ────────────────────────────────────────────────
CREATE TABLE products (
  id         TEXT PRIMARY KEY,
  name       TEXT NOT NULL,
  category   TEXT NOT NULL,
  esteira_id TEXT REFERENCES esteiras(id),
  price      NUMERIC(10,2) NOT NULL,
  image      TEXT DEFAULT '🛒',
  active     BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ── stock ───────────────────────────────────────────────────
CREATE TABLE stock (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id      TEXT REFERENCES products(id) ON DELETE CASCADE,
  corredor        INTEGER NOT NULL,
  quantity        INTEGER NOT NULL DEFAULT 0,
  expiration_date DATE,
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── coupons ─────────────────────────────────────────────────
CREATE TABLE coupons (
  code             TEXT PRIMARY KEY,
  product_id       TEXT REFERENCES products(id),
  discount_percent INTEGER NOT NULL CHECK (discount_percent BETWEEN 1 AND 100),
  expires_at       TIMESTAMPTZ NOT NULL,
  used             BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- ── events ──────────────────────────────────────────────────
-- TABELA CENTRAL — fonte de dados para n8n e pipeline de ML
--
-- event_type | quando ocorre
-- -----------+-------------------------------------------------------
-- scan              | QR code escaneado — início da sessão
-- recommendation_shown | produto exibido na tela de recomendações
-- click             | usuário tocou em um produto
-- coupon_generated  | cupom gerado e exibido ao usuário
-- coupon_used       | usuário confirmou que pegou o produto
--
-- Campos úteis para o n8n:
--   session_id    → agrupa todos os eventos de uma visita
--   coupon_code   → presente em coupon_generated e coupon_used
--   produto_buscado → o que o cliente digitou/veio via QR
--
-- Campos úteis para o pipeline de ML:
--   event_type + product_id + corredor → mapeamento de comportamento
--   created_at                         → ordenação temporal
--   metadata                           → dados extras em JSON livre
CREATE TABLE events (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  session_id      TEXT NOT NULL,
  event_type      TEXT NOT NULL CHECK (event_type IN (
                    'scan',               -- QR escaneado
                    'recommendation_shown', -- produto exibido
                    'click',              -- produto tocado
                    'coupon_generated',   -- cupom gerado
                    'coupon_used',        -- cliente confirmou que pegou (auto-declarado)
                    'purchase_confirmed'  -- venda confirmada pelo totem/caixa (dado de ML)
                  )),
  product_id      TEXT REFERENCES products(id),
  corredor        INTEGER,
  coupon_code     TEXT,  -- referência leve, sem FK (cupom pode não estar salvo ainda)
  produto_buscado TEXT,
  metadata        JSONB,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- ── índices ─────────────────────────────────────────────────
CREATE INDEX idx_events_session_id  ON events(session_id);
CREATE INDEX idx_events_event_type  ON events(event_type);
CREATE INDEX idx_events_created_at  ON events(created_at DESC);
CREATE INDEX idx_events_product_id  ON events(product_id);
CREATE INDEX idx_stock_product_id   ON stock(product_id);
CREATE INDEX idx_stock_corredor     ON stock(corredor);

-- ── Realtime (para o n8n escutar inserções em tempo real) ───
-- Habilite o Realtime no painel:
--   Supabase Studio → Database → Replication → events ✓
ALTER TABLE events REPLICA IDENTITY FULL;

-- ============================================================
-- SEED — mesmos dados do mock do frontend
-- ============================================================
INSERT INTO esteiras (id, name, slug) VALUES
  ('e1', 'Hambúrguer Completo', 'hamburguer'),
  ('e2', 'Café da Manhã',       'cafe_da_manha');

INSERT INTO products (id, name, category, esteira_id, price, image) VALUES
  ('p01', 'Pão de Hambúrguer (8 un.)',     'Panificados', 'e1', 5.99,  '🍞'),
  ('p02', 'Hambúrguer Bovino 400g',        'Carnes',      'e1', 18.99, '🍔'),
  ('p03', 'Queijo Mussarela Fatiado 150g', 'Laticínios',  'e1', 12.50, '🧀'),
  ('p04', 'Maionese 500g',                 'Condimentos', 'e1', 9.99,  '🥣'),
  ('p05', 'Ketchup 397g',                  'Condimentos', 'e1', 8.49,  '🥫'),
  ('p06', 'Mostarda 400g',                 'Condimentos', 'e1', 5.99,  '🫙'),
  ('p07', 'Alface Crespa',                 'Hortifruti',  'e1', 3.99,  '🥬'),
  ('p08', 'Tomate Italiano (500g)',         'Hortifruti',  'e1', 6.99,  '🍅'),
  ('p09', 'Bacon Defumado 200g',            'Carnes',      'e1', 14.99, '🥓'),
  ('p10', 'Pão de Forma Integral',         'Panificados', 'e2', 7.49,  '🍞'),
  ('p11', 'Manteiga com Sal 200g',         'Laticínios',  'e2', 8.99,  '🧈'),
  ('p12', 'Café Torrado e Moído 500g',     'Bebidas',     'e2', 15.99, '☕'),
  ('p13', 'Leite Integral 1L',             'Laticínios',  'e2', 5.49,  '🥛'),
  ('p14', 'Açúcar Refinado 1kg',           'Mercearia',   'e2', 4.99,  '🍬'),
  ('p15', 'Achocolatado em Pó 400g',       'Mercearia',   'e2', 11.99, '🍫'),
  ('p16', 'Suco de Laranja 1L',            'Bebidas',     'e2', 9.99,  '🍊'),
  ('p17', 'Iogurte Natural 170g',          'Laticínios',  'e2', 3.99,  '🥛'),
  ('p18', 'Biscoito Cream Cracker 200g',   'Mercearia',   'e2', 4.99,  '🍪');

INSERT INTO stock (product_id, corredor, quantity, expiration_date) VALUES
  ('p01', 1, 45, '2026-08-25'),
  ('p02', 2, 8,  '2026-06-28'),  -- ⚠️ perto da validade
  ('p03', 3, 12, '2026-06-29'),  -- ⚠️ perto da validade
  ('p04', 4, 30, '2026-12-23'),
  ('p05', 4, 25, '2027-06-26'),
  ('p06', 4, 20, '2026-12-23'),
  ('p07', 5, 6,  '2026-06-27'),  -- ⚠️ vence amanhã
  ('p08', 5, 15, '2026-07-01'),
  ('p09', 2, 18, '2026-07-06'),
  ('p10', 1, 35, '2026-07-26'),
  ('p11', 3, 22, '2026-08-10'),
  ('p12', 4, 40, '2027-06-26'),
  ('p13', 2, 50, '2026-07-03'),
  ('p14', 4, 60, '2028-06-26'),
  ('p15', 4, 5,  '2026-06-30'),  -- ⚠️ perto da validade
  ('p16', 2, 28, '2026-09-24'),
  ('p17', 2, 14, '2026-07-02'),
  ('p18', 1, 33, '2026-10-24');
