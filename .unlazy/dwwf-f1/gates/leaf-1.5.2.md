# Gates: Propósito e enquadramento

OWNS: docs/proposito.md, src/site/questionario.mjs, site/questionario.html, deploy/**

Scope: o objetivo do projeto e o que a pessoa deve sentir ao responder o questionário, explícitos na documentação, sem levar a "os EUA são melhores", sob a lente comunista (E104); a tela final perde o título do país que mais combina, e o redesenho dela fica descrito como desafio para quem continuar (E106)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.2.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=79e4af76a36aed53eb4a6556d8df581bef3691ff35b16ab96aa0328a62fbabc8; exit=0; EXPECT=matched; output-sha256=ba065b7939d12adb88974cabef5c794d1b7d805f8292f572fd7ae66b7b20f7be; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the final screen of the questionnaire no longer announces the country that best matches the answers, and both pages still pass the site and layout checks
  CHECK: node tools/check.mjs enquadramento
  EXPECT: ENQUADRAMENTO OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=d0f223cc9b277d6d0ed7a648f7c9bac5dcddbe21c4ffb55c80cd7d63d1338875; exit=0; EXPECT=matched; output-sha256=117080b4d5f0a0c80d176492f4466e42b95cab98c74ed645724786244ee4d531; output-bytes=17; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: an independent reread finds that the purpose document values the gains of Brazilian labor, shows what is missing here, never reads as "the United States is better", and states the final-screen challenge with true numbers
  EVIDENCE: duas releituras independentes por subagente em 20/12/2026 (scratchpad releitura_152.md e releitura_152b.md). A primeira reprovou com 16 achados, entre eles: o FGTS foi criado pela ditadura em 1966 e não é conquista do trabalhismo; o plano de saúde nos EUA exagerado; os 12% mais TR são a escolha do projeto e o Minha Casa, Minha Vida ficava escondido; o teto do fundo chinês e Xangai, onde a prestação pesa mais que em São Paulo (186 contra 173 horas); a jornada punha os EUA como modelo; a China só aparecia onde era melhor; a troca desigual sem fonte. Todos corrigidos. A segunda aprovou: as barras de pontos recalculadas nas 375 combinações (EUA 79,1% a 88,1%, China 48,8% a 61,9%, Brasil 18,5% a 25,2%), os números do painel (data/dwi.csv) e a citação de Hickel e outros (Global Environmental Change 73, 2022); os dois ajustes de redação que ela pediu (teto do SFH e estabilidade de quem tinha 10 anos de casa) foram feitos. O link para docs/alavancas.md espera a tarefa 1.5.6.

- [x] G3: o André aprovou o texto do propósito, ou as mudanças que ele pediu estão feitas
  QUEM: André, decisão
  EVIDENCE: 20/12/2026, no chat, à pergunta "Aprova o texto do propósito em docs/proposito.md?", o André respondeu "Só ajusta, por que a motivação é que eu faço parte do PCdoB de palhoça, então esse ajuste tem como intenção localizar mais o material e já deixar ele mais útil pra nossa realidade prática de partido aqui". O ajuste está feito: a seção "De onde vem e para quem é" e o uso local dos números de Palhoça na lista do que fica (E109); antes, ele tinha pedido que a tela final virasse desafio (E106), também feito.
