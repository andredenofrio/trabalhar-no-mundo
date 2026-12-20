# Gates: Monte sua família integration

Scope: integrate children 1.4.1, 1.4.2, 1.4.3, 1.4.4 into one verified result

- [x] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.4.1.md .unlazy/dwwf-f1/gates/leaf-1.4.2.md .unlazy/dwwf-f1/gates/leaf-1.4.3.md .unlazy/dwwf-f1/gates/leaf-1.4.4.md
  EXPECT: ALL MET
  EVIDENCE: automatic-evidence=v1; definition-sha256=fede8961ce7a2a51c123983c6e7786ab89156d83c0603bd357ed9a3c97f7e751; exit=0; EXPECT=matched; output-sha256=47f1f22a5a107e306bc981ae4f2ae803b2581d772056c67221634c9ae9c04817; output-bytes=14893; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] N2: today's outputs still rebuild byte for byte after the new family tables
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca283cd23156bd72486bc4f1e9bca7be82d3b136d735f01bccc3323cc651da3d; exit=0; EXPECT=matched; output-sha256=f7ee74d107dded436eb6393eeb5cb4e466ffedc1174dbeca833160ac963235b3; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
