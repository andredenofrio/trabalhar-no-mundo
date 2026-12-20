# Gates: Horas por composição

OWNS: src/familias/horas.mjs, src/familias/build.mjs, out/familias_horas.csv, data/dictionary.csv

Scope: as horas de trabalho de cada tipo de casa nos 15 lugares, pela mesma conta do motor, com um comando que refaz as três tabelas das famílias (E98), e as colunas das três tabelas no dicionário (E103)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.4.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=af51b6d12861041437a7a40d699ba8ff24731c4bf0b84164f1eb436edc8f787e; exit=0; EXPECT=matched; output-sha256=48630b7361dd44ee870917b12c3d19b9d7bdea738aaca16bb04d4cab83b772d2; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the hours table covers every family type, place, scenario and variant, its hours follow the formula, today's three families match out/dlh.csv, and one command rebuilds the three family tables byte for byte
  CHECK: node tools/check.mjs familias-horas
  EXPECT: FAMILIAS-HORAS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f93a2f689f4541c5dc480d2dd2eecf349137bd951accb24b1dd65e1d7d0a26ad; exit=0; EXPECT=matched; output-sha256=bb3d134bd18239dad7e6c1841b8ab952b50dc70abcc27d93b5385fbeb03917bf; output-bytes=30; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the column dictionary defines every column of the three family tables, as it does for every other data and output table
  CHECK: node tools/check.mjs dictionary
  EXPECT: DICTIONARY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=a32f33b3f872a5e8b85407728298f8aaa363d38038667e39777c89b268302d68; exit=0; EXPECT=matched; output-sha256=025dd0209eecf9d321b4d991da08c6b24db1b9cd3fbbad77f20d56782e9d217b; output-bytes=14; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
