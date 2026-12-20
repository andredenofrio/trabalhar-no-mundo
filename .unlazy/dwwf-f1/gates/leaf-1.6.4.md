# Gates: Sexto tipo no questionário e no método

OWNS: src/site/**, site/**, deploy/**, supabase/**

Scope: o sexto tipo de lugar, cidade de renda média-alta, no questionário (escolha do lugar, números e envio ao banco), na página do método e no site público (E108)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.4.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: both pages link correctly and the method page shows every computed result, the new places included
  CHECK: node tools/check.mjs site
  EXPECT: SITE OK
  EVIDENCE: pending

- [ ] G2: both pages render at 390 px in light and dark without side scroll or script errors
  CHECK: node tools/check.mjs layout
  EXPECT: LAYOUT OK
  EVIDENCE: pending

- [ ] G3: on the public site, choosing the new place type shows the numbers of Palhoça, Nantong and Baltimore County and an answer sent reaches the bank with the new type
  EVIDENCE: pending

- [ ] G4: an independent reread confirms the numbers of the new type in the questionnaire and the method page against the tables
  EVIDENCE: pending
