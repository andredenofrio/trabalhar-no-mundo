# Gates: Salário e horas dos três lugares

OWNS: data/wages.csv, data/fontes_salarios.csv, data/buscas_salarios.csv, src/salarios/**, docs/salarios.md, src/familias/**, out/**

Scope: o salário líquido e as horas de Palhoça, Nantong e Baltimore County, para as famílias de hoje e os 45 tipos de casa, pelas mesmas contas, sem mudar os 15 lugares de hoje (E108)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.3.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: the wage table covers the three new places with cited sources
  CHECK: node tools/check.mjs wages
  EXPECT: WAGES OK
  EVIDENCE: pending

- [ ] G2: the hours table covers every place, family and scenario and follows the formula
  CHECK: node tools/check.mjs dlh
  EXPECT: DLH OK
  EVIDENCE: pending

- [ ] G3: the family hours table covers the 18 places and rebuilds the three family tables byte for byte
  CHECK: node tools/check.mjs familias-horas
  EXPECT: FAMILIAS-HORAS OK
  EVIDENCE: pending

- [ ] G4: today's outputs still rebuild byte for byte
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: pending

- [ ] G5: an independent reread rechecks the wages and a sample of hours of the three new places by hand
  EVIDENCE: pending
