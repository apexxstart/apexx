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
-- pastas (e mídias de post) dos clientes que a pessoa não vê
create or replace function ax.pastas_fora(e jsonb, clis jsonb, dcli jsonb) returns jsonb language sql stable set search_path = '' as $$
  with recursive cx as (select x->>'id' id, clis ? (x->>'id') ve, clis ? (x->>'id') and (jsonb_array_length(coalesce(dcli,'[]')) = 0 or dcli ? (x->>'id')) dv from jsonb_array_elements(coalesce(e->'clientes','[]')) x),
  p(id) as (select 'cli:' || id from cx where not dv union select f->>'id' from p join lateral jsonb_array_elements(coalesce(e->'driveFolders','[]')) f on f->>'parentId' = p.id)
  select coalesce(jsonb_agg(id), '[]') from (select id from p union select 'job:' || (c->>'id') from jsonb_array_elements(coalesce(e->'conteudos','[]')) c join cx on cx.id = c->>'cliente' where not cx.ve) z $$;
create or replace function ax.gerencia(perfil text) returns boolean language sql immutable set search_path = '' as $$ select coalesce(perfil in ('Administrador','CEO','Gestor','Financeiro','Diretor Criativo'), false) $$;
-- serviço contratado: sem ele, nem a tela nem o robô funcionam
create or replace function ax.tem(m jsonb, serv text) returns boolean language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(m->'servicos') = 'array' then m->'servicos' ? serv else true end $$;

-- parte do portal que a empresa liberou para este cliente (e que está no contrato)
create or replace function ax.cli_tem(m jsonb, k text) returns boolean language sql immutable set search_path = '' as $$
  select coalesce(m->'acessos' ? k, false) and ax.tem(m, case k when 'comercial' then 'conversas' when 'achadinhos' then 'achadinhos' when 'drive' then 'drive' else 'conteudo' end) $$;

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
    return jsonb_build_object('papel','cliente','emp',m.emp,'pessoa',m.pessoa,'email',m.email,'servicos',e->'servicos',
      'acessos', case when jsonb_typeof(p->'acessos') = 'array' then p->'acessos' else '["postagens","insights","drive"]'::jsonb end);
  end if;
  select coalesce(jsonb_agg(cli), '[]') into clis from ax.clientes where emp = m.emp;
  if m.papel = 'titular' then
    return jsonb_build_object('papel','titular','emp',m.emp,'pessoa','titular','email',m.email,'perfil','Administrador','clis',clis,'servicos',e->'servicos');
  end if;
  p := ax.item(e->'colabs', m.pessoa);
  if p is null or p->>'ativo' = 'false' then return null; end if;
  if p->>'perfil' is distinct from 'Administrador' and jsonb_array_length(coalesce(p->'clientesVisiveis','[]')) > 0 then
    select coalesce(jsonb_agg(x), '[]') into clis from jsonb_array_elements(clis) x where p->'clientesVisiveis' @> jsonb_build_array(x);
  end if;
  return jsonb_build_object('papel','colab','emp',m.emp,'pessoa',m.pessoa,'email',m.email,'perfil',coalesce(p->>'perfil',''),'clis',clis,'servicos',e->'servicos',
    'comercial', p->>'perfil' = 'Administrador' or coalesce(p->'acessos' ? 'comercial', false), 'fora', case when p->>'perfil' = 'Administrador' then '[]'::jsonb else ax.pastas_fora(e, clis, p->'driveClientes') end);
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
  if id in ('ach_estoque','robo_vivo','cfg_publica') then return not w and (id <> 'ach_estoque' or papel <> 'cliente'); end if;
  if papel = 'equipe' then
    if t in ('adm_lead','adm_lead_cols') then return ax.equipe_pode(m,'leads',w); end if;
    if t in ('adm_chamado','emp','cv_c','cv_f','cv_l','cv_p','cv_r','ach_item','ach_envio','drv','cof') and coalesce(jsonb_array_length(m->'registro'->'empresas'),0) > 0 and not (m->'registro'->'empresas' ? p[2]) then return false; end if;
    if t = 'adm_chamado' then return ax.equipe_pode(m,'suporte',w); end if;
    if id = 'cfg_modelos' then return ax.equipe_pode(m,'clientes',w); end if;
    if not ax.equipe_pode(m,'clientes',w) and not (t = 'emp' and not w and ax.equipe_pode(m,'dashboard',w)) then return false; end if;
    if t = 'cof' and not ax.equipe_pode(m,'clientes',true) then return false; end if; -- senha não abre para quem só olha
  end if;

  if papel = 'colab' and m->>'perfil' <> 'Administrador' then
    if t = 'emp' then return false; end if; -- lê e grava por ax_empresa e ax_empresa_gravar
    if t in ('cv_c','cv_f','cv_l','cv_p','cv_r') and not coalesce((m->>'comercial')::boolean, false) then return false; end if;
    if t = 'drv' and coalesce(m->'fora' ? (pl->>'folderId'), false) then return false; end if;
  end if;
  if t = 'wa_j' and pl->>'tipo' = 'minerar' then return false; end if; -- a mineração é da Apexx
  -- de qual empresa e cliente é a linha
  if t = 'emp' or t = 'adm_chamado' then e := p[2];
  elsif t in ('cv_c','cv_f','cv_l','cv_p','cv_r','ach_item','ach_envio') then e := p[2]; c := p[3];
  elsif t = 'drv' then e := p[2];
  elsif t = 'cof' then e := p[2]; c := p[3]; -- cofre de senhas dos clientes: só gerência
    if papel = 'colab' and (c is null or not ax.gerencia(m->>'perfil')) then return false; end if;
  elsif t = 'ach_membros' then c := p[2];
  elsif t in ('wa_s','cv_cfg','wa_j') then
    s := case when t = 'wa_j' then pl->>'empresaId' else substr(id, length(t) + 2) end;
    if s ~ '^(ach|cv)_' then c := substr(s, strpos(s,'_') + 1);
    elsif s ~ '^emp_.+_cli_' then e := split_part(substr(s,5), '_cli_', 1); c := split_part(s, '_cli_', 2);
    elsif s ~ '^emp_' then e := substr(s,5);
    else return false; end if;
  else return false; end if;

  if papel <> 'equipe' and t in ('cv_c','cv_f','cv_l','cv_p','cv_r','cv_cfg') and not ax.tem(m, 'conversas') then return false; end if;
  if papel <> 'equipe' and t in ('ach_item','ach_envio','ach_membros') and not ax.tem(m, 'achadinhos') then return false; end if;
  if papel <> 'equipe' and t in ('wa_s','wa_j') and not ax.tem(m, case when s like 'ach\_%' then 'achadinhos' else 'conversas' end) then return false; end if;

  if papel = 'cliente' then
    if not ax.cli_tem(m, 'achadinhos') then return false; end if;
    if t in ('ach_item','ach_envio') then return not w and e = m->>'emp' and c = m->>'pessoa'; end if;
    if t = 'ach_membros' then return not w and c = m->>'pessoa'; end if;
    -- o cliente só liga e desliga o próprio WhatsApp de ofertas; quem diz que conectou é o robô
    if t = 'wa_s' then return c = m->>'pessoa' and s = 'ach_' || c and (not w or pl in ('{"status":"gerando"}'::jsonb, '{"status":"disconnected"}'::jsonb)); end if;
    if t = 'wa_j' then return c = m->>'pessoa' and s = 'ach_' || c and (not w or pl->>'tipo' in ('start','disconnect')); end if;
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
  if tg_op = 'UPDATE' and new.id <> old.id then raise exception 'Registro inválido.'; end if;
  new.atualizado_em := clock_timestamp();
  m := ax.eu();
  if m is not null then
    -- id vira atributo da tela: não pode carregar código
    if (new.id like 'emp:%' or new.id like 'adm\_%' or new.id like 'cof:%' or new.id like 'cv\_l:%' or new.id like 'drv:%')
      and jsonb_path_exists(new.payload, '$.**.id ? (@.type() == "string" && @ like_regex "[<>\"''`]")')
      and (tg_op = 'INSERT' or not jsonb_path_exists(old.payload, '$.**.id ? (@.type() == "string" && @ like_regex "[<>\"''`]")')) then raise exception 'Registro inválido.'; end if;
    if new.id like 'adm\_lead:%' and new.payload->>'id' is distinct from substr(new.id,10) then raise exception 'Registro inválido.'; end if;
    if new.id like 'adm\_chamado:%' and (new.id !~ '^adm_chamado:[A-Za-z0-9_-]+:[0-9]{1,15}$' or jsonb_typeof(new.payload->'msgs') is distinct from 'array') then raise exception 'Registro inválido.'; end if;
    if m->>'papel' = 'cliente' and new.id like 'wa\_j:%' and tg_op = 'INSERT' and (select count(*) from public.appexx_store where id like 'wa\_j:%' and payload->>'empresaId' = new.payload->>'empresaId' and payload->>'status' = 'pendente') >= 5 then
      raise exception 'Espere um pouco e tente de novo.'; end if;
    if new.id like 'cv\_cfg:%' then
      if not exists (select 1 from ax.clientes where cli = new.payload->>'clienteId' and emp = new.payload->>'empresaId') then raise exception 'Registro inválido.'; end if;
    end if;
  end if;
  if new.id = 'adm_equipe' then
    new.payload := jsonb_set(new.payload, '{lista}', coalesce((select jsonb_agg(y - 'senha') from jsonb_array_elements(new.payload->'lista') y), '[]'));
  end if;
  if new.id not like 'emp:%' then return new; end if;
  e := substr(new.id,5);
  if e !~ '^[A-Za-z0-9_-]+$' then raise exception 'Registro inválido.'; end if;
  if new.payload->>'id' is distinct from e then raise exception 'Registro de empresa inválido.'; end if;
  new.payload := new.payload - 'senha' - 'senhaProvisoria';
  foreach k in array array['colabs','clientes'] loop
    if jsonb_typeof(new.payload->k) = 'array' then
      new.payload := jsonb_set(new.payload, array[k], coalesce((select jsonb_agg(y - 'senha' - 'credenciais') from jsonb_array_elements(new.payload->k) y), '[]'));
    end if;
  end loop;
  if m is not null and m->>'papel' in ('titular','colab') and tg_op = 'UPDATE' then
    antigo := old.payload;
    foreach k in array array['servicos','mods','modelo','plano','status','valor','ciclo','venc','contratoEm','login','criado'] loop
      if antigo ? k then new.payload := jsonb_set(new.payload, array[k], antigo->k); else new.payload := new.payload - k; end if;
    end loop;
    if not ax.gerencia(m->>'perfil') then
      -- fora da gerência: não cria, não exclui e não muda acesso, situação nem contrato de cliente
      new.payload := jsonb_set(new.payload, '{clientes}', coalesce((select jsonb_agg(case when n is null then y else
          (n - array['login','status','acessos','processos']) || coalesce((select jsonb_object_agg(kk, vv) from jsonb_each(y) z(kk,vv) where kk in ('login','status','acessos','processos')), '{}') end order by o)
        from jsonb_array_elements(antigo->'clientes') with ordinality a(y,o) left join lateral (select ax.item(new.payload->'clientes', y->>'id') n) q on true), '[]'));
    end if;
    if m->>'perfil' <> 'Administrador' then
      new.payload := jsonb_set(new.payload, '{colabs}', coalesce((select jsonb_agg(
        case when y->>'id' = m->>'pessoa' and ax.item(new.payload->'colabs', m->>'pessoa') ? 'colabCards'
             then y || jsonb_build_object('colabCards', ax.item(new.payload->'colabs', m->>'pessoa')->'colabCards') else y end)
        from jsonb_array_elements(antigo->'colabs') y), '[]'));
      -- quem atende só alguns clientes passa a ver o cliente que acabou de cadastrar
      for x in select z from jsonb_array_elements(case when jsonb_typeof(new.payload->'clientes') = 'array' then new.payload->'clientes' else '[]' end) z where ax.item(antigo->'clientes', z->>'id') is null loop
        new.payload := jsonb_set(new.payload, '{colabs}', (select jsonb_agg(case when y->>'id' = m->>'pessoa' then y
            || case when jsonb_array_length(coalesce(y->'clientesVisiveis','[]')) > 0 then jsonb_build_object('clientesVisiveis', (y->'clientesVisiveis') || jsonb_build_array(x->>'id')) else '{}' end
            || case when jsonb_array_length(coalesce(y->'driveClientes','[]')) > 0 then jsonb_build_object('driveClientes', (y->'driveClientes') || jsonb_build_array(x->>'id')) else '{}' end
          else y end) from jsonb_array_elements(new.payload->'colabs') y));
      end loop;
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
  -- trocou o e-mail: o acesso antigo cai na hora
  delete from ax.membros where p_papel <> 'admin' and papel = p_papel and emp = p_emp and pessoa = p_pessoa and email <> em;
  insert into ax.convites(hash, papel, emp, pessoa, email, nome) values (encode(extensions.digest(tk,'sha256'),'hex'), p_papel, p_emp, p_pessoa, em, coalesce(p_nome,''));
  return tk;
end $$;

create or replace function ax.manda_em(m jsonb, p_papel text, p_emp text, p_pessoa text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare e jsonb;
begin
  if m is null then return false; end if;
  -- só para quem existe no cadastro: nada de acesso sem dono
  if p_papel in ('titular','colab','cliente') then
    select payload into e from public.appexx_store where id = 'emp:' || p_emp;
    if e is null then return false; end if;
    if p_papel = 'titular' and p_pessoa <> 'titular' then return false; end if;
    if p_papel = 'colab' and ax.item(e->'colabs', p_pessoa) is null then return false; end if;
    if p_papel = 'cliente' and ax.item(e->'clientes', p_pessoa) is null then return false; end if;
  elsif p_papel = 'equipe' then
    select payload into e from public.appexx_store where id = 'adm_equipe';
    if ax.item(e->'lista', p_pessoa) is null then return false; end if;
  end if;
  if m->>'papel' = 'admin' then return p_papel in ('admin','equipe','titular','colab','cliente'); end if;
  if m->>'papel' = 'equipe' then return p_papel in ('titular','colab','cliente') and ax.pode('emp:' || p_emp, null, true, m); end if;
  if m->>'papel' = 'cliente' or p_emp is distinct from m->>'emp' then return false; end if;
  if p_papel = 'colab' then return m->>'perfil' = 'Administrador'; end if;
  if p_papel = 'cliente' then return ax.gerencia(m->>'perfil') and coalesce(m->'clis' ? p_pessoa, false); end if;
  return false;
end $$;
create or replace function public.ax_convidar(p_papel text, p_emp text, p_pessoa text, p_email text, p_nome text default '') returns text language plpgsql security definer set search_path = '' as $$
begin
  if not ax.manda_em(ax.eu(), p_papel, coalesce(p_emp,''), coalesce(p_pessoa,'')) then raise exception 'Sem permissão para convidar.'; end if;
  return ax.convidar(p_papel, coalesce(p_emp,''), coalesce(p_pessoa,''), p_email, p_nome);
end $$;
create or replace function public.ax_tirar_acesso(p_papel text, p_emp text, p_pessoa text) returns void language plpgsql security definer set search_path = '' as $$
begin
  if p_papel = 'admin' or not (ax.manda_em(ax.eu(), p_papel, coalesce(p_emp,''), coalesce(p_pessoa,'')) or ax.eu()->>'papel' = 'admin') then raise exception 'Sem permissão.'; end if;
  delete from ax.membros where papel = p_papel and emp = coalesce(p_emp,'') and pessoa = p_pessoa;
  delete from ax.convites where papel = p_papel and emp = coalesce(p_emp,'') and pessoa = p_pessoa;
end $$;
-- situação de cada acesso (sem nunca devolver o link)
create or replace function public.ax_acessos(p_emp text default '') returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu();
begin
  if m is null or m->>'papel' = 'cliente' then return '[]'; end if;
  if p_emp = '' and m->>'papel' <> 'admin' then return '[]'; end if;
  if m->>'papel' in ('titular','colab') and (p_emp <> m->>'emp' or not ax.gerencia(m->>'perfil')) then return '[]'; end if;
  if m->>'papel' = 'equipe' and not ax.pode('emp:' || p_emp, null, false, m) then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('papel',papel,'pessoa',pessoa,'email',email,'st',st)) from (
    select papel, pessoa, email, 'ativo' st from ax.membros where emp = p_emp
    union all select papel, pessoa, email, case when expira > now() then 'convite' else 'vencido' end from ax.convites where emp = p_emp and usado_em is null) z), '[]');
end $$;

-- o e-mail já entra no Apexx? conferido antes de cadastrar, para não criar cadastro sem acesso
create or replace function public.ax_email_livre(p_email text) returns boolean language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu();
begin
  if m is null or m->>'papel' = 'cliente' or (m->>'papel' = 'colab' and not ax.gerencia(m->>'perfil')) then raise exception 'Sem permissão.'; end if;
  return not exists (select 1 from ax.membros where email = lower(trim(p_email)));
end $$;

-- apaga tudo de um cliente e devolve os WhatsApps que o robô precisa desconectar
create or replace function ax.limpar_cliente(p_emp text, p_cli text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare ss text[] := array['ach_' || p_cli, 'cv_' || p_cli, 'emp_' || p_emp || '_cli_' || p_cli]; vivos jsonb;
begin
  select coalesce(jsonb_agg(substr(id,6)), '[]') into vivos from public.appexx_store where id = any (select 'wa_s:' || x from unnest(ss) x) and payload->>'status' <> 'disconnected';
  delete from public.appexx_store where (split_part(id,':',1) in ('cv_c','cv_f','cv_l','cv_p','cv_r','ach_item','ach_envio','cof') and split_part(id,':',2) = p_emp and split_part(id,':',3) = p_cli)
    or id = 'ach_membros:' || p_cli or id = any (select k || x from unnest(ss) x, unnest(array['wa_s:','cv_cfg:']) k);
  delete from auth.users where id in (select user_id from ax.membros where papel = 'cliente' and emp = p_emp and pessoa = p_cli);
  delete from ax.convites where papel = 'cliente' and emp = p_emp and pessoa = p_cli;
  return vivos;
end $$;
create or replace function public.ax_excluir_cliente(p_emp text, p_cli text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb;
begin
  if m is null or m->>'papel' = 'cliente' or not (case m->>'papel' when 'admin' then true when 'equipe' then ax.pode('emp:' || p_emp, null, true, m) else p_emp = m->>'emp' and ax.gerencia(m->>'perfil') and coalesce(m->'clis' ? p_cli, false) end)
    or not exists (select 1 from ax.clientes where cli = p_cli and emp = p_emp) then raise exception 'Sem permissão.'; end if;
  select payload into e from public.appexx_store where id = 'emp:' || p_emp for update;
  update public.appexx_store set payload = jsonb_set(e, '{clientes}', coalesce((select jsonb_agg(x) from jsonb_array_elements(e->'clientes') x where x->>'id' <> p_cli), '[]')) where id = 'emp:' || p_emp;
  return ax.limpar_cliente(p_emp, p_cli);
end $$;
create or replace function public.ax_excluir_empresa(p_emp text) returns jsonb language plpgsql security definer set search_path = '' as $$
declare c text; vivos jsonb := '[]'; contas uuid[];
begin
  if ax.eu()->>'papel' is distinct from 'admin' then raise exception 'Sem permissão.'; end if;
  if not exists (select 1 from public.appexx_store where id = 'emp:' || p_emp) then return vivos; end if;
  select array_agg(user_id) into contas from ax.membros where emp = p_emp;
  for c in select cli from ax.clientes where emp = p_emp loop vivos := vivos || ax.limpar_cliente(p_emp, c); end loop;
  delete from public.appexx_store where (split_part(id,':',1) in ('emp','cof','drv','cv_c','cv_f','cv_l','cv_p','cv_r','ach_item','ach_envio','adm_chamado') and split_part(id,':',2) = p_emp) or id in ('wa_s:emp_' || p_emp, 'cv_cfg:emp_' || p_emp);
  delete from auth.users where id = any (contas);
  delete from ax.clientes where emp = p_emp;
  return vivos;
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
  select case when pasta like 'job:%' then coalesce(ax.item(e->'conteudos', substr(pasta,5))->>'cliente' = c and ax.item(e->'conteudos', substr(pasta,5))->>'etapa' is distinct from 'rascunho', false) else ax.pasta_visivel(e, pasta, c) end $$;
create or replace function ax.so(lista jsonb, campo text, c text) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce(jsonb_agg(x), '[]') from jsonb_array_elements(case when jsonb_typeof(lista) = 'array' then lista else '[]'::jsonb end) x where x->>campo = c $$;

-- a ficha que o cliente recebe: sem anotações, conversas e projetos da equipe, nem contrato anexado e responsável
create or replace function ax.ficha(f jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select coalesce((select jsonb_object_agg(k, v) from jsonb_each(f) z(k,v) where k in ('id','nome','contato','tel','email','cor','foto','login','status','acessos','criado','segmento','equipe','contasSociais','achWaConectado','achWaNumero','whatsappGrupos')), '{}')
    || jsonb_build_object('conv', jsonb_build_object('status', coalesce(f->'conv'->'status', '[]')), 'achCfg', jsonb_build_object('destinos', coalesce(f->'achCfg'->'destinos', '[]')))
    || jsonb_build_object('processos', coalesce((select jsonb_agg(p - 'anexo' - 'chefe')
    from jsonb_array_elements(case when jsonb_typeof(f->'processos') = 'array' then f->'processos' else '[]'::jsonb end) p), '[]')) $$;
-- a peça que o cliente recebe: nunca rascunho, sem o responsável e só com o histórico dele
create or replace function ax.peca(x jsonb) returns jsonb language sql immutable set search_path = '' as $$
  select (x - 'atribuido' - 'ajusteNota') || jsonb_build_object('historico', coalesce((select jsonb_agg(h) from jsonb_array_elements(case when jsonb_typeof(x->'historico') = 'array' then x->'historico' else '[]'::jsonb end) h where h->>'texto' like 'Cliente %'), '[]')) $$;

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
    'conteudos', case when ax.cli_tem(m,'postagens') then coalesce((select jsonb_agg(ax.peca(x)) from jsonb_array_elements(ax.so(e->'conteudos','cliente',c)) x where coalesce(x->>'etapa','') <> 'rascunho'), '[]') else '[]'::jsonb end,
    'temas', case when ax.cli_tem(m,'postagens') then ax.so(e->'temas','cliente',c) else '[]'::jsonb end,
    'crmAgendamentos', '[]'::jsonb,
    'tasks', '[]'::jsonb, -- tarefa é da equipe; o cliente acompanha os serviços e as entregas principais
    'driveFolders', coalesce((select jsonb_agg(x || jsonb_build_object('compartilhada', case when x->'compartilhada' ? c then jsonb_build_array(c) else '[]'::jsonb end))
        from jsonb_array_elements(coalesce(e->'driveFolders','[]')) x where ax.cli_tem(m,'drive') and ax.pasta_visivel(e, x->>'id', c)), '[]'));
  return jsonb_build_object('emp', r, 'em', em, 'arquivos', coalesce((select jsonb_agg(payload) from public.appexx_store
    where id like 'drv:' || (m->>'emp') || ':%' and ax.cli_tem(m, case when payload->>'folderId' like 'job:%' then 'postagens' else 'drive' end) and ax.arquivo_visivel(e, payload->>'folderId', c)), '[]'));
end $$;

create or replace function ax.nota(t text) returns jsonb language sql volatile set search_path = '' as $$
  select jsonb_build_array(jsonb_build_object('data', floor(extract(epoch from clock_timestamp()) * 1000), 'texto', t)) $$;
-- atendimento visto pelo cliente: sem anotações, atendente e telefone; valor só com o controle de vendas
create or replace function public.ax_portal_atendimento() returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu();
begin
  if m is null or m->>'papel' <> 'cliente' or not ax.cli_tem(m,'comercial') then return '[]'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', id, 'at', atualizado_em, 'payload', coalesce((select jsonb_object_agg(k, v) from jsonb_each(payload) z(k,v)
      where k in ('data','nome','proc','dataProc','hora','origem','status','apagado') or (k = 'valor' and ax.tem(m,'conversas.controle'))), '{}')))
    from public.appexx_store where id like 'cv\_l:%' and split_part(id,':',2) = m->>'emp' and split_part(id,':',3) = m->>'pessoa'), '[]');
end $$;
-- o cliente entrega um acesso: a senha vai direto para o cofre dele e não volta por aqui
create or replace function public.ax_portal_acesso(p_rede text, p_nome text, p_usuario text, p_senha text) returns void language plpgsql security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; c text; i text := 'ca' || floor(extract(epoch from clock_timestamp()) * 1000)::bigint; k text;
begin
  if m is null or m->>'papel' <> 'cliente' or not ax.cli_tem(m,'insights') then raise exception 'Sem permissão.'; end if;
  if p_rede !~ '^[a-z]{2,20}$' or coalesce(trim(p_nome),'') = '' or coalesce(trim(p_usuario),'') = '' or coalesce(p_senha,'') = '' or length(p_nome || p_usuario || p_senha) > 1000 then raise exception 'Confira os campos.'; end if;
  c := m->>'pessoa'; k := 'cof:' || (m->>'emp') || ':' || c;
  select payload into e from public.appexx_store where id = 'emp:' || (m->>'emp') for update;
  if (select count(*) from jsonb_path_query(ax.item(e->'clientes', c), '$.contasSociais.*[*]')) >= 60 then raise exception 'Limite de contas atingido.'; end if;
  insert into public.appexx_store(id, payload, atualizado_em) values (k, jsonb_build_object('lista', jsonb_build_array(jsonb_build_object('id', i, 'servico', initcap(p_rede) || ' · ' || trim(p_nome), 'usuario', trim(p_usuario), 'senhaObf', p_senha))), clock_timestamp())
    on conflict (id) do update set payload = jsonb_set(public.appexx_store.payload, '{lista}', coalesce(public.appexx_store.payload->'lista','[]') || (excluded.payload->'lista'));
  update public.appexx_store set payload = jsonb_set(e, '{clientes}', (select jsonb_agg(case when y->>'id' = c then y || jsonb_build_object('contasSociais',
      (case when jsonb_typeof(y->'contasSociais') = 'object' then y->'contasSociais' else '{}'::jsonb end) || jsonb_build_object(p_rede, coalesce(y->'contasSociais'->p_rede,'[]') || jsonb_build_array(jsonb_build_object('id', i, 'nome', trim(p_nome), 'tipo', 'manual')))) else y end order by o)
    from jsonb_array_elements(e->'clientes') with ordinality a(y,o))) where id = 'emp:' || (m->>'emp');
end $$;
create or replace function public.ax_portal_acesso_tirar(p_rede text, p_id text) returns void language plpgsql security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; c text;
begin
  if m is null or m->>'papel' <> 'cliente' then raise exception 'Sem permissão.'; end if;
  c := m->>'pessoa'; select payload into e from public.appexx_store where id = 'emp:' || (m->>'emp') for update;
  if jsonb_typeof(ax.item(e->'clientes', c)->'contasSociais'->p_rede) is distinct from 'array' then return; end if;
  update public.appexx_store set payload = jsonb_set(e, '{clientes}', (select jsonb_agg(case when y->>'id' = c then jsonb_set(y, array['contasSociais',p_rede], coalesce((select jsonb_agg(a) from jsonb_array_elements(y->'contasSociais'->p_rede) a where a->>'id' <> p_id), '[]')) else y end order by o)
    from jsonb_array_elements(e->'clientes') with ordinality b(y,o))) where id = 'emp:' || (m->>'emp');
  update public.appexx_store set payload = jsonb_set(payload, '{lista}', coalesce((select jsonb_agg(a) from jsonb_array_elements(payload->'lista') a where a->>'id' <> p_id), '[]')) where id = 'cof:' || (m->>'emp') || ':' || c and jsonb_typeof(payload->'lista') = 'array';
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
  foreach k in array array['equipe','whatsappGrupos','achWaConectado','achWaNumero'] loop
    if p->'cliente' ? k then
      x := p->'cliente'->k;
      if (k in ('equipe','whatsappGrupos') and (jsonb_typeof(x) <> 'array' or jsonb_array_length(x) > 500 or jsonb_path_exists(x, '$[*] ? (@.type() != "object")')))
        or (k = 'achWaConectado' and jsonb_typeof(x) <> 'boolean') or (k = 'achWaNumero' and jsonb_typeof(x) not in ('string','null')) then raise exception 'Conteúdo inválido.'; end if;
      ok := ok || jsonb_build_object(k, x);
    end if;
  end loop;
  e := jsonb_set(e, '{clientes}', (select jsonb_agg(case when y->>'id' = c then y || ok else y end) from jsonb_array_elements(e->'clientes') y));
  -- aprovar ou pedir ajuste: só no que está para aprovação. Quem escreve o histórico é o banco.
  if ax.cli_tem(m,'postagens') and ax.tem(m,'conteudo.aprovacao') then
    if jsonb_typeof(e->'conteudos') = 'array' and jsonb_array_length(e->'conteudos') > 0 then
      e := jsonb_set(e, '{conteudos}', (select jsonb_agg(case
          when y->>'cliente' <> c or n is null or coalesce(y->>'etapa','aprovacao') not in ('aprovacao','ajustes') then y
          when n->>'calStatus' = 'aprovado' then y || jsonb_build_object('calStatus','aprovado','etapa','aprovado','historico', ax.nota('Cliente aprovou o conteúdo.') || hs)
          when n->>'etapa' = 'ajustes' and (y->>'etapa' is distinct from 'ajustes' or (nt <> '' and nt is distinct from y->>'ajusteNota')) then y || jsonb_build_object('calStatus','pendente','etapa','ajustes','ajusteNota',nt,'historico', ax.nota('Cliente pediu ajuste' || case when nt <> '' then ': ' || nt else ' no conteúdo.' end) || hs)
          else y end order by o)
        from jsonb_array_elements(e->'conteudos') with ordinality a(y,o) left join lateral (select ax.item(p->'conteudos', y->>'id') n) q on true
          left join lateral (select left(coalesce(n->>'ajusteNota',''),1000) nt, case when jsonb_typeof(y->'historico') = 'array' then y->'historico' else '[]'::jsonb end hs) w on true));
    end if;
    if jsonb_typeof(e->'temas') = 'array' and jsonb_array_length(e->'temas') > 0 then
      e := jsonb_set(e, '{temas}', (select jsonb_agg(case when y->>'cliente' <> c or n is null or y->>'status' = 'aprovado' then y
          when n->>'status' = 'aprovado' then y || '{"status":"aprovado"}' when n->>'status' = 'ajustes' then y || jsonb_build_object('status','ajustes','ajusteNota',left(coalesce(n->>'ajusteNota',''),1000)) else y end order by o)
        from jsonb_array_elements(e->'temas') with ordinality a(y,o) left join lateral (select ax.item(p->'temas', y->>'id') n) q on true));
    end if;
  end if;
  update public.appexx_store set payload = e || jsonb_build_object('alteradoEm', floor(extract(epoch from clock_timestamp()) * 1000)) where id = 'emp:' || (m->>'emp');
end $$;

-- o item desta lista aparece para esta pessoa?
create or replace function ax.ve_item(k text, x jsonb, m jsonb) returns boolean language sql immutable set search_path = '' as $$
  select case k when 'clientes' then coalesce(m->'clis' ? (x->>'id'), false)
    when 'tasks' then x->>'responsavel' is not distinct from m->>'pessoa' or x->>'criadoPor' is not distinct from m->>'pessoa' or coalesce(x->'membros' ? (m->>'pessoa'), false)
      or (coalesce(x->>'privada','false') <> 'true' and (coalesce(x->>'cliente','') = '' or coalesce(m->'clis' ? (x->>'cliente'), false)))
    when 'driveFolders' then not coalesce(m->'fora' ? (x->>'id'), false)
    when 'crmAgendamentos' then coalesce(x->>'clienteId','') = '' or coalesce(m->'clis' ? (x->>'clienteId'), false)
    else coalesce(x->>'cliente','') = '' or coalesce(m->'clis' ? (x->>'cliente'), false) end $$;
create or replace function public.ax_empresa(p_so_hora boolean default false) returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; em timestamptz; k text;
begin
  if m is null or m->>'papel' <> 'colab' then return null; end if;
  select payload, atualizado_em into e, em from public.appexx_store where id = 'emp:' || (m->>'emp');
  if p_so_hora then return jsonb_build_object('id','emp:' || (m->>'emp'),'atualizado_em',em); end if;
  if m->>'perfil' <> 'Administrador' then
    e := e - array['valor','ciclo','venc','contratoEm'];
    foreach k in array array['clientes','tasks','conteudos','temas','crmAgendamentos','driveFolders'] loop
      if jsonb_typeof(e->k) = 'array' then e := jsonb_set(e, array[k], coalesce((select jsonb_agg(x order by o) from jsonb_array_elements(e->k) with ordinality z(x,o) where ax.ve_item(k, x, m)), '[]')); end if;
    end loop;
  end if;
  return jsonb_build_object('id','emp:' || (m->>'emp'),'payload',e,'atualizado_em',em);
end $$;
-- grava a visão parcial: o que a pessoa não vê volta do banco, intacto. Nulo = alguém gravou antes.
create or replace function public.ax_empresa_gravar(p jsonb, p_em timestamptz) returns timestamptz language plpgsql security definer set search_path = '' as $$
declare m jsonb := ax.eu(); e jsonb; em timestamptz; k text;
begin
  if m is null or m->>'papel' <> 'colab' then raise exception 'Sem permissão.'; end if;
  select payload, atualizado_em into e, em from public.appexx_store where id = 'emp:' || (m->>'emp') for update;
  if em is distinct from p_em then return null; end if;
  if m->>'perfil' <> 'Administrador' then
    foreach k in array array['clientes','tasks','conteudos','temas','crmAgendamentos','driveFolders'] loop
      if jsonb_typeof(e->k) = 'array' then
        p := jsonb_set(p, array[k], coalesce((select jsonb_agg(x order by g, o) from (
          select x, 0 g, o from jsonb_array_elements(case when jsonb_typeof(p->k) = 'array' then p->k else '[]'::jsonb end) with ordinality a(x,o)
            where ax.item(e->k, x->>'id') is null or ax.ve_item(k, ax.item(e->k, x->>'id'), m)
          union all select x, 1, o from jsonb_array_elements(e->k) with ordinality b(x,o) where not ax.ve_item(k, x, m)) z), '[]'));
      end if;
    end loop;
  end if;
  update public.appexx_store set payload = p where id = 'emp:' || (m->>'emp') returning atualizado_em into em;
  return em;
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
grant execute on function ax.eu(), ax.pode(text,jsonb,boolean,jsonb), ax.equipe_pode(jsonb,text,boolean), ax.gerencia(text), ax.tem(jsonb,text), ax.cli_tem(jsonb,text) to authenticated;
revoke all on function public.ax_portal_atendimento(), public.ax_portal_acesso(text,text,text,text), public.ax_portal_acesso_tirar(text,text) from public, anon;
grant execute on function public.ax_portal_atendimento(), public.ax_portal_acesso(text,text,text,text), public.ax_portal_acesso_tirar(text,text) to authenticated;
revoke all on function public.ax_empresa(boolean), public.ax_empresa_gravar(jsonb,timestamptz), public.ax_email_livre(text), public.ax_excluir_cliente(text,text), public.ax_excluir_empresa(text) from public, anon;
grant execute on function public.ax_empresa(boolean), public.ax_empresa_gravar(jsonb,timestamptz), public.ax_email_livre(text), public.ax_excluir_cliente(text,text), public.ax_excluir_empresa(text) to authenticated;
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
  if m->>'papel' <> 'cliente' then return ax.pode('drv:' || e || ':' || f, (select payload from public.appexx_store where id = 'drv:' || e || ':' || f), w, m); end if;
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
-- o cofre passa a ter uma linha por cliente: duas pessoas cadastrando senha não se apagam
insert into public.appexx_store(id, payload, atualizado_em)
  select s.id || ':' || k, jsonb_build_object('lista', v), now() from public.appexx_store s, jsonb_each(s.payload) z(k,v) where s.id ~ '^cof:[^:]+$' and jsonb_typeof(v) = 'array' on conflict (id) do update set payload = jsonb_set(public.appexx_store.payload, '{lista}',
    coalesce(public.appexx_store.payload->'lista','[]') || coalesce((select jsonb_agg(x) from jsonb_array_elements(excluded.payload->'lista') x where ax.item(public.appexx_store.payload->'lista', x->>'id') is null), '[]'));
delete from public.appexx_store where id ~ '^cof:[^:]+$';
-- senhas que o cliente tinha digitado no portal também vão para o cofre
do $$ declare l record; begin
  for l in select s.id, split_part(s.id,':',2) emp, c->>'id' cli, r.key rede, a from public.appexx_store s, jsonb_array_elements(case when jsonb_typeof(s.payload->'clientes') = 'array' then s.payload->'clientes' else '[]'::jsonb end) c,
      jsonb_each(case when jsonb_typeof(c->'contasSociais') = 'object' then c->'contasSociais' else '{}'::jsonb end) r, jsonb_array_elements(case when jsonb_typeof(r.value) = 'array' then r.value else '[]'::jsonb end) a
      where s.id like 'emp:%' and a ? 'senha' loop
    insert into public.appexx_store(id, payload, atualizado_em) values ('cof:' || l.emp || ':' || l.cli, jsonb_build_object('lista', jsonb_build_array(jsonb_build_object('id', l.a->>'id', 'servico', initcap(l.rede) || ' · ' || coalesce(l.a->>'nome',''), 'usuario', coalesce(l.a->>'login',''), 'senhaObf', l.a->>'senha'))), now())
      on conflict (id) do update set payload = jsonb_set(public.appexx_store.payload, '{lista}', coalesce(public.appexx_store.payload->'lista','[]') || (excluded.payload->'lista'));
  end loop;
  update public.appexx_store s set payload = jsonb_set(payload, '{clientes}', (select jsonb_agg(case when jsonb_typeof(c->'contasSociais') = 'object' then jsonb_set(c, '{contasSociais}', coalesce((select jsonb_object_agg(k, case when jsonb_typeof(v) = 'array' then coalesce((select jsonb_agg(a - 'senha' - 'login') from jsonb_array_elements(v) a), '[]') else '[]'::jsonb end) from jsonb_each(c->'contasSociais') z(k,v)), '{}')) else c end order by o)
    from jsonb_array_elements(payload->'clientes') with ordinality q(c,o))) where id like 'emp:%' and jsonb_path_exists(payload, '$.clientes[*].contasSociais.*[*].senha');
end $$;
commit;
notify pgrst, 'reload schema';

-- Seu acesso: troque o e-mail abaixo e abra o endereço que aparecer no resultado (vale 7 dias, uma vez só).
select 'https://apexx-mocha.vercel.app/#convite=' || ax.convidar('admin','','','SEU-EMAIL-AQUI@exemplo.com','Apexx') as "Abra este endereço para criar sua senha";
