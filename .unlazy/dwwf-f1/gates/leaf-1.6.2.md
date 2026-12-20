# Gates: Cesta dos três lugares

OWNS: data/basket.csv, data/precos_cesta.csv, data/fontes_cesta.csv, data/buscas_cesta.csv, src/cesta/**, docs/cesta.md, data/fontes.csv, data/observacoes.csv, data/buscas.csv, data/indicador_pais.csv, data/brutos/**

Scope: a cesta inteira de Palhoça, Nantong e Baltimore County, item por item, com fonte, pelas mesmas regras dos outros lugares, sem mudar a cesta dos 15 lugares de hoje (E108)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.2.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: the source inventory covers every required indicator in the three new places
  CHECK: node tools/check.mjs inventory
  EXPECT: INVENTORY OK
  EVIDENCE: pending

- [ ] G2: the basket covers every item in the three new places and every number traces to a source
  CHECK: node tools/check.mjs basket
  EXPECT: BASKET OK
  EVIDENCE: pending

- [ ] G3: an independent reread rechecks a sample of prices of each new place against the cited pages
  EVIDENCE: pending
