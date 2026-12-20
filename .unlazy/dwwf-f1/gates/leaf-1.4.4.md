# Gates: Montador no questionário

OWNS: src/site/questionario.mjs, src/site/comum.mjs, src/site/metodo.mjs, src/site/publicar.mjs, site/questionario.html, site/metodo.html, deploy/**, supabase/**

Scope: o questionário com o montador da casa (adultos, quem trabalha, crianças por faixa e creche), os números do tipo montado em cada pergunta, a tabela dos tipos na página do método, o banco aceitando os tipos novos e o site público republicado (E98)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.4.4.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=957a7caf630342f06009d10cdabe03b56a9dc5175edf00c315b614049be84ea6; exit=0; EXPECT=matched; output-sha256=80c06d27ff9f4858c4fcc89d101843650cc49e803a5b505ebddfc1757a7a57f8; output-bytes=652; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: both pages link correctly and the method page shows every computed result
  CHECK: node tools/check.mjs site
  EXPECT: SITE OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b158d4145f02da780626a74ed93b1be001c6d90033da407f3c475f2af8ed907e; exit=0; EXPECT=matched; output-sha256=47bdc521f072bd749f4cacedb919a49abb1672b56a4d2d3ff11f36922a71e69f; output-bytes=8; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: both pages render at 390 px in light and dark without side scroll or script errors
  CHECK: node tools/check.mjs layout
  EXPECT: LAYOUT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ef73839cd448438fcf7c80bac297f6fe3d1186cc33e66cd6aee57cdd8bd1a145; exit=0; EXPECT=matched; output-sha256=5628df51edd8cb8124134c9d65c41680c3ff63e50d02421cbefa7081f4481912; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: on the public site at 390 px, three different families built with the counters (one of them a single adult with three children) show in each question the numbers of out/familias_horas.csv and out/familias_cesta.csv, and an answer sent reaches the bank with the new family type
  EVIDENCE: 20/12/2026, site público https://trabalhar-no-mundo-mocha.vercel.app (projeto recriado na conta pessoal do André no Vercel; as três páginas publicadas iguais byte a byte a deploy/), navegador de teste a 390 × 844, casas montadas pelos botões: 1 adulto com 1 criança de 0 a 2 e 2 de 6 a 11, com creche, cidade do meio (18 de 18 números de comida, transporte, água, creche, parte do salário e horas que sobram iguais às tabelas); 2 adultos com 1 trabalhando e 4 crianças, cidade rica (15 de 15, e a creche, sem marcar, mostra o custo com creche vezes 1,05: 110, 62 e 96 h); 2 adultos que trabalham sem filhos, lugar no campo (15 de 15); sem rolagem lateral nem erro de script. A resposta enviada chegou ao banco como linha 9 (familia a2t2b0e0, versão e98, 34 pesos), a função das médias respondeu, e a linha foi apagada depois, com o OK do André. Os demais números de todas as perguntas vêm da releitura de G4, feita na mesma página.

- [x] G4: an independent reread confirms that the builder, its limits and what it leaves out are clear to a common person and that each number comes from the family tables
  EVIDENCE: duas releituras independentes por subagente em 20/12/2026 (scratchpad releitura_144.md e releitura_144b.md): 23.625 de 23.625 números das perguntas conferidos contra out/familias_cesta.csv e out/familias_horas.csv nas 375 combinações de casa, creche e tipo de lugar, mais 20.925 números do resultado e a tabela do método (135 de 135); as três famílias de hoje com os mesmos textos da página anterior (só 5 "10,0 h" viraram "10 h"). A primeira achou 1 erro (envio repetido de quem já tinha enviado pela página antiga) e 4 textos que confundiam (quartos e área da moradia, faixas que se combinam, "três tipos" no método, creche sem marcar); todos corrigidos, e a segunda releitura aprovou. A promessa de data para as faixas de 3 a 5 e de 12 a 17 anos saiu das páginas.
