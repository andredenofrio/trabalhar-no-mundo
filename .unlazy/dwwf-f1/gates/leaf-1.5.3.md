# Gates: Documentação para quem continua

OWNS: docs/continuar.md, docs/pendencias.md, docs/troca-desigual.md, LICENSE, README.md

Scope: quem pegar o projeto consegue entender, rodar e continuar sem o André e sem Claude Code: como refazer os números, o mapa do repositório, as lições que hoje estão só na máquina dele, as pendências abertas, a licença, o destino do site e do banco (E105) e a troca desigual como ponto a elaborar (E140)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.3.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: a fresh clone of the public repository, following only docs/continuar.md, rebuilds every output byte for byte
  EVIDENCE: pending

- [ ] G2: an independent reader without this project's context can say from the documents how to rebuild the numbers, what is still open and how to help
  EVIDENCE: pending

- [ ] G3: o André escolheu a licença do código e a dos dados e o destino do site e do banco
  QUEM: André, decisão
  EVIDENCE: pending
