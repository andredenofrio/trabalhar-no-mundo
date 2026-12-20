# Gates: Renda média-alta integration

Scope: integrate children 1.6.1, 1.6.2, 1.6.3, 1.6.4 into one verified result (E108)

- [x] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.6.1.md .unlazy/dwwf-f1/gates/leaf-1.6.2.md .unlazy/dwwf-f1/gates/leaf-1.6.3.md .unlazy/dwwf-f1/gates/leaf-1.6.4.md
  EXPECT: ALL MET
  EVIDENCE: automatic-evidence=v1; definition-sha256=4120ee94a4244d2762da862f25625ad4bc8545b6d63cab5ef15d5eb9f2427002; exit=0; EXPECT=matched; output-sha256=9474678f308ebe44e7f514e0a11e51f4c8a35517cd39a6495e6346706eff2ef8; output-bytes=15784; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
