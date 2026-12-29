-- Apexx · passo 2 de 2: FECHAR. Só depois de entrar com a senha nova e do robô já usar a chave própria.
begin;
do $$ begin
  if not exists (select 1 from ax.membros where papel = 'admin') then raise exception 'Pare: crie primeiro a sua senha pelo endereço do passo 1.'; end if;
end $$;
create table if not exists ax.copia_fechamento as select *, now() as copiado_em from public.appexx_store;
alter table ax.copia_fechamento enable row level security;
revoke all on ax.copia_fechamento from public, anon, authenticated;
do $$ declare p record; begin
  for p in select policyname from pg_policies where schemaname = 'public' and tablename = 'appexx_store' and policyname not in ('ax_ler','ax_criar','ax_mudar','ax_apagar') loop
    execute format('drop policy %I on public.appexx_store', p.policyname);
  end loop;
end $$;
alter table public.appexx_store enable row level security;
revoke all on public.appexx_store from anon, public;
delete from public.appexx_store where id = 'empresas' or id like 'contrato:%';
commit;
select 'Banco fechado. Visitante sem login não lê nem grava mais nada.' as resultado;
