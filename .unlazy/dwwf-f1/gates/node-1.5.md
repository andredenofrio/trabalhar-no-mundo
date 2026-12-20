# Gates: Abertura e passagem integration

Scope: integrate children 1.5.1, 1.5.2, 1.5.3, 1.5.4, 1.5.5, 1.5.6 into one verified result (E105)

- [ ] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.5.1.md .unlazy/dwwf-f1/gates/leaf-1.5.2.md .unlazy/dwwf-f1/gates/leaf-1.5.3.md .unlazy/dwwf-f1/gates/leaf-1.5.4.md .unlazy/dwwf-f1/gates/leaf-1.5.5.md .unlazy/dwwf-f1/gates/leaf-1.5.6.md
  EXPECT: ALL MET
  EVIDENCE: pending
