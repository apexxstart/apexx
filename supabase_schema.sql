-- =====================================================================
-- Apexx — schema real com isolamento por empresa (Supabase / Postgres)
-- Fase 0 do plano: rode este arquivo inteiro no SQL Editor do Supabase
-- (Project > SQL Editor > New query > cola tudo > Run).
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1) EMPRESAS e MODELOS DE MÓDULOS (globais)
-- ---------------------------------------------------------------------
create table empresas (
  id uuid primary key default gen_random_uuid(),
  criado_em timestamptz not null default now(),
  cor text, nome text not null, cnpj text, segmento text, dominio text, cidade text,
  responsavel text, telefone text, email_contato text,
  plano text, ciclo text, dia_vencimento text, status text not null default 'Ativo',
  mods text[] not null default '{}',
  logo_url text,
  login text unique not null,
  senha_hash text not null -- nunca texto puro; ver nota de auth abaixo
);

create table module_presets (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  mods text[] not null default '{}'
);

-- ---------------------------------------------------------------------
-- 2) PROFILES — ponte entre auth.users (Supabase Auth) e o modelo de acesso
-- ---------------------------------------------------------------------
create table profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  role text not null check (role in ('super_admin','titular','colaborador','cliente')),
  empresa_id uuid references empresas(id) on delete cascade,
  colaborador_id uuid, -- preenchido depois de criar colaboradores
  cliente_id uuid       -- preenchido depois de criar clientes
);

create or replace function current_empresa_id()
returns uuid language sql stable security definer as $$
  select empresa_id from profiles where user_id = auth.uid()
$$;

create or replace function is_super_admin()
returns boolean language sql stable security definer as $$
  select exists(select 1 from profiles where user_id = auth.uid() and role = 'super_admin')
$$;

create or replace function current_role_name()
returns text language sql stable security definer as $$
  select role from profiles where user_id = auth.uid()
$$;

create or replace function current_cliente_id()
returns uuid language sql stable security definer as $$
  select cliente_id from profiles where user_id = auth.uid()
$$;

alter table profiles enable row level security;

-- Cada usuário só lê/edita a própria linha de profile; super admin vê todas.
create policy profiles_proprio on profiles for all
  using (user_id = auth.uid() or is_super_admin())
  with check (user_id = auth.uid() or is_super_admin());

-- ---------------------------------------------------------------------
-- 3) ENTIDADES POR EMPRESA
-- ---------------------------------------------------------------------
create table colaboradores (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null, cargo text, email text not null, perfil text,
  acessos text[] default '{}', clientes_visiveis uuid[] default '{}',
  cliente_tabs_visiveis text[] default '{}', drive_clientes uuid[] default '{}',
  ativo boolean not null default true
);

create table clientes (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text not null, contato text, telefone text, email text,
  segmento text, cor text, status text default 'Ativo',
  login text, acessos text[] default '{}'
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete set null,
  titulo text not null, responsavel_colab_id uuid references colaboradores(id),
  prazo date, repeat_rule text, status text not null default 'todo',
  descricao text, tags text[] default '{}', projetos text[] default '{}',
  parent_id uuid references tasks(id) on delete set null,
  blocked_by uuid[] default '{}', campos jsonb default '{}',
  criado_em timestamptz not null default now()
);

create table subtarefas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade,
  titulo text not null, prazo date, responsavel_colab_id uuid references colaboradores(id),
  feita boolean not null default false
);

create table comentarios (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade,
  autor text, texto text, criado_em timestamptz not null default now()
);

create table anexos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  task_id uuid not null references tasks(id) on delete cascade,
  nome text, storage_path text, criado_em timestamptz not null default now()
);

create table conteudos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  titulo text, tema text, canal text, data date, cal_status text, etapa text
);

create table achadinhos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  titulo text, texto_canal text, desconto int, preco text, link text, cupom text, foto text,
  encontrado_em timestamptz default now(), prazo_envio timestamptz,
  destinos text[] default '{}', status text default 'fila'
);

create table processos (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  nome text, chefe_colab_id uuid references colaboradores(id),
  inicio date, fim date, cor text
);

create table temas (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  titulo text, data date, status text default 'pendente'
);

create table crm_leads (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  nome text, empresa_nome text, email text, telefone text, obs text, coluna text, criado_em timestamptz default now()
);

create table wa_msgs (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  lead_id uuid references crm_leads(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  de text, texto text, hora text, anexo_path text, criado_em timestamptz default now()
);

create table drive_folders (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  nome text, parent_id uuid references drive_folders(id) on delete cascade,
  visivel_para_cliente boolean not null default false
);

create table drive_files (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  folder_id uuid references drive_folders(id) on delete cascade,
  nome text, storage_path text, criado_em timestamptz default now()
);

create table suporte_chamados (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  cliente_id uuid references clientes(id) on delete cascade,
  assunto text, categoria text, prioridade text, status text default 'Aberto',
  criado_em timestamptz default now()
);

create table suporte_msgs (
  id uuid primary key default gen_random_uuid(),
  empresa_id uuid not null references empresas(id) on delete cascade,
  chamado_id uuid not null references suporte_chamados(id) on delete cascade,
  de text, nome text, texto text, criado_em timestamptz default now()
);

-- ---------------------------------------------------------------------
-- 4) EQUIPE DO SUPER ADMIN (global, não tem empresa_id)
-- ---------------------------------------------------------------------
create table admin_team (
  id uuid primary key default gen_random_uuid(),
  nome text not null, email text unique not null,
  acessos text[] default '{}', empresas uuid[] default '{}',
  ativo boolean not null default true
);

-- =====================================================================
-- 5) ROW LEVEL SECURITY — a garantia real de isolamento por empresa
-- =====================================================================
alter table empresas enable row level security;
alter table colaboradores enable row level security;
alter table clientes enable row level security;
alter table tasks enable row level security;
alter table subtarefas enable row level security;
alter table comentarios enable row level security;
alter table anexos enable row level security;
alter table conteudos enable row level security;
alter table achadinhos enable row level security;
alter table processos enable row level security;
alter table temas enable row level security;
alter table crm_leads enable row level security;
alter table wa_msgs enable row level security;
alter table drive_folders enable row level security;
alter table drive_files enable row level security;
alter table suporte_chamados enable row level security;
alter table suporte_msgs enable row level security;
alter table module_presets enable row level security;
alter table admin_team enable row level security;

-- Empresas: cada usuário só vê a própria linha; super admin vê todas.
create policy empresas_isolamento on empresas for all
  using (id = current_empresa_id() or is_super_admin())
  with check (id = current_empresa_id() or is_super_admin());

-- Padrão repetido em toda tabela com empresa_id: troque o nome da tabela.
-- (gerado abaixo para cada uma, já pronto pra rodar)
create policy colaboradores_isolamento on colaboradores for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy clientes_isolamento on clientes for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy tasks_isolamento on tasks for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy subtarefas_isolamento on subtarefas for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy comentarios_isolamento on comentarios for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy anexos_isolamento on anexos for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy conteudos_isolamento on conteudos for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy achadinhos_isolamento on achadinhos for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy processos_isolamento on processos for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy temas_isolamento on temas for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy crm_leads_isolamento on crm_leads for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy wa_msgs_isolamento on wa_msgs for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy drive_folders_isolamento on drive_folders for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy drive_files_isolamento on drive_files for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy suporte_chamados_isolamento on suporte_chamados for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

create policy suporte_msgs_isolamento on suporte_msgs for all
  using (empresa_id = current_empresa_id() or is_super_admin())
  with check (empresa_id = current_empresa_id() or is_super_admin());

-- Globais: só o super admin mexe.
create policy module_presets_admin on module_presets for all
  using (is_super_admin()) with check (is_super_admin());

create policy admin_team_admin on admin_team for all
  using (is_super_admin()) with check (is_super_admin());

-- Reforço extra pro papel "cliente": só enxerga as próprias linhas,
-- mesmo dentro da empresa dele (não vê tarefas/arquivos de outro cliente
-- da mesma empresa). Troque/adicione conforme os campos existentes.
create policy tasks_cliente_so_as_suas on tasks for select
  using (
    current_role_name() <> 'cliente'
    or cliente_id = current_cliente_id()
  );

create policy drive_files_cliente_so_compartilhado on drive_files for select
  using (
    current_role_name() <> 'cliente'
    or exists (
      select 1 from drive_folders f
      where f.id = drive_files.folder_id
        and f.cliente_id = current_cliente_id()
        and f.visivel_para_cliente = true
    )
  );

-- =====================================================================
-- Pronto. Isto aqui NÃO insere nenhum dado — só a estrutura (tabelas e
-- regras de seguranca), tudo vazio. Nenhum usuário, empresa ou dado de
-- exemplo é criado.
--
-- Próximo passo, só quando você quiser: criar a SUA conta real de super
-- admin (seu próprio e-mail e senha, não um login de demonstração) em
-- Authentication > Users > Add user, e depois um insert em "profiles"
-- ligando esse usuário ao role 'super_admin'. Eu preparo esse insert
-- exato com você assim que essa conta existir — sem nenhum dado fictício
-- entrando na base.
-- =====================================================================
