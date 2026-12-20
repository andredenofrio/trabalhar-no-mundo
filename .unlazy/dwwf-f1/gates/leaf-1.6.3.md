# Gates: Salário e horas dos três lugares

OWNS: data/wages.csv, data/fontes_salarios.csv, data/buscas_salarios.csv, src/salarios/**, docs/salarios.md, src/familias/**, out/**, src/dlh/validacao.mjs

Scope: o salário líquido e as horas de Palhoça, Lishui e Butler County, para as famílias de hoje e os 45 tipos de casa, pelas mesmas contas, sem mudar os 15 lugares de hoje (E108, E110)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.6.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ab1644845daab74f523a622ae806bf96d1cc2e167217c47554d2a930df254cb1; exit=0; EXPECT=matched; output-sha256=c0bd8466d97d985cc11df1e6eb5a34605e0e4a99730a0bdb1cf99c00eacb5c40; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the wage table covers the three new places with cited sources
  CHECK: node tools/check.mjs wages
  EXPECT: WAGES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e3d673285ec5567569a61e869abcd6c24d156dd82c9579a6f6ed0985ee71bd19; exit=0; EXPECT=matched; output-sha256=8d2f8b61c1a0cc936cc9100d143562afc1f241a073832bd1054243952d7ab3f7; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the hours table covers every place, family and scenario and follows the formula
  CHECK: node tools/check.mjs dlh
  EXPECT: DLH OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5f60ee3ce472cccef1b095f25da19cae62b408fccb9008fad8e3e0f4b32b56b8; exit=0; EXPECT=matched; output-sha256=6971f477ec264b57ad512622d24746305ef190df11257b4a2006926d02a69153; output-bytes=7; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: the family hours table covers the 18 places and rebuilds the three family tables byte for byte
  CHECK: node tools/check.mjs familias-horas
  EXPECT: FAMILIAS-HORAS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=f93a2f689f4541c5dc480d2dd2eecf349137bd951accb24b1dd65e1d7d0a26ad; exit=0; EXPECT=matched; output-sha256=6f90ec88364cdeded4894311db44f43b93a16973ff49724e5ad279a9a84132a7; output-bytes=30; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G4: today's outputs still rebuild byte for byte
  CHECK: node tools/check.mjs repro
  EXPECT: REPRO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ca283cd23156bd72486bc4f1e9bca7be82d3b136d735f01bccc3323cc651da3d; exit=0; EXPECT=matched; output-sha256=f7ee74d107dded436eb6393eeb5cb4e466ffedc1174dbeca833160ac963235b3; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G5: an independent reread rechecks the wages and a sample of hours of the three new places by hand
  EVIDENCE: 20/12/2026, subagente revisor sem o contexto do autor (roteiros em scratchpad/revisor163/): refez à mão as 15 linhas novas de data/wages.csv (RAIS do Sul recalculada, 2.741,51 com 50.604 vínculos; Butler 21,1706%, 9,5906% e 17,3752%; Lishui 10.296,96 元 e 16,2869%, 15,50% e 15,8499%), conferiu as regras contra as cópias salvas (PA-40 SP, 3,07%, 1% e US$ 52 dos orçamentos de Butler, 0,07%, crédito de 10% do EITC, bases de Zhejiang e de 丽水), 12 linhas de horas (6 de out/dlh.csv e 6 de out/familias_horas.csv), 3 tipos de casa de Butler e as 5 linhas novas de src/familias/dados/observacoes.csv; os 15 lugares de antes idênticos ao último commit. Achados, todos corrigidos e conferidos pelo Claude: margem do aluguel de 3 quartos de Butler (± 248, não ± 48); direção do limite das privadas de 丽水 (o salário pode estar alto, não baixo) em docs/salarios.md e impostos_cn.mjs; cn-zj-pjgz-2024 entra nas fontes das linhas de Lishui; cópia local da fonte cn-lishui-gjj-jishu-2025; comentário do imposto municipal como suposição; textos velhos de novos_lugares_2025.md; Palhoça na tabela da RAIS, Pensilvânia e Lishui em docs/salarios.md, e o limite da RAIS pelo município do estabelecimento. Depois: wages, dlh, familias-*, fontes-lugar e 80 testes OK, sem mudar nenhum número.
