# Gates: Documentação para quem continua

OWNS: docs/continuar.md, docs/pendencias.md, docs/troca-desigual.md, LICENSE, README.md, docs/pesquisas/**, docs/prompt-nova-sessao.md, package.json, .gitattributes, docs/pesquisa-de-campo-palhoca.md, docs/LICENCA-CC-BY-SA-4.0.txt, docs/relatorio.md, docs/proposito.md, docs/cesta.md, tools/check.mjs, src/cesta/build.mjs, src/dlh/painel.test.mjs, src/alavancas/contas.mjs, src/alavancas/explica.mjs, src/cidades/tela.js, site/**, deploy/**, src/site/publicar.mjs, src/site/questionario.mjs, supabase/publico.json

Scope: quem pegar o projeto consegue entender, rodar e continuar sem o André e sem Claude Code: como refazer os números, o mapa do repositório, as lições que hoje estão só na máquina dele, as pendências abertas, a licença, o destino do site e do banco (E105) e a troca desigual como ponto a elaborar (E140)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=04669dbc27f37b7408289b04123ebaab9937d371c495480140afa694a30743d5; exit=0; EXPECT=matched; output-sha256=ebfc853de8c317cf34cf87dfc524411f6889e011a61cead2cc5498550e58ce93; output-bytes=510; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: a fresh clone of the public repository, following only docs/continuar.md, rebuilds every output byte for byte
  EVIDENCE: 22/12/2026, clone novo de https://github.com/andredenofrio/trabalhar-no-mundo no commit c8995b1, com a troca de fim de linha do Git do Windows ligada (core.autocrlf=true): `npm run refazer` terminou em 59 segundos e `git status` não mostrou diferença; 168 testes e as 16 conferências passaram.

- [x] G2: an independent reader without this project's context can say from the documents how to rebuild the numbers, what is still open and how to help
  EVIDENCE: 21/12/2026, subagente leitor que só recebeu uma cópia limpa do repositório, em duas rodadas e em dois papéis (militante sem formação técnica e programador). Primeira: refez tudo sem diferença, seguiu três receitas e achou 17 pontos, entre eles a falta de licença, a receita de fonte nova incompleta, o relatório com 15 das 18 cidades e a falta de uma lista para a pesquisa de campo. Segunda, sobre as correções: 14 resolvidos e 3 pela metade, a receita de fonte nova feita de ponta a ponta com dois preços de loja, as três linhas novas do relatório iguais a out/dlh.csv, e a resposta "Sim" à pergunta se alguém consegue continuar sem falar com o autor; os 10 pontos menores que sobraram foram tratados pelo Claude, menos dois que são do André (que preço entra quando as lojas diferem e o nome de um repositório antigo no histórico do git) e um arquivo antigo que ficou, com aviso. A troca desigual (E140) foi lida contra o artigo de 2024: 826, 906 e 80 bilhões de horas, 369 milhões de pessoas e 87% a 95% conferem.

- [x] G3: o André escolheu a licença do código e a dos dados e o destino do site e do banco
  QUEM: André, decisão
  PERGUNTA: O que fazer com o envio das respostas do questionário?
  CONTEXTO: A licença já foi escolhida. O site é uma pasta de páginas prontas e pode ficar na sua conta pessoal do Vercel sem cuidado nenhum. O banco que guarda as respostas do questionário desliga sozinho depois de uma semana sem uso, e aí o envio falha até alguém religar.
  OPÇÃO: Desligar o envio — o questionário continua inteiro, só não manda as respostas nem mostra a média dos outros
  OPÇÃO: Deixar como está — o envio funciona enquanto o banco estiver ligado, e alguém precisa religar
  RECOMENDO: Desligar o envio — ninguém precisa cuidar de nada, e o guia ensina a religar com um banco próprio
  EVIDENCE: 21/12/2026, licença: "Livre, e segue livre" (CC BY-SA 4.0 e GPL 3, E148). 22/12/2026, site e banco: "Desligar", à pergunta "Desligo o envio das respostas do questionário?"; o site segue na conta pessoal dele no Vercel e o envio fica desligado (E150). O questionário respondido até o fim no navegador, a 390 e a 1280 px, não faz nenhum pedido a outro endereço.
