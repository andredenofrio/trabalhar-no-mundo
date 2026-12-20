# Gates: Renda média-alta integration

Scope: integrate children 1.6.1, 1.6.2, 1.6.3, 1.6.4 into one verified result (E108)

- [ ] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.6.1.md .unlazy/dwwf-f1/gates/leaf-1.6.2.md .unlazy/dwwf-f1/gates/leaf-1.6.3.md .unlazy/dwwf-f1/gates/leaf-1.6.4.md
  EXPECT: ALL MET
  EVIDENCE: pending
