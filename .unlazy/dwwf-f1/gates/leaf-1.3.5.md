# Gates: Monte sua família, estudo de análogos

OWNS: docs/familia-analogos.md

Scope: estudo das ferramentas que deixam a pessoa montar a própria família, com uma recomendação para o seletor do questionário do WWF que caiba na cesta (E97)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.3.5.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=c17f104c1f990293d345f6cefdb84b29bf90515b97891bb20b04964ffbabdc39; exit=0; EXPECT=matched; output-sha256=c0fdc55a1ce6cda6eda50515bba9716cde8d27840e4b286a271972e60da1e075; output-bytes=526; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the study compares at least 8 analog tools, each with an open link, what family it lets people build, how its cost changes with the family and how its interface works, and ends with a recommendation that states what the WWF basket must compute per person to support it
  EVIDENCE: docs/familia-analogos.md, 19/11/2026: 22 ferramentas comparadas em três tabelas (salário digno e orçamento mínimo: MIT, EPI, Self-Sufficiency, MIS, MESL, ALICE, WageIndicator, Anker; benefício, imposto e saúde: entitledto, Turn2us, Better Off, KFF, Bolsa Família, imposto de renda do Brasil e da China; custo de vida: Numbeo, Livingcost, DIEESE, 育娲, USDA, ONS, Pew), cada uma com o link aberto, o que a pessoa monta, como o custo muda com a família e a interface, e o levantamento completo no anexo, com o trecho de cada resposta. O estudo termina com a recomendação (montador por faixas de idade, até 2 adultos e 4 crianças em 4 faixas, quem trabalha e creche, em duas etapas) e a tabela do que a cesta precisa calcular por pessoa, parte a parte, com o que já existe e o que falta.
