# Gates: Propósito e enquadramento

OWNS: docs/proposito.md, src/site/questionario.mjs, site/questionario.html, deploy/**

Scope: o objetivo do projeto e o que a pessoa deve sentir ao responder o questionário, explícitos na documentação e na tela final, sem levar a "os EUA são melhores", sob a lente comunista (E104)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.2.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: the final screen of the questionnaire no longer announces the country that best matches the answers, and both pages still pass the site and layout checks
  CHECK: node tools/check.mjs enquadramento
  EXPECT: ENQUADRAMENTO OK
  EVIDENCE: pending

- [ ] G2: an independent reread finds that the purpose document and the final screen value the gains of Brazilian labor, show what is missing here and never read as "the United States is better"
  EVIDENCE: pending

- [ ] G3: o André aprovou o texto do propósito e o da tela final, ou as mudanças que ele pediu estão feitas
  QUEM: André, decisão
  EVIDENCE: pending
