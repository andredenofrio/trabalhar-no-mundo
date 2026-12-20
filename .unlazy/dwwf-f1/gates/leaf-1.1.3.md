# Gates: Salários e horas

OWNS: data/wages.csv, docs/salarios.md, data/fontes_salarios.csv, data/buscas_salarios.csv, src/salarios/**

Scope: salário líquido por hora de referência e horas efetivas por recorte, com descontos do trabalhador explícitos

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cebaa670513d09effa0a462e737d43029afccf9363bdaa347803684a50cb5bea; exit=0; EXPECT=matched; output-sha256=57248e5a34d503265f82520402ed8914b75eeb58c50abcb34b06b2a5f44f5607; output-bytes=555; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every recorte has a reference wage for each case (one adult; family with 1 or 2 workers) whose net and hourly values reconcile
  CHECK: node tools/check.mjs wages
  EXPECT: WAGES OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=e3d673285ec5567569a61e869abcd6c24d156dd82c9579a6f6ed0985ee71bd19; exit=0; EXPECT=matched; output-sha256=8d2f8b61c1a0cc936cc9100d143562afc1f241a073832bd1054243952d7ab3f7; output-bytes=9; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: docs/salarios.md states for each country whether the wage is a median or a mean and which hours it uses
  EVIDENCE: docs/salarios.md, seção "Média ou mediana, e quais horas", conferida em 19/11/2026: Brasil, mediana da RAIS 2025 dos empregos com carteira e dos estatutários de 40 a 44 horas (E58, E83), 42,75 horas efetivas de tempo integral pelos microdados da PNAD 2025 (E77); EUA, mediana da ACS de quem trabalhou em tempo integral o ano todo, 41,9 horas efetivas da CPS; China, média (não há mediana publicada), não privadas e privadas com 38,5% de peso das privadas (E75), 48,6 horas efetivas nas empresas e 40 da lei

- [x] G3: every finding of docs/revisao-1.1.md that touches this task (S1 a S11) is fixed in this task's files or answered by André and recorded as an amendment, after the reopening of E68
  EVIDENCE: conferência do driver em 19/11/2026 contra a coluna de situação de docs/revisao-1.1.md e as emendas do PLAN.md: S1: decidido (E75) e aplicado: média das não privadas e das privadas, com 38,5% de peso das pr; S2: decidido (E76) e aplicado: salário das privadas de Linyi; S3: decidido (E83, por delegação) e aplicado: mediana com carteira e estatutários; Belo Horizo; S4: decidido (E77) e aplicado: 43,05 horas de quem tem carteira e trabalha em tempo integral, ; S5: decidido (E78) e aplicado: crédito por filho reembolsável, EITC e créditos estaduais do me; S6: corrigido; S7: decidido (E79) e aplicado: Zhengzhou e Hengshui com o salário de 2025; Linyi pelo crescime; S8: limite escrito (docs/salarios.md e PRD); S9: limite escrito (docs/salarios.md); S10: corrigido no plano de saúde; o crédito por creche virou limite escrito (docs/salarios.md); S11: limite escrito (docs/salarios.md). Decisões nas emendas E75 a E79 e E83 (por delegação do André); limites escritos em docs/salarios.md e no PRD
