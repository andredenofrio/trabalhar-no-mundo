# Gates: Férias pagas fora das horas trabalhadas

OWNS: src/salarios/**, src/familias/salarios.mjs, src/cesta/montar.mjs, src/cesta/contas.mjs, data/wages.csv, data/basket.csv, data/fontes_salarios.csv, data/lugar_das_fontes.csv, data/dictionary.csv, out/**, docs/salarios.md, docs/relatorio.md, docs/metodologia.md, docs/cesta.md, docs/familias.md, docs/proposito.md

Scope: nos três países, as horas de trabalho do ano descontam as férias pagas a que a pessoa tem direito, pelo tempo no emprego, e a ida ao trabalho também, com as tabelas, as páginas e os documentos em dia (E135)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.9.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=055ebf43806b567c0193b694ee16ca41d6bd0bc968d7c6166cb83c0b5ff292f7; exit=0; EXPECT=matched; output-sha256=25572165d89605385056c046947b91d90e44ae9b922ec39bc55fd83facdca9f9; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the share of the year in paid vacation follows one rule in the three countries and matches the values computed by hand, the monthly hours and commuting trips drop by it, and the panel repeats the hours of the engine
  CHECK: node --test src/salarios/ferias.test.mjs src/cidades/caminho.test.mjs src/dlh/painel.test.mjs
  EXPECT: fail 0
  EVIDENCE: automatic-evidence=v1; definition-sha256=02728732096fa7503c911a420faec46d004b2ca0110e7556dee9a3bcfa0ee6aa; exit=0; EXPECT=matched; output-sha256=5dff7e0378b8cea259b71c6ac1e544221858b19582a340290836030d7cd2b57c; output-bytes=759; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the salaries, the hours of every variant and the three family tables follow from the new monthly hours, and one command rebuilds them byte by byte
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca283cd23156bd72486bc4f1e9bca7be82d3b136d735f01bccc3323cc651da3d; exit=0; EXPECT=matched; output-sha256=f7ee74d107dded436eb6393eeb5cb4e466ffedc1174dbeca833160ac963235b3; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: the family tables agree with the reference tables and are rebuilt byte by byte
  CHECK: node tools/check.mjs familias-horas
  EXPECT: FAMILIAS-HORAS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f93a2f689f4541c5dc480d2dd2eecf349137bd951accb24b1dd65e1d7d0a26ad; exit=0; EXPECT=matched; output-sha256=6f90ec88364cdeded4894311db44f43b93a16973ff49724e5ad279a9a84132a7; output-bytes=30; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G4: compared with the tables before the change, the hours drop only by the vacation share and by the commuting cost, and nothing else changes
  EVIDENCE: 21/12/2026, comparação linha a linha com a cópia tirada antes da mudança: em data/wages.csv (99 linhas) só mudaram as horas do mês, o salário por hora e as fontes; em data/basket.csv (9.192 linhas), só 54 de transporte e 147 da reserva sobre ele; em out/dlh.csv (275 linhas), o abatimento do fundo ficou igual e o custo caiu de 0,02% a 0,42%. Família de Palhoça, 2 salários, com creche, casa alugada: de 632,87 para 590,84 horas por mês; parte da renda, de 170,23% para 169,83%.

- [x] G5: an independent reread confirms the rule, the sources, the new numbers and the sentences in the pages and documents
  EVIDENCE: 21/12/2026, subagente revisor sem o contexto do autor: refez em Python a parte do ano dos três países, releu os quatro trimestres da PNAD (334.507 pessoas; 78,20% com 1 ano ou mais no emprego; 1,456% de férias na semana) e todas as linhas de salários, cesta, horas e famílias, sem desvio. 10 achados, resolvidos pelo Claude: horas velhas em data/dwi.csv (agora com teste, src/dlh/painel.test.mjs); a frase falsa de que os feriados já estavam nas horas dos EUA; as férias em dias soltos dos EUA, descontadas em parte duas vezes, agora como limite com tamanho; a regra dos EUA incompleta na página, que virou tabela; e textos do método, da história, dos salários e da China. Seguem como limite: o terço de férias pago a todos no salário do Brasil, os feriados dos EUA e o tratamento das férias nas 48,6 horas da China. O PRD mudou depois, com o sim do André, no projeto e no Claude Docs.
