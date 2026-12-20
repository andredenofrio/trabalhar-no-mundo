# Gates: Três lugares no contrato

OWNS: data/regioes/**, docs/lugares-rico-pobre-rural.md

Scope: Palhoça, Lishui e Butler County como o sexto tipo de lugar, cidade de renda média-alta, escolhidos no percentil 73 de renda pelas tabelas completas de cada país e registrados no contrato e nas conferências (E108, E110)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.1.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=a8920f0131df97d7d4950d9bf71cd73e5c9c1f81dc8f58347396f7b763da2cb6; exit=0; EXPECT=matched; output-sha256=5dfc889396621386befba363a47786c4a701566ed6a025b18169240847e2aef6; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every country has six places, one per type, the new type included
  CHECK: node tools/check.mjs lugares-completos
  EXPECT: LUGARES COMPLETOS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ede97ad74e9dd8de13647b4790288a9d76baa7d1b7a1eb11ee286ed272c3fc2f; exit=0; EXPECT=matched; output-sha256=b5b4bcb90e2a4e40fb13a32a62542e3940936a60b1ff86f3a2a51adb3b3910ad; output-bytes=21; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the middle-high income place of each country sits at the 73rd income percentile of its full table
  CHECK: node tools/check.mjs percentis
  EXPECT: PERCENTIS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=9d1b0e73c6cf7dbf2f1e501291a18f6fec25c83b18701197d1f0fd6d8b8e8383; exit=0; EXPECT=matched; output-sha256=63a32b57d600060529bb956572f792d1cd9390f14142dea82e7586fa3eb0cbde; output-bytes=13; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: an independent reread confirms the three choices against the full tables and the written rule
  EVIDENCE: releitura independente por subagente em 20/12/2026 (scratchpad releitura_161.md, script fila161.mjs): refez as três filas sem usar tools/check.mjs; Palhoça (R$ 2.029,43, 222.598 habitantes, 72,6175 a 72,7271), Butler County (US$ 49.125, 197.254, 72,562 a 72,621) e Lishui (64.895 yuan, 170,11 万, 70,959 a 71,249) batem com contract/lugares.csv; a regra escolhe os dois pela borda ou pelo meio da faixa (EUA: Butler a 0,05 ponto, Washington County WI a 0,11; China: Lishui a 1,42, Zhenjiang a 1,56); conferiu na fonte aberta a ACS 2020-2024 (B19301 e B01003), o código rural-urbano 1 do USDA 2023 e o boletim de Lishui (253,9 万 × 67,0%). Corrigido o que ela achou: 95 das 156 cidades passam no filtro, não as 156, no documento e no contrato.
