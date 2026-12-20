# Gates: Três lugares no contrato

OWNS: data/regioes/**, docs/lugares-rico-pobre-rural.md

Scope: Palhoça, Nantong e Baltimore County como o sexto tipo de lugar, cidade de renda média-alta, escolhidos no percentil 73 de renda pelas tabelas completas de cada país e registrados no contrato e nas conferências (E108)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.1.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: every country has six places, one per type, the new type included
  CHECK: node tools/check.mjs lugares-completos
  EXPECT: LUGARES COMPLETOS OK
  EVIDENCE: pending

- [ ] G2: the middle-high income place of each country sits at the 73rd income percentile of its full table
  CHECK: node tools/check.mjs percentis
  EXPECT: PERCENTIS OK
  EVIDENCE: pending

- [ ] G3: an independent reread confirms the three choices against the full tables and the written rule
  EVIDENCE: pending
