-- Respostas do questionário do WWF (tarefa 1.3.4, emenda E94).
-- Guarda só o perfil (tipo de família, creche e tipo de cidade), os pesos, o resultado e a data do envio:
-- sem nome, e-mail nem IP. Ninguém de fora lê nem grava a tabela direto; a página usa só as duas funções abaixo:
-- enviar_resposta grava uma resposta conferida, e medias devolve as médias de um grupo, nunca as linhas.

create table public.respostas (
  id bigint generated always as identity primary key,
  criado_em date not null default current_date,
  versao text not null check (char_length(versao) between 1 and 20),
  familia text not null check (familia in ('f2', 'f1', 'a1')),
  creche boolean not null default false,
  tipo text not null check (tipo in ('maior_metropole', 'rico', 'mediana', 'pobre', 'rural')),
  pesos jsonb not null check (jsonb_typeof(pesos) = 'object'),
  resultado jsonb not null check (jsonb_typeof(resultado) = 'object')
);
comment on table public.respostas is 'Respostas do questionário do WWF enviadas com consentimento (E94): perfil, pesos, resultado e data; sem nome, e-mail nem IP.';

create index respostas_criado_em on public.respostas (criado_em);
create index respostas_grupo on public.respostas (familia, tipo);

alter table public.respostas enable row level security;
-- Sem política nenhuma: com a segurança por linha ligada, quem chega pela chave pública não lê nem grava a tabela.
revoke all on table public.respostas from anon, authenticated;

-- Grava uma resposta. Confere cada campo e guarda só o que a página manda de propósito.
create or replace function public.enviar_resposta(p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  k text;
  v jsonb;
  n integer := 0;
  pais text;
  x numeric;
begin
  if jsonb_typeof(p) is distinct from 'object' then
    raise exception 'resposta inválida';
  end if;
  if coalesce(p ->> 'familia', '') not in ('f2', 'f1', 'a1') then
    raise exception 'tipo de família inválido';
  end if;
  if coalesce(p ->> 'tipo', '') not in ('maior_metropole', 'rico', 'mediana', 'pobre', 'rural') then
    raise exception 'tipo de cidade inválido';
  end if;
  if jsonb_typeof(p -> 'creche') is not null and jsonb_typeof(p -> 'creche') <> 'boolean' then
    raise exception 'creche inválida';
  end if;
  if jsonb_typeof(p -> 'pesos') is distinct from 'object' then
    raise exception 'pesos inválidos';
  end if;
  for k, v in select e.key, e.value from jsonb_each(p -> 'pesos') e loop
    n := n + 1;
    if k !~ '^[a-z0-9_-]{1,60}$' or v not in ('0'::jsonb, '1'::jsonb, '2'::jsonb) then
      raise exception 'peso inválido';
    end if;
  end loop;
  if n = 0 or n > 60 then
    raise exception 'pesos inválidos';
  end if;
  if jsonb_typeof(p -> 'resultado') is distinct from 'object' then
    raise exception 'resultado inválido';
  end if;
  foreach pais in array array['BR', 'CN', 'US'] loop
    if jsonb_typeof(p -> 'resultado' -> pais) is distinct from 'number' then
      raise exception 'resultado inválido';
    end if;
    x := (p -> 'resultado' ->> pais)::numeric;
    if x < 0 or x > 1 then
      raise exception 'resultado inválido';
    end if;
  end loop;
  -- Teto por dia, para um envio em massa não encher o banco gratuito.
  if (select count(*) from public.respostas r where r.criado_em = current_date) >= 5000 then
    raise exception 'limite de envios do dia atingido';
  end if;
  insert into public.respostas (versao, familia, creche, tipo, pesos, resultado)
  values (
    left(coalesce(nullif(p ->> 'versao', ''), '?'), 20),
    p ->> 'familia',
    coalesce((p ->> 'creche')::boolean, false) and p ->> 'familia' <> 'a1',
    p ->> 'tipo',
    p -> 'pesos',
    jsonb_build_object(
      'BR', round((p -> 'resultado' ->> 'BR')::numeric, 4),
      'CN', round((p -> 'resultado' ->> 'CN')::numeric, 4),
      'US', round((p -> 'resultado' ->> 'US')::numeric, 4)
    )
  );
end;
$$;

-- Médias de um grupo: o tipo de família e o tipo de cidade entram só quando a página pede (null = todos).
-- Com menos de 5 respostas no grupo, devolve só a contagem, para nenhuma resposta aparecer sozinha.
create or replace function public.medias(p_familia text default null, p_tipo text default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with g as (
    select r.pesos, r.resultado
    from public.respostas r
    where (p_familia is null or r.familia = p_familia)
      and (p_tipo is null or r.tipo = p_tipo)
  ),
  c as (select count(*)::integer as n from g)
  select case
    when (select n from c) < 5 then jsonb_build_object('n', (select n from c))
    else jsonb_build_object(
      'n', (select n from c),
      'resultado', (
        select jsonb_build_object(
          'BR', round(avg((g.resultado ->> 'BR')::numeric), 4),
          'CN', round(avg((g.resultado ->> 'CN')::numeric), 4),
          'US', round(avg((g.resultado ->> 'US')::numeric), 4)
        ) from g
      ),
      'pesos', (
        select coalesce(jsonb_object_agg(t.k, t.m), '{}'::jsonb)
        from (
          select e.key as k, round(avg((e.value #>> '{}')::numeric), 3) as m
          from g, jsonb_each(g.pesos) e
          group by e.key
        ) t
      )
    )
  end;
$$;

revoke all on function public.enviar_resposta(jsonb) from public, anon, authenticated;
revoke all on function public.medias(text, text) from public, anon, authenticated;
grant execute on function public.enviar_resposta(jsonb) to anon, authenticated;
grant execute on function public.medias(text, text) to anon, authenticated;
