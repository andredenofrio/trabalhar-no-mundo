# Gates: Painel

OWNS: data/dwi.csv, data/observacoes_dwi.csv, data/fontes_dwi.csv, data/buscas_dwi.csv

Scope: seis dimensões com pelo menos dois indicadores cada, os três países em cada indicador e lacunas declaradas

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.2.2.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=08a0622743dff852ab64e23b057304c77f1089a354f6d75606aa5ee97edd9ad1; exit=0; EXPECT=matched; output-sha256=48630b7361dd44ee870917b12c3d19b9d7bdea738aaca16bb04d4cab83b772d2; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every dimension has two or more indicators covering all three countries, without an aggregate score
  CHECK: node tools/check.mjs dwi
  EXPECT: DWI OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=38dbc818dd4eb43c4190c428888b1316c3f8a653811c5ff31e9db3f1865ab619; exit=0; EXPECT=matched; output-sha256=3910352cb62a8f652bd9f914ca1d9ef8f07fa0ba9d20c8f84430d94618aa16ca; output-bytes=7; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
