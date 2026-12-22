# Gates: Documentação para quem continua

OWNS: docs/continuar.md, docs/pendencias.md, docs/troca-desigual.md, LICENSE, README.md, docs/pesquisas/**, docs/prompt-nova-sessao.md, package.json, .gitattributes, docs/pesquisa-de-campo-palhoca.md, docs/LICENCA-CC-BY-SA-4.0.txt, docs/relatorio.md, docs/proposito.md, docs/cesta.md, tools/check.mjs, src/cesta/build.mjs, src/dlh/painel.test.mjs, src/alavancas/contas.mjs, src/alavancas/explica.mjs, src/cidades/tela.js, site/**, deploy/**

Scope: quem pegar o projeto consegue entender, rodar e continuar sem o André e sem Claude Code: como refazer os números, o mapa do repositório, as lições que hoje estão só na máquina dele, as pendências abertas, a licença, o destino do site e do banco (E105) e a troca desigual como ponto a elaborar (E140)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.3.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: a fresh clone of the public repository, following only docs/continuar.md, rebuilds every output byte for byte
  EVIDENCE: pending

- [x] G2: an independent reader without this project's context can say from the documents how to rebuild the numbers, what is still open and how to help
  EVIDENCE: 21/12/2026, subagente leitor que só recebeu uma cópia limpa do repositório, em duas rodadas e em dois papéis (militante sem formação técnica e programador). Primeira: refez tudo sem diferença, seguiu três receitas e achou 17 pontos, entre eles a falta de licença, a receita de fonte nova incompleta, o relatório com 15 das 18 cidades e a falta de uma lista para a pesquisa de campo. Segunda, sobre as correções: 14 resolvidos e 3 pela metade, a receita de fonte nova feita de ponta a ponta com dois preços de loja, as três linhas novas do relatório iguais a out/dlh.csv, e a resposta "Sim" à pergunta se alguém consegue continuar sem falar com o autor; os 10 pontos menores que sobraram foram tratados pelo Claude, menos dois que são do André (que preço entra quando as lojas diferem e o nome de um repositório antigo no histórico do git) e um arquivo antigo que ficou, com aviso. A troca desigual (E140) foi lida contra o artigo de 2024: 826, 906 e 80 bilhões de horas, 369 milhões de pessoas e 87% a 95% conferem.

- [ ] G3: o André escolheu a licença do código e a dos dados e o destino do site e do banco
  QUEM: André, decisão
  EVIDENCE: pending
