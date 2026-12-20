# Gates: Sexto tipo no questionário e no método

OWNS: src/site/**, site/**, deploy/**, supabase/**, src/ppp/auditoria.mjs, out/ppp_audit.csv

Scope: o sexto tipo de lugar, cidade de renda média-alta, no questionário (escolha do lugar, números e envio ao banco), na página do método e no site público (E108, E110)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.4.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ecc27d07da0ed496ad9c3457a420df71d6ca1dc92bc4e1d433f79d2e644adc18; exit=0; EXPECT=matched; output-sha256=cfc9a1a6fd338b23f166013a947720494f81e73667206c5edbbf4d19f15e4c07; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: both pages link correctly and the method page shows every computed result, the new places included
  CHECK: node tools/check.mjs site
  EXPECT: SITE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b158d4145f02da780626a74ed93b1be001c6d90033da407f3c475f2af8ed907e; exit=0; EXPECT=matched; output-sha256=47bdc521f072bd749f4cacedb919a49abb1672b56a4d2d3ff11f36922a71e69f; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: both pages render at 390 px in light and dark without side scroll or script errors
  CHECK: node tools/check.mjs layout
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ef73839cd448438fcf7c80bac297f6fe3d1186cc33e66cd6aee57cdd8bd1a145; exit=0; EXPECT=matched; output-sha256=5628df51edd8cb8124134c9d65c41680c3ff63e50d02421cbefa7081f4481912; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: on the public site, choosing the new place type shows the numbers of Palhoça, Lishui and Butler County and an answer sent reaches the bank with the new type
  EVIDENCE: 20/12/2026, com o OK do André ("Pode publicar"): migração 20261220010000_tipo_media_alta aplicada no Supabase pessoal (yywrjquhzaluopnteqar; regra respostas_tipo_check com media_alta conferida em pg_constraint); site publicado no Vercel pessoal e https://trabalhar-no-mundo-mocha.vercel.app/ igual byte a byte a deploy/index.html; no Chrome, o tipo "Uma cidade de renda média-alta" mostra Palhoça, Lishui e Butler County, e a pergunta 1 traz 14,4, 12,6 e 3,9 anos de salário; 34 respostas "um pouco" e envio com consentimento: a página contou 1 resposta no grupo do mesmo tipo de lugar, e o banco gravou id 10 (a2t2b1e1, media_alta, BR 0,199, CN 0,5948, US 0,8509); a resposta de teste foi apagada, o banco voltou a 0 respostas, e o estado do questionário no navegador foi limpo. Print da tela de resultado tirado no Chrome.

- [x] G4: an independent reread confirms the numbers of the new type in the questionnaire and the method page against the tables
  EVIDENCE: 20/12/2026, subagente revisor sem o contexto do autor: as duas páginas regeradas em memória iguais aos arquivos; no questionário, 8 combinações do tipo novo nos três países (355 comparações com out/familias_horas, out/familias_salarios e out/familias_cesta, nenhuma diferença), e a página aberta no navegador com a2t1b2e2 com creche; na página do método, mais de 40 números do tipo novo iguais a out/dlh.csv, data/wages.csv, contract/lugares.csv e data/basket.csv; os 5 tipos e os 15 lugares de antes idênticos ao último commit; âncoras e links conferidos. Achados, todos corrigidos e conferidos pelo Claude (E116): Butler County contado como Anker na comparação (agora acima em 7 de 8, abaixo em Capivari; MIT de 13% a 33% abaixo); 6 lugares dos EUA no MIT; 6 lugares por país no objetivo; o tipo novo no texto de abertura do questionário; a regra de escolha do tipo novo na seção Lugares (sem citar a militância); Lishui no texto do salário chinês; cinco níveis, não seis; H4 da PPC com 6 lugares; Palhoça na observação da moradia (E101); 温州 como Wenzhou. Depois: site, layout, ppp, validation, faq, dictionary, enquadramento e repro OK.
