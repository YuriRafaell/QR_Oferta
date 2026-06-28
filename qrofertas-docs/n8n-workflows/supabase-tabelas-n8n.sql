-- ══════════════════════════════════════════════════════════════
-- TABELAS PARA OS WORKFLOWS N8N
-- ══════════════════════════════════════════════════════════════

-- Campanhas de email enviadas
create table if not exists email_campaigns (
  id            uuid primary key default gen_random_uuid(),
  customer_id   uuid references auth.users(id),
  email_destino text,
  subject       text,
  body          text,
  status        text default 'sent',
  sent_at       timestamptz default now(),
  open_count    int default 0,
  converted     boolean default false,
  converted_at  timestamptz
);

-- Campanhas de WhatsApp enviadas
create table if not exists whatsapp_campaigns (
  id          uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id),
  telefone    text,
  mensagem    text,
  status      text default 'sent',
  sent_at     timestamptz default now(),
  responded   boolean default false,
  responded_at timestamptz
);

-- Insights gerados pelo agente de ML
create table if not exists ml_insights (
  id                    uuid primary key default gen_random_uuid(),
  semana_referencia     text,
  score_desempenho      int default 0,
  resumo_executivo      text,
  insights_json         jsonb,
  relatorio_json        jsonb,
  proxima_campanha_json jsonb,
  gerado_em             timestamptz default now()
);

-- RLS
alter table email_campaigns     enable row level security;
alter table whatsapp_campaigns  enable row level security;
alter table ml_insights         enable row level security;

-- Leitura pública (dashboard e agentes leem)
create policy "leitura publica" on email_campaigns    for select using (true);
create policy "leitura publica" on whatsapp_campaigns for select using (true);
create policy "leitura publica" on ml_insights        for select using (true);

-- Inserção pelo service role (n8n usa service role key)
create policy "insercao service" on email_campaigns    for insert with check (true);
create policy "insercao service" on whatsapp_campaigns for insert with check (true);
create policy "insercao service" on ml_insights        for insert with check (true);

-- Update (marcar email como aberto, cupom convertido, etc.)
create policy "update service" on email_campaigns    for update using (true);
create policy "update service" on whatsapp_campaigns for update using (true);
