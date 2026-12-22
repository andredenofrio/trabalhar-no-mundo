# Guia para quem vai continuar

Este guia é para quem quer usar, conferir ou levar adiante o projeto. Não precisa conhecer quem fez nem usar o Claude Code. A primeira parte não pede programação.

**O projeto em uma frase:** quantas horas uma família precisa trabalhar por mês para pagar o básico, em 18 cidades do Brasil, da China e dos Estados Unidos.

- **Ver o resultado:** [o site](https://trabalhar-no-mundo-mocha.vercel.app). A página de entrada traz as horas; no menu ficam o questionário e o método.
- **Entender a intenção:** [proposito.md](proposito.md).
- **Ler as conclusões:** [relatorio.md](relatorio.md).
- **Ver o que falta:** [pendencias.md](pendencias.md).

## Como ajudar sem programar

| Você pode | Comece por |
|---|---|
| Conferir preços nos supermercados de Palhoça | [pesquisa-de-campo-palhoca.md](pesquisa-de-campo-palhoca.md), com a lista pronta |
| Revisar a estatística ou o método | [metodologia.md](metodologia.md) e "Revisão de fora", em [pendencias.md](pendencias.md) |
| Levar o material para uma conversa, um curso ou um vídeo | [alavancas.md](alavancas.md) e [troca-desigual.md](troca-desigual.md) |
| Apontar um erro ou dar uma ideia | [as conversas do projeto](https://github.com/andredenofrio/trabalhar-no-mundo/issues), com o número que está errado e a fonte certa. É preciso ter uma conta gratuita no GitHub |

## Refazer todos os números

Esta parte é para quem usa o terminal. Leva cerca de 1 minuto e só pede o [Node](https://nodejs.org), versão 22 ou mais nova, e o Git.

```
git clone https://github.com/andredenofrio/trabalhar-no-mundo.git
cd trabalhar-no-mundo
npm run refazer
git status
```

No fim, `git status` deve dizer que não há nada diferente. Isso prova que as tabelas e as páginas do repositório saem mesmo das contas.

Para conferir as contas e os testes:

```
npm run testar
npm run conferir
```

Para conferir as telas num navegador, instale antes o Playwright:

```
npm ci
npx playwright install chromium
npm run conferir-telas
```

Essa última leva uns 2 minutos.

Para ver o site no seu computador, abra `deploy/index.html` no navegador.

## Como um número chega à página

1. **O dado entra com fonte.** Cada valor tem link, data da consulta e tipo de dado: lido na fonte, estimativa, conta do estudo ou hipótese.
2. **A cesta soma os custos do mês.** São casa, comida, saúde, escola, creche, ônibus, contas, roupa e lazer, em `data/basket.csv`.
3. **O salário vira dinheiro na mão.** Saem impostos e contribuições, e entram os benefícios de cada país, em `data/wages.csv`.
4. **O custo se divide pelo que vale uma hora.** O resultado são as horas, em `out/dlh.csv`.
5. **As páginas leem essas tabelas.** Nenhum número da conta é digitado na página.

## Onde fica cada coisa

| Pasta | O que tem |
|---|---|
| `contract/` | As regras: os 18 lugares, as listas de roupa, casa e lazer, e a ficha de cada indicador |
| `data/` | Os dados. Alguns arquivos são gerados; veja o quadro abaixo |
| `data/brutos/` | Cópias dos documentos de onde saíram os números. Há outras em pastas `brutos` dentro de `src/` |
| `src/` | As contas. Cada parte tem a sua pasta: salários, cesta, horas, famílias, cidades e páginas |
| `out/` | Os resultados |
| `site/` e `deploy/` | As páginas. `deploy/` é a versão que vai ao ar |
| `docs/` | O método, as conclusões e este guia |
| `tools/` | As conferências automáticas |
| `supabase/` | O banco de respostas do questionário, hoje desligado |
| `.unlazy/dwwf-f1/PLAN.md` | O diário das decisões, numeradas de E1 em diante. Um "E70" no texto é uma linha de lá |

**Não edite à mão o que é gerado.** A próxima rodada apaga a mudança.

| Gerado | Edite aqui no lugar |
|---|---|
| `data/basket.csv` | O arquivo de origem do preço (ver as receitas) |
| `data/fontes_cesta.csv` | `src/cesta/dados/fontes_extra.csv`, `fontes_comida.csv` e `fontes_lacunas.csv` |
| `data/wages.csv` | As regras de `src/salarios/` e os salários de origem |
| `data/fontes_salarios.csv` | `src/salarios/fontes_extra.csv`, e depois `python src/salarios/monta_tabelas.py` (só este passo pede o Python 3) |
| `out/`, `site/`, `deploy/` e `docs/alavancas.md` | Os geradores em `src/` |

## Receitas

Depois de qualquer mudança, rode `npm run refazer`, `npm run testar` e `npm run conferir`.

**Trocar o preço de um alimento.** Edite a linha do alimento e da cidade em `src/cesta/dados/comida_precos.csv`: preço, gramas da embalagem, período e fonte. Se o alimento estava sem preço, troque também a coluna `situacao` de `nao_localizado` para `encontrado`; sem isso, a conta para e avisa. A conta escolhe sozinha os alimentos mais baratos de cada grupo, então um alimento que ficou caro pode sair da cesta e dar lugar a outro.

**Acrescentar uma fonte.** São duas linhas, com o mesmo `fonte_id`:

1. Em `src/cesta/dados/fontes_extra.csv`, quem publicou, o título, o link, a data e o acesso: `terminal`, `navegador`, `arquivo` ou `campo`.
2. Em `data/lugar_das_fontes.csv`, a cidade que a fonte cobre e como se sabe disso.

Para preço visto na loja, guarde a foto da etiqueta em `data/brutos/campo/`, use `campo` no acesso, o caminho da foto em `arquivo_local` e o endereço dela no GitHub como link. Copie uma linha que já existe para não errar as colunas.

**Trocar o preço de roupa, móvel, higiene ou lazer.** Edite `data/precos_cesta.csv`. A fonte vai na própria linha. Preço nacional do Brasil muda também Capivari, a cidade do meio, e pede o ajuste de `data/dwi.csv` descrito abaixo.

**Trocar aluguel, preço da casa, tarifa ou plano de saúde.** Procure o valor em `data/observacoes.csv` ou em `src/cesta/dados/insumos.csv`. A família com 3 quartos tem arquivo próprio, em `src/familias/dados/observacoes.csv`.

**Trocar um salário.** No Brasil, em `src/salarios/rais/rais2025_resumo.csv`. Nos EUA e na China, em `data/observacoes.csv`; os salários das empresas privadas chinesas ficam em `src/salarios/impostos_cn.mjs`.

**Mudar uma regra de imposto.** Edite `src/salarios/impostos_br.mjs`, `impostos_cn.mjs`, `impostos_us.mjs` ou `impostos_us_estados.mjs`. A página das horas usa uma cópia automática dessas regras no campo do salário, e o gerador para se a conta dela não bater com a do estudo.

**Mudar um texto da página das horas.** Os textos ficam em `src/cidades/itens.mjs` e `src/cidades/tela.js`; os da história de Palhoça, em `src/alavancas/historia.mjs`.

**Acrescentar uma cidade.** É o trabalho mais longo: o lugar entra em `contract/lugares.csv`, e tudo o que as outras cidades têm precisa de dado. Use Palhoça como modelo, procurando `BR-MEDALTA` nos arquivos de dados.

**Se o gerador parar com uma mensagem de erro:** quase sempre é de propósito. Alguma frase da página deixou de ser verdade com o número novo. As mensagens terminam em "reler", dizem que algo "devia" ser de um jeito ou que "não vale mais", e mostram o arquivo e a linha. Vá até lá, reescreva a frase, ajuste a trava ao lado dela e rode `npm run refazer` outra vez: até ele terminar, as tabelas estão novas e as páginas, velhas.

**O que ainda se muda à mão.** `data/dwi.csv` repete as horas das três cidades do meio, no indicador `horas_vida_digna_lugar_mediano`, e um teste avisa quando ficam velhas: copie o valor novo de `out/dlh.csv`. Os textos de `docs/` também citam números: procure o número antigo antes de fechar uma mudança.

## As regras do estudo

- **Nenhum número inventado.** O que falta fica como falta, ou entra marcado como hipótese.
- **Fonte do próprio país primeiro.** Dado da China vem de fonte chinesa sempre que possível.
- **A mesma régua nos três países.** Quando não dá, a página diz a diferença.
- **Nenhum país é modelo.** Quando um número é melhor em outro lugar, o texto diz o que está por trás dele e o que falta lá.
- **Alguém de fora da tarefa refaz a conta.** Foi assim que apareceram os erros mais graves, como um benefício contado duas vezes.
- **A decisão fica escrita.** Quem mudar o método anota no `PLAN.md` o que mudou, por quê e quando.
- **"Científico" só depois de uma revisão de fora.** Até lá, é um estudo com fontes abertas.

Os nomes: **WWF** (Work & Wellbeing Framework) é o projeto inteiro, **LHM** é a conta das horas e **WIM** é o painel de indicadores. Nos arquivos aparecem nomes antigos, DWWF, `dlh` e `dwi`, que são as mesmas coisas.

## Lições que custaram caro

**Dados do Brasil**
- A RAIS é o registro de todos os empregos com carteira e de servidores. O salário médio dela já traz o terço de férias dentro. Somar de novo aumenta a renda em cerca de 2,5%.
- As horas da tabela 10369 do IBGE são de todos os ocupados. As do estudo são de quem trabalha em tempo integral com carteira, tiradas dos microdados da PNAD Contínua.
- Os microdados da RAIS são grandes: o arquivo de São Paulo tem 1,1 GB. Teste o roteiro numa amostra antes de baixar.
- Quase metade dos preços de roupa e coisas da casa do Brasil é de promoção, coletada em 12 de novembro de 2026. Eles devem subir numa nova coleta.

**Dados dos EUA**
- O índice de inflação CPI-U não tem outubro de 2025. O estudo usa a média anual oficial.
- O crédito do imposto pago em dinheiro conta como renda. Sem ele, a família de salário baixo parece mais pobre do que é.

**Dados da China**
- O país não publica o salário do meio por cidade, só a média. As horas de lá saem um pouco baixas.
- Muitas tabelas oficiais são imagem. É preciso ler com os olhos ou digitar.

**Sites que recusam programa, mas abrem no navegador**
- IBGE (as páginas), BLS e o portal de estatística da China. A API do IBGE, a [SIDRA](https://apisidra.ibge.gov.br), funciona por programa.
- VivaReal, Zap e OLX. Guarde os anúncios um a um, com a data: a busca muda no mesmo dia.
- Site que pede cadastro ou prova de que você não é robô: abra você mesmo e salve o arquivo.

**Contas**
- O custo do mês em `out/dlh.csv` vem antes da parte que o FGTS paga. Ao comparar com outro estudo, desconte essa parte.
- As horas da família são a soma dos adultos que trabalham. A página divide por dois.
- Para comparar com um salário digno publicado, leve os dois ao mesmo ano e veja se são brutos ou líquidos.

## O site e o banco de respostas

O site é uma pasta de páginas prontas, `deploy/`, e funciona em qualquer hospedagem de arquivos. Hoje está no Vercel, na conta pessoal de quem criou o projeto. Para publicar uma cópia na sua conta, depois de `npm run refazer`:

```
cd deploy
npx vercel deploy --prod
```

O questionário **não envia nada hoje**: as respostas ficam no aparelho de quem responde. O envio foi desligado em 22/12/2026, porque ninguém estava cuidando do banco.

Para religar, use um banco seu no [Supabase](https://supabase.com). Ele recebe só o tipo de casa, o tipo de cidade, os pesos, o resultado e a data, sem nome, e-mail nem endereço do aparelho, e só de quem marcar que concorda. A tela final volta a mostrar a média das outras pessoas:

1. Crie um projeto no Supabase.
2. Rode os três arquivos de `supabase/migrations/`, em ordem.
3. Em `supabase/publico.json`, troque o endereço e a chave pública e mude `"envio"` para `true`.
4. Rode `npm run refazer` e publique.

O plano gratuito do Supabase desliga o banco depois de uma semana sem uso. Quando isso acontece, o envio falha até alguém religar o banco no painel. Antes de religar, leia também o cuidado com as médias em [pendencias.md](pendencias.md).

## Se você usa o Claude Code

O projeto foi feito com ele, com um método de critérios chamado [unlazy](https://github.com/Leonxlnx/unlazy), incluído em `tools/unlazy/`. Cada tarefa tem um arquivo em `.unlazy/dwwf-f1/gates/`, com o que precisa ser verdade para ela fechar. Para ver a situação:

```
npm run status
```

Nada disso é obrigatório: as contas e as conferências rodam sem o Claude Code.
