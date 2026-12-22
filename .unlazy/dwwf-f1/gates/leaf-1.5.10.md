# Gates: Salário-família e abono do PIS no salário

OWNS: src/salarios/**, src/familias/salarios.mjs, data/wages.csv, data/fontes_salarios.csv, data/lugar_das_fontes.csv, out/**, docs/salarios.md, docs/relatorio.md, docs/familias.md, docs/proposito.md

Scope: o salário líquido do Brasil soma o salário-família e o abono do PIS de quem ganha até o limite de cada um, e o terço de férias, que a RAIS já traz, entra uma vez só, com as tabelas, as páginas e os documentos em dia (E139, E141)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.10.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=bb327601b0ed244ca586dd4e136b54f91c902dc45014c834ca70bc5313892c8e; exit=0; EXPECT=matched; output-sha256=dfcd1e721a5f56baec78090ec051cea54688e6d494ab773a9c237d4af9289084; output-bytes=557; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: each benefit follows the 2025 limits and values, for both parents and for a single adult; nothing changes above the limits; the vacation third enters the year once; and the raise shown for Palhoça is the smallest that works
  CHECK: node --test src/salarios/impostos_br.test.mjs src/familias/salarios.test.mjs src/alavancas/contas.test.mjs
  EXPECT: fail 0
  EVIDENCE: automatic-evidence=v1; definition-sha256=e29068e7bfe2e1a2b800b6e60fe06b637abbd559d1f479bb5b146224b565bd81; exit=0; EXPECT=matched; output-sha256=4a3d5339da09cf334781462eaf9154dab8151484f9f0c1518ea0976f900c4b8a; output-bytes=3626; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the salaries and the hours follow from the new net pay, and one command rebuilds the tables byte by byte
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca283cd23156bd72486bc4f1e9bca7be82d3b136d735f01bccc3323cc651da3d; exit=0; EXPECT=matched; output-sha256=f7ee74d107dded436eb6393eeb5cb4e466ffedc1174dbeca833160ac963235b3; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: the sentences of the Palhoça page still match the numbers they depend on
  CHECK: node src/alavancas/pagina.mjs --check
  EXPECT: ALAVANCAS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=966c85fc53211720212d42d640faa9b971808dd2286f68a312915d9bc3e0374a; exit=0; EXPECT=matched; output-sha256=32157f773018c18dd42aa08da154125a95098eb6693c3f94b7841aea2a9271a5; output-bytes=13; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G4: compared with the tables before the change, only the six places of Brazil change, and only in pay, the transport paid within the 6% cap, the housing fund and what derives from them
  EVIDENCE: 21/12/2026, comparação linha a linha com a cópia tirada antes da mudança, refeita pelo revisor em Python: China e EUA iguais, fora a coluna nova beneficios_mensal, que é zero lá; no Brasil mudaram o salário, o FGTS e, em cinco cidades, a passagem dentro do teto de 6% com a reserva sobre ela, e as horas, a renda e a parte da renda que saem deles. Casa alugada, casal com 2 filhos e creche paga, em horas por mês, antes da E139 e agora: São Paulo 624 e 639; Belo Horizonte 547 e 560; Palhoça 591 e 579; Capivari 595 e 584; Itacoatiara 786 e 757; Bom Jardim 888 e 800.

- [x] G5: an independent reread confirms the rules, the sources, the new numbers and the sentences in the pages and documents
  EVIDENCE: 21/12/2026, subagente revisor sem o contexto do autor, em duas rodadas. Primeira: 11 achados, entre eles o terço de férias contado duas vezes (virou a E141) e a comparação com salários dignos distorcida pelos benefícios. Segunda, sobre as correções: 540 linhas de famílias, 18 de salários, 900 de horas por família e 90 de horas batem em Python sem o código do estudo; 8 achados menores, todos corrigidos pelo Claude, e os cinco valores novos da comparação (3.173, 5.530, 5.146, 3.871 e 3.522 reais) são os que o revisor calculou por fora. A explicação do valor da hora na página ficou com a sessão das cidades. O PRD mudou no projeto e no Claude Docs depois do sim do André ("Sim, atualizar").
