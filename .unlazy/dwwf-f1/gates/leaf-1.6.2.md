# Gates: Cesta dos três lugares

OWNS: data/basket.csv, data/precos_cesta.csv, data/fontes_cesta.csv, data/buscas_cesta.csv, src/cesta/**, docs/cesta.md, data/fontes.csv, data/observacoes.csv, data/buscas.csv, data/indicador_pais.csv, data/brutos/**, data/lugar_das_fontes.csv

Scope: a cesta inteira de Palhoça, Lishui e Butler County, item por item, com fonte, pelas mesmas regras dos outros lugares, sem mudar a cesta dos 15 lugares de hoje (E108, E110)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.2.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=4d23e0a2b2490264736a1ebc37845f286b59407d898790ef29a3d4fdeb84ec85; exit=0; EXPECT=matched; output-sha256=b1a113faccebe6c403af3e7041b2756becccbfaf35e7eaf53ef111e99a74d319; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the source inventory covers every required indicator in the three new places
  CHECK: node tools/check.mjs inventory
  EXPECT: INVENTORY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=d996eefa206e63b67d730fa106f87deeb41bbcb3370c5d1deeca6cde9badb2e9; exit=0; EXPECT=matched; output-sha256=a861d224bbad21de454f707d2cb4bb5c33f82e8b71edd732cc75d738362d8473; output-bytes=22; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the basket covers every item in the three new places and every number traces to a source
  CHECK: node tools/check.mjs basket
  EXPECT: BASKET OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=d2d6e52ec883781149080d30c4cc80aaeeb57a8ee89ef85cb91864553c90310b; exit=0; EXPECT=matched; output-sha256=d88154112ce40606d940da71d8115abb31fbb02cf7d2895e72f283a8398c04cb; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: an independent reread rechecks a sample of prices of each new place against the cited pages
  EVIDENCE: 20/12/2026, subagente revisor sem o contexto de quem coletou: 27 valores sorteados (mulberry32, semente 20261220; 3 de comida, 2 de listas, 2 de insumos e 2 de observações por lugar) e dezenas de extras conferidos na página citada ou na cópia em brutos/, nenhum número diferente da página; linhas refeitas à mão (água, transporte, luz, aluguel e custos do dono em Palhoça; água, transporte, luz e custos do dono em Butler; água, transporte, luz, gás, condomínio e creche em Lishui); 15 lugares de antes idênticos ao último commit; rebuild byte a byte. Achados, todos conferidos e resolvidos pelo Claude (E115): E66 em Butler (lanche e futebol de Nova York); internet do provedor principal (Armstrong, US$ 34,95); carne de Palhoça (coxão de fora a R$ 43,90, conferido na página do Giassi); moradia de Palhoça só com apartamentos, pelo tipo de preço do FipeZAP, e anúncios relidos e guardados um a um (2.598 de 2 quartos, R$ 7.273,62, recalculado dos arquivos); corte de Lishui pelo 快剪 de Hangzhou, com o de Hangzhou no Backlog; linha de Butler nas cópias da ACS; frases de docs/cesta.md; nota de que as cópias em novos/ são o registro da coleta. Depois: basket, inventory, fontes-lugar, familias-*, site, repro e 133 testes OK.
