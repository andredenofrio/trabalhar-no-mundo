# Gates: Lugar de cada fonte e percentis refeitos

OWNS: data/regioes/**, data/lugar_das_fontes.csv, tools/check.mjs, data/dictionary.csv, docs/estrutura-dados.md

Scope: o resto do achado F2 da revisão crítica (E95): as tabelas completas da fila dos lugares no repositório, com a checagem refazendo os percentis dos 15 lugares, e o lugar que cada fonte cobre numa tabela própria, com a checagem barrando fonte de outro lugar sem aviso

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.8.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=693fde64fa912103fad644e152855700dbce2af188d42c0c55c8fb731da15407; exit=0; EXPECT=matched; output-sha256=0f807a97a4a41ebabca16f2fb0c4be64e0c13c6ce67924cd6200c73a60d40c98; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the check rebuilds every place's ranking from the full tables in the repository and confirms its value, its cumulative range and the rule that picked it
  CHECK: node tools/check.mjs percentis
  EXPECT: PERCENTIS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=9d1b0e73c6cf7dbf2f1e501291a18f6fec25c83b18701197d1f0fd6d8b8e8383; exit=0; EXPECT=matched; output-sha256=63a32b57d600060529bb956572f792d1cd9390f14142dea82e7586fa3eb0cbde; output-bytes=13; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: every source has the place it covers, and no row uses a source from another place without saying so in its limits
  CHECK: node tools/check.mjs fontes-lugar
  EXPECT: FONTES-LUGAR OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=588b4d5b5832e6999599f3e2383f20a43e5b4371702c00fcc611e27cef756ab1; exit=0; EXPECT=matched; output-sha256=554aa0fcd97f400e1058010ef4370f965943317a0d0448fa2e5c3fdcfb4e880f; output-bytes=27; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: an independent reread of a sample of sources confirms the place each one covers from the source itself, not from where it is used
  EVIDENCE: releitura independente em 19/11/2026 de uma amostra de 60 fontes (20 por país: 6 nacionais, 5 de outro lugar e 9 dos lugares do projeto, sorteadas com semente 118), contra a própria fonte: 58 páginas abertas, 58 classificações certas, nenhuma errada e 2 incertas, ambas da Fiesta Mart (a página não mostra a loja); as páginas de produto da Fiesta sem a loja passaram a Texas (US-MED;US-POBRE), e as do repolho ficaram em Houston pelo CEP 77023 lido na página em 12/11/2026. Antes, as três releituras por país (Brasil, China e EUA, 1.029 fontes) tinham deixado 16 dúvidas, resolvidas pelo texto da linha de preço; e a checagem achou 3 fontes chinesas nacionais presas a uma cidade (o regulamento do fundo de habitação, a taxa do 人民银行 e o calendário escolar nacional), corrigidas. Achados menores, fora desta tarefa: o link da tarifa da ARPE dá 404 (o ato é a Resolução ARPE 362) e a página da Fresha não mostra o preço de 35 dólares do título.
