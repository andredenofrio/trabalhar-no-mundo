# Gates: Região de custo mediano

OWNS: docs/regioes.md

Scope: critério comum de região de custo mediano nos três países e a região escolhida na China e nos EUA (pendência 3), levantados com fontes abertas para o André decidir

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.4.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=07f1ad7ae4f47e162c079c8cf2efcb459213dd4defb24e31ca5c2d1a1763f3b2; exit=0; EXPECT=matched; output-sha256=097fb368934c6b28d38651b6fa47d288d1f5baf5293ebdab845999e9269d5844; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every recorte names a defined region, and each median-cost region states its selection criterion
  CHECK: node tools/check.mjs recortes
  EXPECT: RECORTES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=51d5cd571722cbb94cd7a7e90ee52dcabed70d6206c7987e04577fd60254d297; exit=0; EXPECT=matched; output-sha256=b8d263772a9e7de07eddba3bcfb648862a467006f53827dcb2a2e5b3ab0e4365; output-bytes=12; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: docs/regioes.md shows, for each country, every candidate criterion with opened links, access dates and data type, and where the chosen region falls
  EVIDENCE: revisão manual do driver em 12/11/2026, commit 6a2ec47: seções Brasil (Critérios e regiões), Estados Unidos (Condado mediano, Onde Nova York fica) e China (Resultado, com colunas Fonte, Consulta e Tipo de dado, e percentis de Xangai e Zhengzhou), mais a primeira rodada com critérios de custo nos três países e a tabela de comparabilidade; tentativa de refutar: os links cidade a cidade ficam nas tabelas da pasta de rascunho (fora do repositório), e 5 valores chineses não foram reabertos (ressalva escrita na seção); os links de cada critério estão no documento, então o critério se sustenta com essa ressalva

- [x] G3: André chose the criterion and the regions, recorded as an amendment in PLAN.md
  EVIDENCE: André, 12/11/2026: critério renda por pessoa (E23), mediana ponderada entre todas as cidades (E24), renda média com Capivari e Tarrant County (E26, resposta "Sim"), Zhengzhou na China (E31, resposta "s"); emendas na tabela do PLAN.md, contrato rev 33
