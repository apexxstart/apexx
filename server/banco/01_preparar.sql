-- Apexx · banco fechado, passo 1 de 2: PREPARAR.
-- Só acrescenta. O sistema antigo continua funcionando igual depois deste passo.
-- Onde: Supabase > SQL Editor > New query > colar tudo > Run. Pode rodar de novo sem problema.
begin;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists ax;
revoke all on schema ax from public;
grant usage on schema ax to authenticated, anon;

-- cópia de segurança do que existe hoje (só o dono do projeto enxerga)
create table if not exists ax.copia as select *, now() as copiado_em from public.appexx_store;

-- quem entra, com qual papel
create table if not exists ax.membros (
  user_id uuid primary key references auth.users(id) on delete cascade,
  papel text not null check (papel in ('admin','equipe','titular','colab','cliente')),
  emp text not null default '', pessoa text not null default '', email text not null,
  criado_em timestamptz not null default now(), unique (papel, emp, pessoa, email));
-- convite: só a impressão digital do link fica guardada
create table if not exists ax.convites (
  hash text primary key, papel text not null, emp text not null default '', pessoa text not null default '',
  email text not null, nome text not null default '', criado_em timestamptz not null default now(),
  expira timestamptz not null default now() + interval '7 days', usado_em timestamptz);
-- de qual empresa é cada cliente
create table if not exists ax.clientes (cli text primary key, emp text not null);
revoke all on all tables in schema ax from public, anon, authenticated;
alter table ax.copia enable row level security; alter table ax.membros enable row level security;
alter table ax.convites enable row level security; alter table ax.clientes enable row level security;

create or replace function ax.item(lista jsonb, quem text) returns jsonb language sql immutable set search_path = '' as $$
  select x from jsonb_array_elements(case when jsonb_typeof(lista) = 'array' then lista else '[]'::jsonb end) x where x->>'id' = quem limit 1 $$;

-- quem sou eu: nulo = não entra; "bloqueado" = entrou, mas o acesso está suspenso
create or replace function ax.eu_completo() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m ax.membros; e jsonb; p jsonb; clis jsonb;
begin
  select * into m from ax.membros where user_id = auth.uid();
  if not found then return null; end if;
  if m.papel = 'admin' then return jsonb_build_object('papel','admin','email',m.email); end if;
  if m.papel = 'equipe' then
    select ax.item(payload->'lista', m.pessoa) into p from public.appexx_store where id = 'adm_equipe';
    if p is null or p->>'ativo' = 'false' then return null; end if;
    select coalesce(jsonb_agg(cli), '[]') into clis from ax.clientes
      where coalesce(jsonb_array_length(p->'empresas'), 0) = 0 or p->'empresas' ? emp;
    return jsonb_build_object('papel','equipe','pessoa',m.pessoa,'email',m.email,'registro',p,'clis',clis);
  end if;
  select payload into e from public.appexx_store where id = 'emp:' || m.emp;
  if e is null then return null; end if;
  if e->>'status' = 'Suspenso' then
    return jsonb_build_object('papel',m.papel,'emp',m.emp,'pessoa',m.pessoa,'bloqueado',
      case when m.papel = 'cliente' then 'Seu acesso está indisponível no momento. Fale com ' || coalesce(e->>'nome','a empresa') || '.' else 'Acesso suspenso. Fale com a Apexx para reativar.' end);
  end if;
  if m.papel = 'cliente' then
    p := ax.item(e->'clientes', m.pessoa);
    if p is null then return null; end if;
    if p->>'status' = 'Suspenso' or not coalesce(e->'servicos' ? 'portal', false) then
      return jsonb_build_object('papel','cliente','emp',m.emp,'pessoa',m.pessoa,'bloqueado','Seu acesso está indisponível no momento. Fale com ' || coalesce(e->>'nome','a empresa') || '.');
    end if;
    return jsonb_build_object('papel','cliente','emp',m.emp,'pessoa',m.pessoa,'email',m.email);
  end if;
  select coalesce(jsonb_agg(cli), '[]') into clis from ax.clientes where emp = m.emp;
  if m.papel = 'titular' then
    return jsonb_build_object('papel','titular','emp',m.emp,'pessoa','titular','email',m.email,'perfil','Administrador','clis',clis);
  end if;
  p := ax.item(e->'colabs', m.pessoa);
  if p is null or p->>'ativo' = 'false' then return null; end if;
  return jsonb_build_object('papel','colab','emp',m.emp,'pessoa',m.pessoa,'email',m.email,'perfil',coalesce(p->>'perfil',''),'clis',clis);
end $$;
create or replace function ax.eu() returns jsonb language sql stable security definer set search_path = '' as $$
  select case when x ? 'bloqueado' then null else x end from ax.eu_completo() x $$;

create or replace function ax.equipe_pode(m jsonb, aba text, w boolean) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(m->'registro'->'acessos' ? aba, false) and (not w or coalesce(m->'registro'->'permissoes'->>aba, 'editar') <> 'visualizar') $$;

-- a regra de cada linha, num lugar só
create or replace function ax.pode(id text, pl jsonb, w boolean, m jsonb) returns boolean language plpgsql immutable set search_path = '' as $$
declare p text[] := string_to_array(id, ':'); t text := p[1]; papel text := m->>'papel'; e text; c text; s text;
begin
  if m is null then return false; end if;
  if papel = 'admin' then return true; end if;
  if id in ('ach_estoque','robo_vivo','cfg_publica') then return not w; end if;
  if papel = 'equipe' then
    if t in ('adm_lead','adm_lead_cols') then return ax.equipe_pode(m,'leads',w); end if;
    if t = 'adm_chamado' then return ax.equipe_pode(m,'suporte',w); end if;
    if id = 'cfg_modelos' then return ax.equipe_pode(m,'clientes',w); end if;
    if not (ax.equipe_pode(m,'clientes',w) or (not w and ax.equipe_pode(m,'dashboard',w))) then return false; end if;
  end if;

  -- de qual empresa e cliente é a linha
  if t = 'emp' or t = 'adm_chamado' then e := p[2];
  elsif t in ('cv_c','cv_f','cv_l','cv_p','cv_r','ach_item','ach_envio') then e := p[2]; c := p[3];
  elsif t = 'drv' then e := p[2];
  elsif t = 'cof' then e := p[2]; -- cofre de senhas dos clientes: só gerência
    if papel = 'colab' and not coalesce(m->>'perfil' in ('Administrador','CEO','Gestor','Financeiro','Diretor Criativo'), false) then return false; end if;
  elsif t = 'ach_membros' then c := p[2];
  elsif t in ('wa_s','cv_cfg','wa_j') then
    s := case when t = 'wa_j' then pl->>'empresaId' else substr(id, length(t) + 2) end;
    if s ~ '^(ach|cv)_' then c := substr(s, strpos(s,'_') + 1);
    elsif s ~ '^emp_.+_cli_' then e := split_part(substr(s,5), '_cli_', 1); c := split_part(s, '_cli_', 2);
    elsif s ~ '^emp_' then e := substr(s,5);
    else return false; end if;
  else return false; end if;

  if papel = 'cliente' then
    if t in ('cv_l','ach_item','ach_envio') then return not w and e = m->>'emp' and c = m->>'pessoa'; end if;
    if t = 'ach_membros' then return not w and c = m->>'pessoa'; end if;
    if t in ('wa_s','wa_j') then return c = m->>'pessoa' and s in ('ach_' || c, 'emp_' || (m->>'emp') || '_cli_' || c); end if;
    return false;
  end if;

  if c is not null and not coalesce(m->'clis' ? c, false) then return false; end if;
  if papel = 'equipe' then
    if e is not null and coalesce(jsonb_array_length(m->'registro'->'empresas'),0) > 0 and not (m->'registro'->'empresas' ? e) then return false; end if;
  elsif e is not null and e <> m->>'emp' then return false; end if;
  -- o robô obedece ao que está dentro da linha: não pode apontar para outra empresa
  if w and t = 'ach_item' and (coalesce(pl->>'empresaId',e) <> e or coalesce(pl->>'clienteId',c) <> c) then return false; end if;
  if w and t = 'cv_cfg' and pl ? 'clienteId' and (pl->>'clienteId' <> c or (papel <> 'equipe' and pl->>'empresaId' <> m->>'emp')) then return false; end if;
  return true;
end $$;

-- protege o registro da empresa: sem senha guardada, contrato só a Apexx muda, equipe só o administrador muda
create or replace function ax.guarda() returns trigger language plpgsql security definer set search_path = '' as $$
declare m jsonb; k text; e text; x jsonb; dono text; antigo jsonb;
begin
  if tg_op = 'DELETE' then
    if old.id like 'emp:%' then
      delete from ax.membros where emp = substr(old.id,5); delete from ax.convites where emp = substr(old.id,5);
    end if;
    return old;
  end if;
  new.atualizado_em := clock_timestamp();
  if new.id = 'adm_equipe' then
    new.payload := jsonb_set(new.payload, '{lista}', coalesce((select jsonb_agg(y - 'senha') from jsonb_array_elements(new.payload->'lista') y), '[]'));
  end if;
  if new.id not like 'emp:%' then return new; end if;
  e := substr(new.id,5);
  if new.payload->>'id' is distinct from e then raise exception 'Registro de empresa inválido.'; end if;
  new.payload := new.payload - 'senha' - 'senhaProvisoria';
  foreach k in array array['colabs','clientes'] loop
    if jsonb_typeof(new.payload->k) = 'array' then
      new.payload := jsonb_set(new.payload, array[k], coalesce((select jsonb_agg(y - 'senha' - 'credenciais') from jsonb_array_elements(new.payload->k) y), '[]'));
    end if;
  end loop;
  m := ax.eu();
  if m is not null and m->>'papel' in ('titular','colab') and tg_op = 'UPDATE' then
    antigo := old.payload;
    foreach k in array array['servicos','mods','modelo','plano','status','valor','ciclo','venc','contratoEm','login','criado'] loop
      if antigo ? k then new.payload := jsonb_set(new.payload, array[k], antigo->k); else new.payload := new.payload - k; end if;
    end loop;
    if m->>'perfil' <> 'Administrador' then
      new.payload := jsonb_set(new.payload, '{colabs}', coalesce((select jsonb_agg(
        case when y->>'id' = m->>'pessoa' and ax.item(new.payload->'colabs', m->>'pessoa') ? 'colabCards'
             then y || jsonb_build_object('colabCards', ax.item(new.payload->'colabs', m->>'pessoa')->'colabCards') else y end)
        from jsonb_array_elements(antigo->'colabs') y), '[]'));
    end if;
  end if;
  -- quem saiu da lista perde o acesso junto
  if tg_op = 'UPDATE' then
    delete from ax.membros where emp = e and ((papel = 'colab' and ax.item(new.payload->'colabs', pessoa) is null and ax.item(old.payload->'colabs', pessoa) is not null) or (papel = 'cliente' and ax.item(new.payload->'clientes', pessoa) is null));
  end if;
  for x in select * from jsonb_array_elements(case when jsonb_typeof(new.payload->'clientes') = 'array' then new.payload->'clientes' else '[]' end) loop
    if x->>'id' is null then continue; end if;
    insert into ax.clientes(cli, emp) values (x->>'id', e) on conflict (cli) do nothing;
    select emp into dono from ax.clientes where cli = x->>'id';
    if dono <> e then raise exception 'Esse cliente pertence a outra empresa.'; end if;
  end loop;
  return new;
end $$;
drop trigger if exists ax_guarda on public.appexx_store;
create trigger ax_guarda before insert or update or delete on public.appexx_store for each row execute function ax.guarda();

-- ---------- o que o site pode chamar ----------
create or replace function public.ax_sessao() returns jsonb language sql stable security definer set search_path = '' as $$ select ax.eu_completo() - 'clis' $$;

create or replace function ax.convidar(p_papel text, p_emp text, p_pessoa text, p_email text, p_nome text) returns text language plpgsql security definer set search_path = '' as $$
declare tk text := encode(extensions.gen_random_bytes(24), 'hex'); em text := lower(trim(p_email));
begin
  if em !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' then raise exception 'E-mail inválido.'; end if;
  if exists (select 1 from ax.membros where email = em and not (papel = p_papel and emp = p_emp and pessoa = p_pessoa)) then
    raise exception 'Esse e-mail já tem acesso ao Apexx.'; end if;
  delete from ax.convites where papel = p_papel and emp = p_emp and pessoa = p_pessoa and (p_papel <> 'admin' or email = em);
  insert into ax.convites(hash, papel, emp, pessoa, email, nome) values (encode(extensions.digest(tk,'sha256'),'hex'), p_papel, p_emp, p_pessoa, em, coalesce(p_nome,''));
  return tk;
end $$;

create or replace function ax.manda_em(m jsonb, p_papel text, p_emp text, p_pessoa text) returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  if m is null then return false; end if;
  if m->>'papel' = 'admin' then return p_papel in ('admin','equipe','titular','colab','cliente'); end if;
  if m->>'papel' = 'equipe' then return p_papel in ('titular','colab','cliente') and ax.pode('emp:' || p_emp, null, true, m); end if;
  if m->>'papel' = 'cliente' or p_emp is distinct from m->>'emp' then return false; end if;
  if p_papel = 'colab' then return m->>'perfil' = 'Administrador'; end if;
  if p_papel = 'cliente' then return m->>'perfil' in ('Administrador','CEO','Gestor','Financeiro','Diretor Criativo') and exists (select 1 from ax.clientes where cli = p_pessoa and emp = p_emp); end if;
  return false;
end $$;
create or replace function public.ax_convidar(p_papel text, p_emp text, p_pessoa text, p_email text, p_nome text default '') returns text language plpgsql security definer set search_path = '' as $$
begin
  if not ax.manda_em(ax.eu(), p_papel, coalesce(p_emp,''), coalesce(p_pessoa,'')) then raise exception 'Sem permissão para convidar.'; end if;
  return ax.convidar(p_papel, coalesce(p_emp,''), coalesce(p_pessoa,''), p_email, p_nome);
end $$;
create or replace function public.ax_tirar_acesso(p_papel text, p_emp text, p_pessoa text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_papel = 'admin' or not ax.manda_em(ax.eu(), p_papel, coalesce(p_emp,''), coalesce(p_pessoa,'')) then raise exception 'Sem permissão.'; end if;
  delete from ax.membros where papel = p_papel and emp = coalesce(p_emp,'') and pessoa = p_pessoa;
  delete from ax.convites where papel = p_papel and emp = coalesce(p_emp,'') and pessoa = p_pessoa;
end $$;
-- situação de cada acesso (sem nunca devolver o link)
create or replace function public.ax_acessos(p_emp text default '') returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu();
begin
  if m is null or m->>'papel' = 'cliente' then return '[]'; end if;
  if m->>'papel' in ('titular','colab') and p_emp <> m->>'emp' then return '[]'; end if;
  if m->>'papel' = 'equipe' and not ax.pode('emp:' || p_emp, null, false, m) then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('papel',papel,'pessoa',pessoa,'email',email,'st',st)) from (
    select papel, pessoa, email, 'ativo' st from ax.membros where emp = p_emp
    union all select papel, pessoa, email, case when expira > now() then 'convite' else 'vencido' end from ax.convites where emp = p_emp and usado_em is null) z), '[]');
end $$;

create or replace function public.ax_convite_ver(p_token text) returns jsonb language sql stable security definer set search_path = '' as $$
  select jsonb_build_object('email',email,'nome',nome,'papel',papel) from ax.convites
  where hash = encode(extensions.digest(p_token,'sha256'),'hex') and usado_em is null and expira > now() $$;

create or replace function public.ax_convite_aceitar(p_token text, p_senha text) returns text language plpgsql security definer set search_path = '' as $$
declare c ax.convites; u uuid; hs text;
begin
  select * into c from ax.convites where hash = encode(extensions.digest(p_token,'sha256'),'hex') and usado_em is null and expira > now() for update;
  if not found then raise exception 'Este link não vale mais. Peça um novo.'; end if;
  if length(p_senha) < 8 or length(p_senha) > 72 then raise exception 'Use uma senha de 8 a 72 caracteres.'; end if;
  -- o e-mail pode ter ganhado outro acesso depois que este link foi criado: um link nunca toma a conta de outro lugar
  if exists (select 1 from ax.membros where email = c.email and not (papel = c.papel and emp = c.emp and pessoa = c.pessoa)) then raise exception 'Esse e-mail já tem outro acesso ao Apexx.'; end if;
  hs := extensions.crypt(p_senha, extensions.gen_salt('bf', 10));
  select id into u from auth.users where lower(email) = c.email and coalesce(is_sso_user,false) = false limit 1;
  if u is null then
    u := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change, email_change_token_new)
    values ('00000000-0000-0000-0000-000000000000', u, 'authenticated', 'authenticated', c.email, hs, now(), '{"provider":"email","providers":["email"]}', '{}', now(), now(), '', '', '', '');
    insert into auth.identities (id, provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), u::text, u, jsonb_build_object('sub', u::text, 'email', c.email, 'email_verified', true), 'email', now(), now(), now());
  else
    update auth.users set encrypted_password = hs, email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now() where id = u;
    delete from auth.sessions where user_id = u;
  end if;
  delete from ax.membros where user_id = u or (papel = c.papel and emp = c.emp and pessoa = c.pessoa and c.papel <> 'admin');
  insert into ax.membros (user_id, papel, emp, pessoa, email) values (u, c.papel, c.emp, c.pessoa, c.email);
  update ax.convites set usado_em = now() where hash = c.hash;
  return c.email;
end $$;

-- o cliente recebe só o que é dele
create or replace function ax.pasta_visivel(e jsonb, pasta text, c text) returns boolean language plpgsql immutable set search_path = '' as $$
declare cur text := pasta; f jsonb; n int := 0;
begin
  while cur is not null and n < 40 loop
    n := n + 1;
    if cur = 'cli:' || c then return true; end if;
    if cur like 'cli:%' then return false; end if;
    f := ax.item(e->'driveFolders', cur);
    if f is null then return false; end if;
    if f->>'parentId' is null then return coalesce(f->'compartilhada' ? c, false); end if;
    cur := f->>'parentId';
  end loop;
  return false;
end $$;
create or replace function ax.arquivo_visivel(e jsonb, pasta text, c text) returns boolean language sql immutable set search_path = '' as $$
  select case when pasta like 'job:%' then coalesce(ax.item(e->'conteudos', substr(pasta,5))->>'cliente' = c, false) else ax.pasta_visivel(e, pasta, c) end $$;
create or replace function ax.so(lista jsonb, campo text, c text) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from jsonb_array_elements(case when jsonb_typeof(lista) = 'array' then lista else '[]'::jsonb end) x where x->>campo = c $$;

-- a ficha que o cliente recebe: sem anotações, conversas e projetos da equipe, nem contrato anexado e responsável
create or replace function ax.ficha(f jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select (f - array['briefing','servidores','canais','projetos','credenciais']) || jsonb_build_object('processos', coalesce((select jsonb_agg(p - 'anexo' - 'chefe')
    from jsonb_array_elements(case when jsonb_typeof(f->'processos') = 'array' then f->'processos' else '[]'::jsonb end) p), '[]')) $$;

create or replace function public.ax_portal() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; c text; em timestamptz; k text; r jsonb := '{}';
begin
  if m is null or m->>'papel' <> 'cliente' then return null; end if;
  c := m->>'pessoa';
  select payload, atualizado_em into e, em from public.appexx_store where id = 'emp:' || (m->>'emp');
  foreach k in array array['id','nome','cor','logo','servicos','mods','status','segmento','criado','tel','taskCols'] loop
    if e ? k then r := r || jsonb_build_object(k, e->k); end if;
  end loop;
  r := r || jsonb_build_object(
    'clientes', jsonb_build_array(ax.ficha(ax.item(e->'clientes', c))), 'colabs', '[]'::jsonb,
    'conteudos', ax.so(e->'conteudos','cliente',c), 'temas', ax.so(e->'temas','cliente',c),
    'crmAgendamentos', ax.so(e->'crmAgendamentos','clienteId',c),
    'tasks', '[]'::jsonb, -- tarefa é da equipe; o cliente acompanha os serviços e as entregas principais
    'driveFolders', coalesce((select jsonb_agg(x || jsonb_build_object('compartilhada', case when x->'compartilhada' ? c then jsonb_build_array(c) else '[]'::jsonb end))
        from jsonb_array_elements(coalesce(e->'driveFolders','[]')) x where ax.pasta_visivel(e, x->>'id', c)), '[]'));
  return jsonb_build_object('emp', r, 'em', em, 'arquivos', coalesce((select jsonb_agg(payload) from public.appexx_store
    where id like 'drv:' || (m->>'emp') || ':%' and ax.arquivo_visivel(e, payload->>'folderId', c)), '[]'));
end $$;

-- o cliente só muda: aprovação de peças e temas, e a própria ficha de conexão e equipe
create or replace function public.ax_portal_gravar(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; c text; x jsonb; ok jsonb; k text;
begin
  if m is null or m->>'papel' <> 'cliente' then raise exception 'Sem permissão.'; end if;
  if length(p::text) > 2000000 then raise exception 'Conteúdo grande demais.'; end if;
  c := m->>'pessoa';
  select payload into e from public.appexx_store where id = 'emp:' || (m->>'emp') for update;
  ok := '{}';
  foreach k in array array['equipe','contasSociais','crmLeadsOwn','crmConectado','crmConexaoTipo','crmQrNumero','crmApiConfig','achWaConectado','achWaNumero','whatsappGrupos'] loop
    if p->'cliente' ? k then ok := ok || jsonb_build_object(k, p->'cliente'->k); end if;
  end loop;
  e := jsonb_set(e, '{clientes}', (select jsonb_agg(case when y->>'id' = c then y || ok else y end) from jsonb_array_elements(e->'clientes') y));
  if jsonb_typeof(e->'conteudos') = 'array' and jsonb_array_length(e->'conteudos') > 0 then
    e := jsonb_set(e, '{conteudos}', (select jsonb_agg(case when y->>'cliente' = c and ax.item(p->'conteudos', y->>'id') is not null then y || (
      select coalesce(jsonb_object_agg(kk, vv), '{}') from jsonb_each(ax.item(p->'conteudos', y->>'id')) z(kk,vv)
      where (kk = 'calStatus' and vv #>> '{}' in ('aprovado','pendente')) or (kk = 'etapa' and vv #>> '{}' in ('aprovado','ajustes')) or kk = 'historico') else y end) from jsonb_array_elements(e->'conteudos') y));
  end if;
  if jsonb_typeof(e->'temas') = 'array' and jsonb_array_length(e->'temas') > 0 then
    e := jsonb_set(e, '{temas}', (select jsonb_agg(case when y->>'cliente' = c and ax.item(p->'temas', y->>'id')->>'status' in ('aprovado','pendente')
      then y || jsonb_build_object('status', ax.item(p->'temas', y->>'id')->'status') else y end) from jsonb_array_elements(e->'temas') y));
  end if;
  update public.appexx_store set payload = e || jsonb_build_object('alteradoEm', floor(extract(epoch from clock_timestamp()) * 1000)) where id = 'emp:' || (m->>'emp');
end $$;

-- formulário da página inicial (visitante sem login), com limite contra robô
create or replace function public.ax_interesse(p_nome text, p_empresa text, p_email text, p_tel text default '') returns void language plpgsql security definer set search_path = '' as $$
declare i text := 'ld' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint || substr(md5(random()::text),1,4);
begin
  if lower(trim(p_email)) !~ '^[^\s@]+@[^\s@]+\.[^\s@]+$' or length(trim(p_nome)) = 0 then raise exception 'Confira nome e e-mail.'; end if;
  if (select count(*) from public.appexx_store where id like 'adm\_lead:%' and atualizado_em > now() - interval '1 hour') >= 40 then raise exception 'Muitos pedidos agora. Tente mais tarde.'; end if;
  insert into public.appexx_store(id, payload, atualizado_em) values ('adm_lead:' || i, jsonb_build_object('id', i, 'nome', left(trim(p_nome),120), 'empresa', left(trim(p_empresa),120),
    'email', left(lower(trim(p_email)),160), 'telefone', left(coalesce(p_tel,''),30), 'obs', '', 'coluna', 'lc1', 'em', floor(extract(epoch from clock_timestamp()) * 1000)), now());
end $$;

revoke all on all functions in schema ax from public, anon, authenticated;
grant execute on function ax.eu(), ax.pode(text,jsonb,boolean,jsonb), ax.equipe_pode(jsonb,text,boolean) to authenticated;
revoke all on function public.ax_sessao(), public.ax_convidar(text,text,text,text,text), public.ax_tirar_acesso(text,text,text), public.ax_acessos(text),
  public.ax_convite_ver(text), public.ax_convite_aceitar(text,text), public.ax_portal(), public.ax_portal_gravar(jsonb), public.ax_interesse(text,text,text,text) from public, anon;
grant execute on function public.ax_sessao(), public.ax_convidar(text,text,text,text,text), public.ax_tirar_acesso(text,text,text), public.ax_acessos(text), public.ax_portal(), public.ax_portal_gravar(jsonb) to authenticated;
grant execute on function public.ax_convite_ver(text), public.ax_convite_aceitar(text,text), public.ax_interesse(text,text,text,text) to anon, authenticated;

grant select, insert, update, delete on public.appexx_store to authenticated, service_role; -- service_role = robô
drop policy if exists ax_ler on public.appexx_store; drop policy if exists ax_criar on public.appexx_store;
drop policy if exists ax_mudar on public.appexx_store; drop policy if exists ax_apagar on public.appexx_store;
create policy ax_ler on public.appexx_store for select to authenticated using (ax.pode(id, payload, false, (select ax.eu())));
create policy ax_criar on public.appexx_store for insert to authenticated with check (ax.pode(id, payload, true, (select ax.eu())) and (id not like 'emp:%' or (select ax.eu())->>'papel' in ('admin','equipe')));
create policy ax_mudar on public.appexx_store for update to authenticated using (ax.pode(id, payload, true, (select ax.eu()))) with check (ax.pode(id, payload, true, (select ax.eu())));
create policy ax_apagar on public.appexx_store for delete to authenticated using ((select ax.eu())->>'papel' = 'admin' or ((id like 'drv:%' or id like 'adm\_lead:%') and ax.pode(id, payload, true, (select ax.eu()))));

-- arquivos do Drive: gaveta privada, até 50 MB cada
insert into storage.buckets (id, name, public, file_size_limit) values ('drive','drive',false,52428800) on conflict (id) do update set public = false, file_size_limit = 52428800;
create or replace function ax.pode_arquivo(nome text, w boolean) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e text := split_part(nome,'/',1); f text := split_part(nome,'/',2); pasta text; emp jsonb;
begin
  if m is null then return false; end if;
  if m->>'papel' <> 'cliente' then return ax.pode('drv:' || e || ':' || f, null, w, m); end if;
  if w or e <> m->>'emp' then return false; end if;
  select payload->>'folderId' into pasta from public.appexx_store where id = 'drv:' || e || ':' || f;
  select payload into emp from public.appexx_store where id = 'emp:' || e;
  return ax.arquivo_visivel(emp, pasta, m->>'pessoa');
end $$;
revoke all on function ax.pode_arquivo(text,boolean) from public, anon; grant execute on function ax.pode_arquivo(text,boolean) to authenticated;
drop policy if exists ax_drive_ler on storage.objects; drop policy if exists ax_drive_criar on storage.objects; drop policy if exists ax_drive_apagar on storage.objects;
create policy ax_drive_ler on storage.objects for select to authenticated using (bucket_id = 'drive' and ax.pode_arquivo(name, false));
create policy ax_drive_criar on storage.objects for insert to authenticated with check (bucket_id = 'drive' and ax.pode_arquivo(name, true));
create policy ax_drive_apagar on storage.objects for delete to authenticated using (bucket_id = 'drive' and ax.pode_arquivo(name, true));

insert into public.appexx_store(id, payload, atualizado_em)
  select 'cof:' || (x->>'id'), (select coalesce(jsonb_object_agg(c->>'id', c->'credenciais'), '{}') from jsonb_array_elements(case when jsonb_typeof(x->'clientes') = 'array' then x->'clientes' else '[]'::jsonb end) c where jsonb_typeof(c->'credenciais') = 'array' and jsonb_array_length(c->'credenciais') > 0), now()
  from public.appexx_store s, jsonb_array_elements(case when jsonb_typeof(s.payload) = 'array' then s.payload else '[]'::jsonb end) x
  where s.id = 'empresas' and x->>'id' is not null on conflict (id) do nothing;
-- cada empresa passa a ter a própria linha, já sem senha
insert into public.appexx_store(id, payload, atualizado_em)
  select 'emp:' || (x->>'id'), x, now() from public.appexx_store s, jsonb_array_elements(case when jsonb_typeof(s.payload) = 'array' then s.payload else '[]'::jsonb end) x
  where s.id = 'empresas' and x->>'id' is not null on conflict (id) do nothing;
commit;
notify pgrst, 'reload schema';

-- Seu acesso: troque o e-mail abaixo e abra o endereço que aparecer no resultado (vale 7 dias, uma vez só).
select 'https://apexx-mocha.vercel.app/#convite=' || ax.convidar('admin','','','SEU-EMAIL-AQUI@exemplo.com','Apexx') as "Abra este endereço para criar sua senha";
