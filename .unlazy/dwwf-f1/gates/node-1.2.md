# Gates: Cálculo integration

Scope: integrate children 1.2.1, 1.2.2, 1.2.3 into one verified result

- [x] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.2.1.md .unlazy/dwwf-f1/gates/leaf-1.2.2.md .unlazy/dwwf-f1/gates/leaf-1.2.3.md
  EXPECT: ALL MET
  EVIDENCE: automatic-evidence=v1; definition-sha256=39cb3d2445c5c5d36bd253aa4f8c1b7f36adaffeb4803952ca43d6883985a2d0; exit=0; EXPECT=matched; output-sha256=0d4ea51ddbc1c18349a36e8a7b4cc07210a30450417b06840eb206cb06a17996; output-bytes=7876; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] N2: one build command regenerates every output table byte for byte
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca283cd23156bd72486bc4f1e9bca7be82d3b136d735f01bccc3323cc651da3d; exit=0; EXPECT=matched; output-sha256=f7ee74d107dded436eb6393eeb5cb4e466ffedc1174dbeca833160ac963235b3; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
