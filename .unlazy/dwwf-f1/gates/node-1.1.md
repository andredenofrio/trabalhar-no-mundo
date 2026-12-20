# Gates: Dados integration

Scope: integrate children 1.1.1, 1.1.2, 1.1.3, 1.1.4, 1.1.5, 1.1.6, 1.1.7 into one verified result

- [x] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.1.1.md .unlazy/dwwf-f1/gates/leaf-1.1.2.md .unlazy/dwwf-f1/gates/leaf-1.1.3.md .unlazy/dwwf-f1/gates/leaf-1.1.4.md .unlazy/dwwf-f1/gates/leaf-1.1.5.md .unlazy/dwwf-f1/gates/leaf-1.1.6.md .unlazy/dwwf-f1/gates/leaf-1.1.7.md .unlazy/dwwf-f1/gates/leaf-1.1.8.md
  EXPECT: ALL MET
  EVIDENCE: automatic-evidence=v1; definition-sha256=86ee725376ea8638d13f4238718be9b72d4699f4a6ff12c87f0e9b2c2396abb4; exit=0; EXPECT=matched; output-sha256=8810e75676504ab63984d49455a913cf2aa9b094899a80741742719426735492; output-bytes=20508; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] N2: basket and wages cover the same recortes and resolve every source id together
  CHECK: node tools/check.mjs inputs
  EXPECT: INPUTS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=8a977702747e5e4986843bc67e82649edfef39f51f479604b60f307835fffb74; exit=0; EXPECT=matched; output-sha256=11cfc6e0ea3880d6b82e8972681667bb29f625514026a71f768a59db360e086a; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
