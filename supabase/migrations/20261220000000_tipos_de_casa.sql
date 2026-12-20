-- Monte sua família no questionário do WWF (tarefa 1.4.4, emenda E98).
-- A casa deixa de ser uma de três famílias fixas e passa a ser um dos 45 tipos do montador, com o id
-- a<adultos>t<quantos trabalham>b<crianças de 0 a 2 anos>e<crianças de 6 a 11 anos>: 1 adulto que trabalha ou 2 adultos
-- com 1 ou os 2 trabalhando, e até 4 crianças. As respostas já gravadas mudam para o id do mesmo tipo de casa:
-- f2 (2 adultos que trabalham, 1 criança de 2 anos e 1 de 8) vira a2t2b1e1, f1 vira a2t1b1e1 e a1 (adulto sozinho)
-- vira a1t1b0e0. A creche só vale quando há criança de 0 a 2 anos.

alter table public.respostas drop constraint if exists respostas_familia_check;

update public.respostas
set familia = case familia when 'f2' then 'a2t2b1e1' when 'f1' then 'a2t1b1e1' when 'a1' then 'a1t1b0e0' end
where familia in ('f2', 'f1', 'a1');

alter table public.respostas add constraint respostas_familia_check check (
  case when familia ~ '^a(1t1|2t[12])b[0-4]e[0-4]$'
    then substr(familia, 6, 1)::integer + substr(familia, 8, 1)::integer <= 4
    else false end
);
alter table public.respostas add constraint respostas_creche_check check (not creche or substr(familia, 6, 1) <> '0');

comment on table public.respostas is 'Respostas do questionário do WWF enviadas com consentimento (E94, E98): tipo de casa, creche, tipo de cidade, pesos, resultado e data; sem nome, e-mail nem IP.';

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
  casa text;
begin
  if jsonb_typeof(p) is distinct from 'object' then
    raise exception 'resposta inválida';
  end if;
  casa := coalesce(p ->> 'familia', '');
  if casa !~ '^a(1t1|2t[12])b[0-4]e[0-4]$' then
    raise exception 'tipo de casa inválido';
  end if;
  if substr(casa, 6, 1)::integer + substr(casa, 8, 1)::integer > 4 then
    raise exception 'tipo de casa inválido';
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
    casa,
    coalesce((p ->> 'creche')::boolean, false) and substr(casa, 6, 1) <> '0',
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

revoke all on function public.enviar_resposta(jsonb) from public, anon, authenticated;
grant execute on function public.enviar_resposta(jsonb) to anon, authenticated;
