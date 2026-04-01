# 🚀 Fluxio - Gestão Empresarial Inteligente

Fluxio é um SaaS (Software as a Service) completo, escalável e de alta performance para gestão empresarial multi-segmento. A plataforma integra CRM, Financeiro, Agenda, Equipe, Projetos e BI em uma interface única e dinâmica.

## 🛠️ Tech Stack
- **Frontend**: React 18 + TypeScript + Vite
- **Estilização**: Tailwind CSS v4 (Design System Dinâmico)
- **Animações**: Framer Motion
- **Estado**: Zustand (com persistência local)
- **Backend/SGBD**: Supabase (PostgreSQL + Realtime + Auth)
- **Gráficos**: Recharts
- **Iconografia**: Lucide React
- **Toast**: Sonner

## 📁 Estrutura de Pastas
```text
/src
  /assets         # Imagens e vetores
  /components     # Componentes reutilizáveis (UI, Layout, Auth)
  /hooks          # Hooks customizados (useAuth, useProfile)
  /lib            # Utilitários, temas e cliente Supabase
  /pages          # Páginas e módulos da aplicação
  /store          # Gerenciamento de estado global (Zustand)
  /types          # Definições de tipos TypeScript e Schema DB
/supabase
  - schema.sql    # Estrutura completa do banco de dados
```

## 🔑 Variáveis de Ambiente (.env)
Crie um arquivo `.env` na raiz do projeto com:
```env
VITE_SUPABASE_URL=seu_url_supabase
VITE_SUPABASE_ANON_KEY=sua_chave_anon_supabase
```

## 🏃 Como Rodar Localmente
1. Clone o repositório.
2. Instale as dependências: `npm install`
3. Configure o `.env` com suas credenciais do Supabase.
4. Execute o servidor de desenvolvimento: `npm run dev`
5. Acesse `http://localhost:5173`

## 🗄️ SQL no Supabase
Para configurar o banco de dados, copie o conteúdo de `supabase/schema.sql` e execute no SQL Editor do seu projeto Supabase. Isso criará:
- 14 tabelas com RLS (Row Level Security)
- Triggers para criação automática de perfil
- Buckets de storage (avatars, logos)
- Políticas de isolamento multi-tenancy

## 📦 Módulos Principais
- **Onboarding Wizard**: Configuração inicial guiada com escolha de segmento e tema live.
- **Dashboard**: Visão 360° com KPIs, gráficos de receita e agenda.
- **Financial**: Gestão de fluxo de caixa, transações e métricas.
- **Inventory**: Controle de estoque com alertas críticos e SKUs.
- **CRM (Kanban)**: Funil de vendas inteligente com estágios e leads.
- **Calendar**: Agenda multi-view (dia/semana/mês) para serviços.
- **Clients**: CRM leve com histórico e score de fidelidade.
- **Team**: Gestão de membros, cargos e quadro de tarefas.
- **Analytics/BI**: Funis de conversão, heatmap e retenção.
- **Wiki**: Base de conhecimento interna para a equipe.
- **Settings**: Painel central de 10 abas para configurações globais.

## 🛣️ Rotas da Aplicação
- `/auth/login` - Login
- `/auth/register` - Cadastro
- `/onboarding` - Wizard inicial
- `/dashboard` - Interface principal
- `/financial` - Gestão financeira
- `/inventory` - Estoque
- `/crm` - Funil de vendas
- `/calendar` - Agenda
- `/clients` - Meus clientes
- `/team` - Minha equipe
- `/analytics` - Business Intelligence
- `/wiki` - Base de conhecimento
- `/settings` - Configurações

## 🔐 Configuração Google OAuth
1. No [Google Cloud Console](https://console.cloud.google.com/), crie um projeto e as credenciais OAuth 2.0.
2. No [Supabase Dashboard](https://supabase.com/dashboard), vá em **Auth > Providers > Google**.
3. Insira o Client ID e Client Secret.
4. Adicione a Redirect URI fornecida pelo Supabase no console do Google.

## 🚀 Deploy (Vercel)
1. Conecte seu repositório no [Vercel](https://vercel.com/).
2. Adicione as variáveis de ambiente (`VITE_...`).
3. O build command deve ser `npm run build` e o diretório de saída `dist`.

## 🐛 Próximos Passos & Bugs Conhecidos
- **Realtime**: Implementar sync realtime em listas de transações.
- **Relatórios PDF**: Implementar exportação de notas e relatórios financeiros.
- **Bug**: Animação de entrada do sidebar pode ter leve atraso em telas ultra-wide.

## 📜 Changelog
- **Fase 1 & 2**: Estrutura base, Auth, Router e Design System Dinâmico.
- **Fase 3**: Implementação de todos os módulos funcionais e integração Supabase.
- **Aprimoramento**: Estabilização de tipos TS e correção de build.

---
*Fluxio — Criado com ❤️ para escalar negócios.*

## 🗃️ Schema Completo do Banco de Dados

```sql
-- ============================================
-- FLUXIO - Schema Completo do Banco de Dados
-- Supabase PostgreSQL
-- ============================================

-- Extensões
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- TABELAS
-- ============================================

-- Perfis (extende auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  avatar_url TEXT,
  company_name TEXT,
  cnpj TEXT,
  phone TEXT,
  address TEXT,
  logo_url TEXT,
  segments TEXT[] DEFAULT ARRAY['empresarial'],
  accent_color TEXT DEFAULT '#6C63FF',
  theme TEXT DEFAULT 'dark',
  plan TEXT DEFAULT 'free',
  onboarding_completed BOOLEAN DEFAULT FALSE,
  trial_ends_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Equipe
CREATE TABLE IF NOT EXISTS public.team_members (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  role TEXT NOT NULL DEFAULT 'operacional',
  status TEXT DEFAULT 'pending',
  invited_email TEXT,
  permissions JSONB DEFAULT '{}',
  last_seen TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clientes
CREATE TABLE IF NOT EXISTS public.contacts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  document TEXT,
  type TEXT DEFAULT 'cliente',
  notes TEXT,
  tags TEXT[] DEFAULT '{}',
  total_spent DECIMAL(12,2) DEFAULT 0,
  visit_count INTEGER DEFAULT 0,
  last_visit TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agendamentos
CREATE TABLE IF NOT EXISTS public.appointments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  contact_id UUID REFERENCES public.contacts(id),
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  status TEXT DEFAULT 'scheduled',
  color TEXT,
  service TEXT,
  price DECIMAL(12,2),
  notes TEXT,
  reminder_sent BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Leads CRM
CREATE TABLE IF NOT EXISTS public.leads (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  value DECIMAL(12,2),
  stage TEXT DEFAULT 'prospecting',
  source TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  lost_reason TEXT,
  won_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Propostas
CREATE TABLE IF NOT EXISTS public.proposals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  lead_id UUID REFERENCES public.leads(id),
  contact_id UUID REFERENCES public.contacts(id),
  title TEXT NOT NULL,
  items JSONB DEFAULT '[]',
  subtotal DECIMAL(12,2) DEFAULT 0,
  discount DECIMAL(12,2) DEFAULT 0,
  total DECIMAL(12,2) DEFAULT 0,
  status TEXT DEFAULT 'draft',
  valid_until TIMESTAMPTZ,
  viewed_at TIMESTAMPTZ,
  signed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Financeiro
CREATE TABLE IF NOT EXISTS public.transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('receita', 'despesa')),
  category TEXT,
  description TEXT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  date DATE NOT NULL,
  due_date DATE,
  status TEXT DEFAULT 'pendente',
  payment_method TEXT,
  recurrence TEXT,
  installments INTEGER,
  receipt_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Estoque
CREATE TABLE IF NOT EXISTS public.products (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  sku TEXT,
  barcode TEXT,
  category TEXT,
  price DECIMAL(12,2) NOT NULL,
  cost DECIMAL(12,2),
  stock_qty INTEGER DEFAULT 0,
  min_stock INTEGER DEFAULT 5,
  unit TEXT DEFAULT 'un',
  image_url TEXT,
  supplier TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Movimentações de estoque
CREATE TABLE IF NOT EXISTS public.stock_movements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  product_id UUID NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('entrada', 'saida', 'ajuste')),
  quantity INTEGER NOT NULL,
  reason TEXT,
  user_id UUID REFERENCES auth.users(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tarefas
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  assigned_to UUID REFERENCES auth.users(id),
  due_date TIMESTAMPTZ,
  priority TEXT DEFAULT 'medium',
  status TEXT DEFAULT 'todo',
  checklist JSONB DEFAULT '[]',
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Notificações
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  read BOOLEAN DEFAULT FALSE,
  action_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Metas OKRs
CREATE TABLE IF NOT EXISTS public.goals (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  target_value DECIMAL(12,2) NOT NULL,
  current_value DECIMAL(12,2) DEFAULT 0,
  unit TEXT,
  deadline TIMESTAMPTZ,
  status TEXT DEFAULT 'active',
  key_results JSONB DEFAULT '[]',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Wiki
CREATE TABLE IF NOT EXISTS public.wiki_pages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT,
  category TEXT,
  author_id UUID REFERENCES auth.users(id),
  published BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Auditoria
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  profile_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  table_name TEXT,
  record_id UUID,
  old_data JSONB,
  new_data JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_team_members_profile ON public.team_members(profile_id);
CREATE INDEX IF NOT EXISTS idx_contacts_profile ON public.contacts(profile_id);
CREATE INDEX IF NOT EXISTS idx_appointments_profile ON public.appointments(profile_id);
CREATE INDEX IF NOT EXISTS idx_appointments_start ON public.appointments(start_time);
CREATE INDEX IF NOT EXISTS idx_leads_profile ON public.leads(profile_id);
CREATE INDEX IF NOT EXISTS idx_leads_stage ON public.leads(stage);
CREATE INDEX IF NOT EXISTS idx_proposals_profile ON public.proposals(profile_id);
CREATE INDEX IF NOT EXISTS idx_transactions_profile ON public.transactions(profile_id);
CREATE INDEX IF NOT EXISTS idx_transactions_date ON public.transactions(date);
CREATE INDEX IF NOT EXISTS idx_products_profile ON public.products(profile_id);
CREATE INDEX IF NOT EXISTS idx_products_sku ON public.products(sku);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product ON public.stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_tasks_profile ON public.tasks(profile_id);
CREATE INDEX IF NOT EXISTS idx_notifications_profile ON public.notifications(profile_id);
CREATE INDEX IF NOT EXISTS idx_goals_profile ON public.goals(profile_id);
CREATE INDEX IF NOT EXISTS idx_wiki_pages_profile ON public.wiki_pages(profile_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_profile ON public.audit_logs(profile_id);

-- ============================================
-- RLS (Row Level Security)
-- ============================================
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proposals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.goals ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wiki_pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Profiles: users can read/update their own profile
CREATE POLICY "Users can view own profile" ON public.profiles
  FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON public.profiles
  FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Users can insert own profile" ON public.profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Generic RLS for all tenant tables (profile_id based)
DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOR tbl IN SELECT unnest(ARRAY[
    'team_members', 'contacts', 'appointments', 'leads', 'proposals',
    'transactions', 'products', 'stock_movements', 'tasks',
    'notifications', 'goals', 'wiki_pages', 'audit_logs'
  ]) LOOP
    EXECUTE format('
      CREATE POLICY "Users can view own %I" ON public.%I
        FOR SELECT USING (profile_id = auth.uid());
      CREATE POLICY "Users can insert own %I" ON public.%I
        FOR INSERT WITH CHECK (profile_id = auth.uid());
      CREATE POLICY "Users can update own %I" ON public.%I
        FOR UPDATE USING (profile_id = auth.uid());
      CREATE POLICY "Users can delete own %I" ON public.%I
        FOR DELETE USING (profile_id = auth.uid());
    ', tbl, tbl, tbl, tbl, tbl, tbl, tbl, tbl);
  END LOOP;
END $$;

-- ============================================
-- TRIGGER: Auto-create profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    COALESCE(NEW.raw_user_meta_data->>'avatar_url', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ============================================
-- STORAGE BUCKETS
-- ============================================
-- Run these in Supabase dashboard ou via API:
-- INSERT INTO storage.buckets (id, name, public) VALUES ('avatars', 'avatars', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('logos', 'logos', true);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('receipts', 'receipts', false);
-- INSERT INTO storage.buckets (id, name, public) VALUES ('attachments', 'attachments', false);
```

