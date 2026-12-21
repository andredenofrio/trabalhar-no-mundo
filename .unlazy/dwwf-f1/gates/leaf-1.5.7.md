# Gates: Condomínio e IPTU no aluguel do Brasil

OWNS: src/cesta/montar.mjs, src/cesta/aluguel.test.mjs, src/cesta/dados/fontes_extra.csv, data/basket.csv, data/fontes_cesta.csv, data/lugar_das_fontes.csv, out/**, src/site/**, site/**, deploy/**, docs/cesta.md, docs/metodologia.md, docs/familias.md

Scope: no Brasil, a variante de aluguel soma o condomínio e o IPTU, os mesmos da casa comprada, em todos os tipos de casa, com as tabelas, as páginas do método e do questionário e os documentos em dia (E122, E123)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.7.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f9096178303335c11a6af9a054b852175d1440d0fef490e39c6b0381ece87ae3; exit=0; EXPECT=matched; output-sha256=56cb15af194d5441c078fa757cd4f62b0178b6fa872bba2743a805cfcab0a8c8; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: in all 6 places of Brazil, the rent variant carries the same condominium and property tax as the bought home, for the reference family, the single adult and the 45 family types, and China and the US carry none
  CHECK: node --test src/cesta/aluguel.test.mjs
  EXPECT: fail 0
  EVIDENCE: automatic-evidence=v1; definition-sha256=eceeb28440a3e53457f14de5bcc48f9eafd39f221020f796ce1ba14e486cfa01; exit=0; EXPECT=matched; output-sha256=48e0c8c35b4a866d657df58ea72c796742c0f8c156bf021875687f2b8f157b70; output-bytes=496; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the hours of every variant follow from the basket and the salaries
  CHECK: node tools/check.mjs dlh
  EXPECT: DLH OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5f60ee3ce472cccef1b095f25da19cae62b408fccb9008fad8e3e0f4b32b56b8; exit=0; EXPECT=matched; output-sha256=6971f477ec264b57ad512622d24746305ef190df11257b4a2006926d02a69153; output-bytes=7; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: both pages link correctly and show every computed result
  CHECK: node tools/check.mjs site
  EXPECT: SITE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b158d4145f02da780626a74ed93b1be001c6d90033da407f3c475f2af8ed907e; exit=0; EXPECT=matched; output-sha256=47bdc521f072bd749f4cacedb919a49abb1672b56a4d2d3ff11f36922a71e69f; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G4: compared with the tables before the change, only the rent variant of Brazil and what derives from it changed
  EVIDENCE: 20/12/2026, comparação linha a linha com a cópia das tabelas feita antes da mudança: em data/basket.csv, out/dlh.csv, out/familias_cesta.csv e out/familias_horas.csv, toda linha que mudou é da variante aluguel de um lugar do Brasil (12, 30, 900 e 450 linhas trocadas, mais 12 linhas novas de condomínio e IPTU); data/wages.csv, out/familias_salarios.csv, out/validation.csv e data/precos_cesta.csv iguais; em out/ppp_audit.csv mudou só a H2, que compara comprar e alugar em São Paulo; em data/fontes_cesta.csv e data/lugar_das_fontes.csv entraram só as 2 fontes novas. Depois, a correção da marca de Black Friday (E49) mudou só o texto de aviso (coluna limites) de linhas de Outros e Lazer do Brasil: agora marca os 108 itens que a E49 registra, e não mais preços cheios cuja nota falava em promoção; nenhum valor mudou.

- [x] G5: an independent reread confirms the new rent numbers and the sentences about rent in the pages and documents
  EVIDENCE: 20/12/2026, subagente revisor sem o contexto do autor: refez em Python, só pelas tabelas, os 24 casos dos seis lugares e as 450 linhas de aluguel de out/familias_horas.csv (diferença máxima de 0,02 hora) e conferiu os 75 casos por lugar do questionário e as tabelas da página do método. Achados do aluguel, resolvidos pelo Claude: limite novo na página do método sobre o aluguel de Xangai sem a taxa do prédio e sobre Capivari, com aluguel de apartamentos de Campinas e condomínio zero; frase da PPC em docs/metodologia.md invertida (a casa comprada custa 46,1% menos do que a PPC indicaria), corrigida também no Claude Doc; 13 lugares, não 11, em docs/familias.md. Depois: 144 testes, repro, site, faq, layout e as outras conferências OK.
