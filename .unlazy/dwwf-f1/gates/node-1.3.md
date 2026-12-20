# Gates: Publicação integration

Scope: integrate children 1.3.1, 1.3.2, 1.3.3 into one verified result

- [x] N1: every named direct child is reverified from its exact ledger
  CHECK: node tools/unlazy/scripts/gate-check.mjs --root . --cwd . --reverify --jobs 1 .unlazy/dwwf-f1/gates/leaf-1.3.1.md .unlazy/dwwf-f1/gates/leaf-1.3.2.md .unlazy/dwwf-f1/gates/leaf-1.3.3.md .unlazy/dwwf-f1/gates/leaf-1.3.4.md .unlazy/dwwf-f1/gates/leaf-1.3.5.md
  EXPECT: ALL MET
  EVIDENCE: automatic-evidence=v1; definition-sha256=b92f7504bb494f366029067fb5362ab023cfd56eb0860da34ff2ae53b521c413; exit=0; EXPECT=matched; output-sha256=021ef285762fb0f728311acad42e5754a44e6757f5ae30e77f6c32a65cb1a478; output-bytes=7881; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] N2: both pages link correctly and the method page shows every computed result
  CHECK: node tools/check.mjs site
  EXPECT: SITE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b158d4145f02da780626a74ed93b1be001c6d90033da407f3c475f2af8ed907e; exit=0; EXPECT=matched; output-sha256=47bdc521f072bd749f4cacedb919a49abb1672b56a4d2d3ff11f36922a71e69f; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] N3: both pages render at 390 px in light and dark without side scroll or script errors
  CHECK: node tools/check.mjs layout
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ef73839cd448438fcf7c80bac297f6fe3d1186cc33e66cd6aee57cdd8bd1a145; exit=0; EXPECT=matched; output-sha256=5628df51edd8cb8124134c9d65c41680c3ff63e50d02421cbefa7081f4481912; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
