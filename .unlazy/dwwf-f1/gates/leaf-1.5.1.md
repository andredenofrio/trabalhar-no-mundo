# Gates: Repositório público limpo

OWNS: README.md

Scope: o projeto inteiro num repositório público novo na conta pessoal do André no GitHub, andredenofrio/trabalhar-no-mundo, começando de um commit só, sem o nome nem o e-mail da empresa onde ele trabalha (E105)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.1.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=4a8ff66543564afdd6935e90dba0c052896fd26fe6595d22ccacde397e629874; exit=0; EXPECT=matched; output-sha256=48630b7361dd44ee870917b12c3d19b9d7bdea738aaca16bb04d4cab83b772d2; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the public repository holds the project with no file and no published commit that names the company or uses its e-mail
  CHECK: node tools/check.mjs repo-limpo
  EXPECT: REPO-LIMPO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=730cdaa06db60c6e6af35981c04df6a8447ad50306d06d2d55a972c99b5a94b5; exit=0; EXPECT=matched; output-sha256=395e783310f8752902106765a0f61308f539f9f131450e303bde70f65498e364; output-bytes=24; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
