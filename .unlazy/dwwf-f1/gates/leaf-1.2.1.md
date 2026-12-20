# Gates: Motor de horas

OWNS: src/build.mjs, src/dlh/**, out/dlh.csv, out/validation.csv

Scope: código que calcula horas, comprometimento e renda residual para cada recorte, família e cenário e compara com Anker e MIT

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.2.1.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e6c25c88ce21d997be90adef1257e0b0891fca73dfcb578c9f1c7d161afb9e7e; exit=0; EXPECT=matched; output-sha256=48630b7361dd44ee870917b12c3d19b9d7bdea738aaca16bb04d4cab83b772d2; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every dlh row reconciles with the basket and wage inputs
  CHECK: node tools/check.mjs dlh
  EXPECT: DLH OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5f60ee3ce472cccef1b095f25da19cae62b408fccb9008fad8e3e0f4b32b56b8; exit=0; EXPECT=matched; output-sha256=6971f477ec264b57ad512622d24746305ef190df11257b4a2006926d02a69153; output-bytes=7; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: every recorte compares with a published living wage and explains the gap
  CHECK: node tools/check.mjs validation
  EXPECT: VALIDATION OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca4fcdae49e74280a231b4a9e27dc64d60f0cb2b185bb8c6c271ba18dfb83b97; exit=0; EXPECT=matched; output-sha256=9b03b7227ee1d0d4398ecad6ece5a6c896d4a43dafb06fc481a70b2d5896ab39; output-bytes=14; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
