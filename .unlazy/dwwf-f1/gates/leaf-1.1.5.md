# Gates: Estrutura de dados

OWNS: docs/estrutura-dados.md

Scope: desenho das tabelas do levantamento (ficha por indicador e valores em formato longo, com lugares e fontes), seguindo o modelo de metadados dos ODS e o SDMX, validado pelo André antes do inventário

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.5.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca64e5c947aeb2ccbd46400b2b93500092212f02252276e4c8161b7c3741615e; exit=0; EXPECT=matched; output-sha256=c58222a4f34928d2cf8559a520629e5f2a0623734203c8f6f7fb41b1ababadb5; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: docs/estrutura-dados.md defines every table with every column, what one row is, and the reference each part follows
  EVIDENCE: revisado pelo driver em 12/11/2026: as 6 tabelas (indicadores, indicador_pais, lugares, fontes, observacoes, buscas) têm "uma linha é", todas as colunas descritas e a referência (modelo de metadados dos ODS, SDMX, GSBPM); refutação tentada: fontes não citava referência, corrigido antes de marcar

- [x] G3: the contract and the checker follow the approved structure and the document describes every column
  CHECK: node tools/check.mjs estrutura
  EXPECT: ESTRUTURA OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=29ecdfe9bbffb985a67046db79b9b5d0cfbc0c062a450ea7d4b8c48fe9d69fb3; exit=0; EXPECT=matched; output-sha256=541111b9164ba6ede2ddd7567a5264df2d5a48ada398c8a6bb7a13ae866ea7ec; output-bytes=13; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G4: every structure rule fails on a broken example and passes on a complete one
  CHECK: node tools/teste-estrutura.mjs
  EXPECT: TESTE ESTRUTURA OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=aac53a0aac075e8dc62064abd1e6c911f44bb8124af18fe50afb2aed5e48ae52; exit=0; EXPECT=matched; output-sha256=8d52294c4ef3166b519e3aa1faa1db141bb3b388465b68038ea0ab6d79a59492; output-bytes=19; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: André validated the structure before the inventory started
  EVIDENCE: André, 12/11/2026, revisão parte a parte (partes 1 a 7 respondidas uma por vez; mudanças nas partes 1, 4, 5 e 7 aplicadas no commit 8cc0469) e confirmação final "Aprovada" para a estrutura inteira; tabela da revisão em docs/estrutura-dados.md; emenda E27
