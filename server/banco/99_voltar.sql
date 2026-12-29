-- Apexx · VOLTAR ATRÁS. Reabre o banco como era antes do passo 2 e devolve o registro antigo das empresas.
begin;
insert into public.appexx_store(id, payload, atualizado_em)
  select id, payload, atualizado_em from ax.copia_fechamento where id = 'empresas' or id like 'contrato:%' on conflict (id) do nothing;
grant select, insert, update, delete on public.appexx_store to anon, authenticated;
drop policy if exists aberto_como_antes on public.appexx_store;
create policy aberto_como_antes on public.appexx_store for all to anon, authenticated using (true) with check (true);
commit;
select 'Banco reaberto como antes.' as resultado;
