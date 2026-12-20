# Monte sua família: estudo de análogos (tarefa 1.3.5)

Pedido do André em 19/11/2026 (emenda E97): o seletor de família do questionário está "muito fechado"; o estudo levanta ferramentas que deixam a pessoa montar a própria família, para desenhar uma ferramenta boa e funcional de "monte sua família". O estudo não muda o questionário: o desenho escolhido vira emenda e tarefa novas.

## O seletor de hoje

O questionário deixa escolher só 3 casas, mais a creche:

- família com 2 adultos que trabalham e 2 crianças, de 2 e 8 anos;
- família com 1 adulto que trabalha e as mesmas 2 crianças;
- adulto que mora sozinho;
- caixa "com creche paga para a criança de 2 anos" (só nas famílias).

São os casos que o motor de horas calcula (`out/dlh.csv`): a família de referência do PRD com 1 ou 2 trabalhadores (emenda E52) e a variante de 1 adulto.

## As ferramentas análogas

Levantamento de 19/11/2026: 23 ferramentas abertas (uma 24ª, o Expatistan, recusou o acesso). Todas as páginas foram abertas nessa data; o levantamento completo, com o trecho que sustenta cada resposta, está no anexo, no fim deste documento. "Não visto" quer dizer que a tela de montagem só carrega com JavaScript ou que a página recusou o acesso.

### Salário digno e orçamento mínimo

| Ferramenta | O que a pessoa monta | Como o custo cresce com a família | Interface | Link |
|---|---|---|---|---|
| MIT Living Wage Calculator (EUA) | 12 tipos fixos: 1 adulto, 2 adultos com 1 trabalhando, 2 adultos com os 2 trabalhando, cada um com 0 a 3 filhos; filhos com idades fixas de 4, 9 e 15 anos | soma por parte: comida pessoa a pessoa pelo plano do USDA por idade, com ajuste de tamanho (+20% para 1 pessoa, −5% para 5); quartos pela composição (0 a 3); plano de saúde individual, +1 ou família; creche por idade, zero quando um adulto não trabalha; internet uma por casa | tabela com os 12 tipos lado a lado na página de cada condado, sem seletor | https://livingwage.mit.edu/counties/06037 |
| EPI Family Budget Calculator (EUA) | 10 tipos: 1 ou 2 adultos com 0 a 4 filhos, de 4, 8, 12 e 16 anos; todos os adultos trabalham | as mesmas partes do MIT; creche integral aos 4 anos, meio período e férias aos 8, só férias aos 12, nada aos 16 | interativa por condado (não vista: recusou o acesso) | https://files.epi.org/uploads/142508.pdf |
| Self-Sufficiency Standard (Univ. de Washington, EUA) | adultos e crianças em quatro faixas: 0 a 2, 3 a 5, 6 a 12 e 13 a 17 anos; mais de 700 tipos calculados, até 10 adultos e 10 crianças | quartos: pais separados dos filhos e no máximo 2 por quarto; creche integral até 5 anos e meio período de 6 a 12; do 3º adulto em diante, dependente sem transporte | calculadora por composição, idade das crianças e lugar (não vista) | https://selfsufficiencystandard.org/calculator/ |
| Minimum Income Standard (Loughborough e JRF, Reino Unido) | adulto só ou casal, em idade de trabalho ou aposentado, com filhos em quatro faixas (0 a 1, 2 a 4, primária, secundária); mais de 100 combinações | orçamento montado com grupos de pessoas comuns por tipo de casa; moradia por tipo (1 quarto para adulto só, 3 para casal com 2 filhos) | "responda três perguntas curtas"; avisa que não é orçamento pessoal | https://www.minimumincome.org.uk/ |
| MESL (Irlanda) | 6 tipos de casa, até 4 filhos, sem outros adultos | mais de 2.000 itens por tipo de casa e idade dos filhos; a pessoa ajusta moradia, energia e transporte | perguntas curtas e depois duas leituras: salário necessário ou benefício que cobre o orçamento | https://budgeting.ie/calculate-minimum-income/ |
| ALICE (United For ALICE, EUA) | adultos, bebês (0 a 2), pré-escola (3 a 4), escolares e idosos de 65 anos ou mais | quartos (+1 a cada 2 pessoas); creche escolar a 3/8 da integral; um carro por família, maior com mais de 2 pessoas; idosos com orçamento próprio | ferramenta recusou o acesso | https://unitedforalice.org/alice-income-status-tool |
| WageIndicator (mundial) | 3 tipos fixos por país: família padrão 2+2, família típica (filhos pela fecundidade) e um só ganhando | 2.100 kcal para todos, roupa e saúde de 1 pessoa = 1/4 da família 2+2; 1,5 ou mais pessoas que ganham | tabelas por país, sem seletor | https://wageindicator.org/salary/living-wage |
| Anker e GLWC | família de referência do lugar, sem montagem | custo da família ÷ trabalhadores médios por família, entre 1 e 2 | relatórios por país | https://www.globallivingwage.org/about/anker-methodology/ |

### Benefício, imposto e saúde

| Ferramenta | O que a pessoa monta | Como o valor muda com a família | Interface | Link |
|---|---|---|---|---|
| entitledto (Reino Unido) | pessoa ou casal, cada filho com a idade ou data de nascimento, outros adultos na casa, deficiência, quem cuida de alguém, gravidez (bebê a caminho entra com idade 0), aposentados | adicionais por filho, regra de quartos para ajuda de aluguel, desconto por outro adulto | passo a passo em 9 telas com barra de progresso ("11% complete") e ajuda em cada pergunta | https://www.entitledto.co.uk/benefits-calculator/ |
| Turn2us (Reino Unido) | parceiro, outros adultos (com trabalho e renda) e quem recebe auxílio de cuidador | lista de benefícios e valores | perguntas com ajuda e botão "How to Claim" no resultado (tela não vista) | https://benefits-calculator.turn2us.org.uk/ |
| Better Off Calculator (Reino Unido) | pessoa, casal, família, cuidador, deficiência, estudante, aposentado | simula cenários, como 16, 24 ou 30 horas de trabalho | checagem de 30 segundos e gráficos (tela não vista) | https://www.betteroffcalculator.co.uk |
| KFF, subsídio do seguro saúde (EUA) | tamanho da família (1 a 15), tipo de inscrição (individual, casal, mãe ou pai com filhos, dois pais com filhos), adultos de 21 a 64 e crianças até 20 | prêmio por tamanho e idade; subsídio pela renda sobre a linha de pobreza do tamanho da família | uma página, listas suspensas | https://www.kff.org/interactive/subsidy-calculator/ |
| Bolsa Família (Brasil) | cada pessoa da casa, crianças de 0 a 6, de 7 a 17, gestantes e nutrizes | R$ 142 por pessoa, piso de R$ 600, +R$ 150 por criança de 0 a 6, +R$ 50 por criança de 7 a 17, gestante ou nutriz | sem simulador oficial | https://www.gov.br/mds/pt-br/acoes-e-programas/bolsa-familia |
| Imposto de renda (Brasil) | dependentes: cônjuge, filhos até 21 (24 se estudam, qualquer idade com deficiência), pais e avós com renda baixa | R$ 2.275,08 por dependente por ano | simulador da Receita (campos não vistos) | https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/perguntas-frequentes/dirpf/deducoes/29-despesa-com-dependente |
| Imposto de renda (China, 专项附加扣除) | filhos em educação, crianças de menos de 3 anos, pais de 60 anos ou mais | 2.000 yuan por mês por filho, 2.000 por criança pequena, 3.000 pelos pais (divididos entre irmãos) | aplicativo oficial 个人所得税 | https://jiangsu.chinatax.gov.cn/art/2023/12/6/art_9280_442317.html |

### Custo de vida e orçamento familiar

| Ferramenta | O que a pessoa monta | Como o custo cresce | Interface | Link |
|---|---|---|---|---|
| Numbeo | 2 tipos fixos: família de 4 e pessoa só (o estimador com tamanho da casa é pago) | não explicado | duas frases no topo da página da cidade | https://www.numbeo.com/cost-of-living/in/Sao-Paulo |
| Livingcost.org | 2 tipos fixos: 1 pessoa e família de 4 | itens separados para solteiro e família; apartamento de 40 m² ou de 80 m² | as duas colunas lado a lado por categoria | https://livingcost.org/cost/brazil/sao-paulo |
| DIEESE, salário mínimo necessário (Brasil) | uma família fixa, 2 adultos e 2 crianças | 2 crianças comem como 1 adulto; comida × 3 ÷ 0,3571 | tabela mensal | https://www.dieese.org.br/analisecestabasica/salarioMinimo.html |
| 育娲, custo de criar um filho (China, relatório) | custo por filho em faixas: 0 a 2, 3 a 5, 6 a 14, 15 a 17, 18 a 21 | gasto por pessoa mais pré-escola e escola; 2º e 3º filhos custam menos cada um | PDF | https://download.caixin.com/upload/shengyubaogao2022.pdf |
| USDA, custo de criar um filho (EUA, cópia arquivada) | até 6 filhos, cada um com a idade, 1 ou 2 pais, região e renda | gasto por filho por idade; o quarto do filho é o custo de um quarto a mais | uma lista por filho, cujo texto inicial já é "não tenho" ("I Just Have 1 Child") | https://webharvest.gov/congress115th/20190108210331/http://www.cnpp.usda.gov/tools/CRC_Calculator/default.aspx |
| ONS, calculadora de riqueza (Reino Unido) | três contadores: adultos, crianças de 14 a 17, crianças de menos de 14 | escala de equivalência da OCDE modificada | botões − e + em cada contador; resultado com "Change answers" | https://www.ons.gov.uk/visualisations/dvc1802/calculator/index.html |
| Pew, classe média americana | só o tamanho da casa, a renda e a área | renda convertida na de uma casa de 3 pessoas | formulário curto e resultado em três faixas | https://www.pewresearch.org/short-reads/2024/09/16/are-you-in-the-american-middle-class/ |

### O que se repete

- **Ninguém que calcula custo deixa montar qualquer família.** As de salário digno calculam uma grade fechada (MIT 12 tipos, EPI 10, MESL 6, WageIndicator 3); só a Self-Sufficiency (mais de 700 tipos) e o MIS (mais de 100) chegam perto de uma montagem livre, e mesmo assim por faixas de idade.
- **Criança entra por faixa de idade, e a faixa segue o que muda o custo:** creche de bebê, pré-escola, escola, adolescente que come como adulto. As faixas vistas giram em torno de 0 a 2, 3 a 5, 6 a 12 e 13 a 17.
- **Onde a idade não é perguntada, a ferramenta publica a idade que supôs** (MIT 4, 9 e 15; EPI 4, 8, 12 e 16).
- **Quem trabalha é uma pergunta separada de quem mora** (MIT, KFF, MESL): a mesma casa pode ter 1 ou 2 rendas.
- **O custo cresce parte por parte, cada uma com a sua regra** (comida por idade, quartos pela composição, creche por idade e por quem trabalha, plano de saúde por faixa, internet uma por casa), não por escala de equivalência. A escala só aparece nas ferramentas que comparam renda (ONS, IFS, Pew).
- **Gravidez, deficiência e idosos aparecem nas calculadoras de benefício,** e as de salário digno avisam que os deixam de fora (Self-Sufficiency, MIS, MESL).
- **As interfaces mais claras:** contadores com − e + por faixa de idade (ONS); uma lista por filho em que a primeira opção já é "não tenho" (USDA); a tabela com todos os tipos lado a lado (MIT); as suposições ao lado do resultado (MIT, EPI); e o aviso do que fica de fora (MESL, MIS).

## O que a cesta já calcula por pessoa

O seletor só pode abrir até onde a cesta sabe calcular. Hoje:

| Parte da cesta | Como cresce com a família hoje | O que falta para qualquer família |
|---|---|---|
| Comida | soma das calorias de cada pessoa (adulto 2.666 kcal, criança de 2 anos 1.088, de 8 anos 1.764) sobre a referência (`src/cesta/comida.mjs`, `src/cesta/dados/energia_idade.csv`) | calorias das outras idades; a tabela da FAO, OMS e UNU (2004) que já é a fonte tem todas |
| Moradia | 2 quartos para a família, 1 para quem mora sozinho, com a área da norma inglesa e o preço por m² do lugar | uma regra de quartos por composição (quem divide quarto) e a área por número de quartos, que a mesma norma dá |
| Roupa, higiene, limpeza e móveis | 255 linhas de `contract/listas.csv`, cada uma para quem: mulher, homem, criança de 2 anos, criança de 8 anos, cada adulto, cada criança, casa | listas para bebê, adolescente e idoso; hoje só há as duas crianças da família de referência |
| Lazer | linhas por pessoa e por casa, na mesma tabela | o mesmo |
| Saúde | Brasil: gasto do bolso pela idade de cada pessoa (POF); China: gasto por domicílio; EUA: a parte do trabalhador no plano do emprego | no Brasil, as outras faixas de idade da POF; nos EUA, as três faixas do plano (só o trabalhador, trabalhador e mais um, família) |
| Escola | material ou almoço da criança de 8 anos na escola pública | contar as crianças em idade escolar; ensino médio |
| Creche | a criança de 2 anos, no cenário com creche | contar as crianças pequenas; pré-escola de 4 e 5 anos |
| Transporte | cada adulto que trabalha | já cresce |
| Água | 100 litros por pessoa por dia | já cresce |
| Luz e gás | consumo médio de uma casa | já serve; pode crescer com o tamanho da casa |
| Celular e internet | um celular por adulto e uma internet por casa | já cresce |
| Salário líquido | o imposto de cada país com os dependentes da família (`src/salarios/impostos_*.mjs`; no Brasil, `anoTrabalhadorBR(m, dependentes)`) | cobrir outras composições nos três países: dependentes no Brasil, créditos por filho nos EUA, deduções por filho na China |

## Recomendação

**Um montador por faixas de idade, com o custo somado pessoa a pessoa, entregue em duas etapas.** É o que as ferramentas mais completas fazem (Self-Sufficiency, MIS, ALICE): a pessoa monta a casa com poucas perguntas, cada faixa corresponde a uma regra de custo, e a conta continua sendo a da cesta de requisitos, sem escala de equivalência.

### Como fica a tela

1. **Quem mora na casa**, com contadores − e + (como a ONS):
   - adultos: 1 ou 2;
   - crianças por faixa de idade: 0 a 2 anos, 3 a 5, 6 a 11 e 12 a 17; até 4 crianças no total.
2. **Quem trabalha:** 1 ou 2, só quando há 2 adultos (como o MIT e a KFF separam quem mora de quem trabalha).
3. **Creche:** "as crianças pequenas ficam em creche paga?", só quando há criança de 0 a 5 anos.
4. **Tipo de lugar**, como hoje.

Ao lado dos contadores, um resumo que muda a cada clique e mostra as suposições (como o MIT e o EPI fazem nas notas): "2 adultos, os 2 trabalham; 1 criança de 0 a 2 e 1 de 6 a 11; 2 quartos; creche para a de 0 a 2". Embaixo, o que fica de fora, dito na própria tela (como o MESL e o MIS fazem): idosos, pessoa com deficiência, gravidez, mais de 2 adultos (avós, filhos adultos) e mais de 4 crianças. Na página do método, uma tabela com os tipos lado a lado por lugar, como a do MIT.

O limite de 2 adultos e 4 crianças cobre as famílias que o MIT, o EPI e o MESL cobrem. Um 3º adulto pede uma regra própria (a Self-Sufficiency o trata como dependente sem transporte) e fica para depois.

### O que a cesta precisa calcular por pessoa

| Parte | Regra por pessoa | Já existe | Falta |
|---|---|---|---|
| Comida | calorias de cada pessoa pela faixa de idade, sobre a referência | a fonte (FAO, OMS e UNU, 2004) e as calorias do adulto e das crianças de 2 e 8 anos | as calorias das faixas 3 a 5 e 12 a 17, da mesma tabela |
| Moradia | quartos = 1 para os adultos + 1 a cada 2 crianças (pais separados dos filhos e no máximo 2 por quarto, regra da Self-Sufficiency), de 1 a 3 quartos; área da norma inglesa pelo número de quartos e de pessoas; preço por m² do lugar | o preço por m² e a norma de área; a regra dá os mesmos 2 quartos da família de referência de hoje | a área de 3 quartos e a conta pela composição |
| Roupa, higiene, móveis e lazer | a lista de cada faixa; adulto pela média das listas de mulher e de homem, como no adulto sozinho de hoje | as listas da criança de 2 anos (serve para 0 a 2) e da de 8 anos (serve para 6 a 11) | listas de 3 a 5 e de 12 a 17; o MIS, que já é a fonte das listas, tem as de pré-escola e de escola secundária |
| Saúde | Brasil: gasto do bolso pela faixa de idade (POF); China: gasto por pessoa; EUA: plano individual, de 2 pessoas ou de família | a POF por idade, o gasto das famílias chinesas e o plano do emprego nos EUA | as outras faixas da POF e as três faixas do plano americano |
| Escola | material ou almoço por criança de 6 a 17 anos | a criança de 8 anos | o ensino médio, de 15 a 17 |
| Creche | creche de 0 a 2 e pré-escola de 3 a 5, por criança, no cenário com creche | a creche da criança de 2 anos | o preço da pré-escola nos três países (no Brasil, a pré-escola pública é gratuita aos 4 e 5 anos) |
| Transporte, água, celular, internet, luz e gás | por quem trabalha, por pessoa, por adulto e por casa | tudo | nada |
| Salário líquido | o imposto com o número e a idade dos dependentes | a função do Brasil já recebe o número de dependentes | dependentes de qualquer composição nos três países: crédito por filho nos EUA, dedução por filho e por criança pequena na China |
| Reserva | 5% do resto | tudo | nada |

### O que muda na conta e na página

- **Tipos de casa:** 3 arranjos de adultos e de trabalho (1 adulto; 2 com 1 trabalhando; 2 com os 2 trabalhando) vezes as 70 combinações de até 4 crianças em 4 faixas dão 210 casas, com e sem creche, em cada um dos 15 lugares. O motor calcula todas, como a Self-Sufficiency calcula as suas mais de 700, e grava numa tabela.
- **Página:** hoje o questionário leva os números de 20 casos dentro do HTML. Com 210 casas, ele passa a carregar só os números do lugar escolhido, de um arquivo à parte.
- **Validação:** o MIT publica 12 tipos de família; com o montador, cada um deles vira uma comparação com o WWF nos EUA, e não só a família de referência.

### Em duas etapas

- **Etapa 1, sem listas novas:** adultos (1 ou 2), quem trabalha, e crianças nas duas faixas que as listas já cobrem (0 a 2 e 6 a 11), até 4. São 45 casas. Pede a regra de quartos, a área de 3 quartos, as faixas de saúde, a escola e a creche por criança e os impostos com dependentes.
- **Etapa 2:** as faixas de 3 a 5 e de 12 a 17, com as listas do MIS, a pré-escola e o ensino médio.

### O que ficou de fora da recomendação

- **Grade fechada como a do MIT** (por exemplo, 1 ou 2 adultos e 0 a 3 filhos de idade fixa): é a mais simples, mas continua sendo uma lista de casos prontos, que é o que hoje parece fechado.
- **Escala de equivalência** (multiplicar o custo de um adulto por pesos por pessoa): é rápida, mas troca a cesta de requisitos por uma proporção, e nenhuma das ferramentas que calculam custo faz assim.

## Anexo: o levantamento completo

Levantamento feito em 19/11/2026. Todas as páginas abaixo foram abertas nessa data (é a "data de acesso" de cada seção).

Como ler:
- Cada ferramenta tem os itens (1) família que dá para montar, (2) limites, (3) como o custo muda com a família, (4) interface, (5) links e data.
- Os trechos citados estão resumidos em português; entre aspas ficam só rótulos de tela ou termos curtos. Cada número traz a fonte, a data do dado e o tipo (regra, estimativa, média).
- "Não verificado" quer dizer que a página não abriu, ou que a parte que monta a família só aparece com JavaScript e o WebFetch não a enxergou.
- Os PDFs de método foram convertidos em texto para a leitura (MIT, EPI, Self-Sufficiency, WageIndicator, ALICE, DIEESE e 育娲); as cópias ficaram na pasta de rascunho do levantamento, fora do repositório, e os links de cada PDF estão em cada seção.

Páginas que recusaram o WebFetch: EPI (calculadora e documentação em epi.org, erro 403; os PDFs em files.epi.org abriram), Expatistan (403), United For ALICE (403; usei o PDF de método hospedado pelo Fed de Atlanta), IFS "Where do you fit in?" (403), OECD "Compare your income" (403), repositório da Loughborough (403), cngold.org (conexão recusada). Calculadoras que só carregam com JavaScript (o WebFetch viu só a capa): Minimum Income Calculator (Reino Unido), Self-Sufficiency Standard, Turn2us, Better Off Calculator, Simulador IRPF da Receita.

---

### Grupo A — Salário digno e orçamento mínimo

#### A1. MIT Living Wage Calculator (EUA)

(1) Família que dá para montar
- Não se monta: são 12 tipos fixos. Três arranjos de adultos ("1 ADULT", "2 ADULTS (1 WORKING)", "2 ADULTS (BOTH WORKING)") vezes 0, 1, 2 ou 3 filhos (cabeçalhos da página do condado de Los Angeles).
- Idades fixas: adultos de 25 a 54 anos; 1º filho com 4 anos, 2º com 9, 3º com 15 (documentação técnica 2026, p. 3).
- Não há idoso, pessoa com deficiência nem gravidez.

(2) Limites
- No máximo 2 adultos e 3 filhos. A documentação diz que os tipos vão de um adulto que trabalha sem filhos até dois adultos, um trabalhando, com três filhos (p. 3).

(3) Como o custo muda com a família (documentação técnica 2026)
- Orçamento somado por componente: creche, vida cívica, comida, saúde, moradia, internet e celular, transporte, outros itens básicos, mais impostos.
- Comida: soma pessoa a pessoa pelo plano de comida "Low-Cost" do USDA, por idade e sexo. Adulto usa a média de homem e mulher de 19 a 50 anos; 1º filho usa a faixa de 4–5 anos, 2º a de 9–11, 3º a de 14–18. Depois aplica o ajuste de tamanho do USDA: ×1,20 para 1 pessoa, ×1,10 para 2, ×1,05 para 3, ×0,95 para 5 (p. 4–5; regra de método).
- Creche: só preço de creche em centro. 1º filho paga creche de bebê/pequeno ("toddler"), 2º de pré-escola, 3º paga antes e depois da escola mais 2 meses de férias quando os dois adultos trabalham. Quando só um adulto trabalha, o outro cuida das crianças sem custo (p. 4; página de método).
- Moradia (regra de quartos, aluguel justo do HUD): adulto sozinho 0 quarto (quitinete); casal sem filhos 1 quarto; 1 ou 2 filhos 2 quartos; 3 filhos 3 quartos (p. 7).
- Plano de saúde por faixa: adulto sozinho "individual"; casal sem filhos "empregado + 1"; qualquer família com filhos "família" (p. 6).
- Internet: um plano por casa, seja qual for o tamanho (p. 8). Celular e outros itens variam pelo tamanho da unidade de consumo da pesquisa de gastos (BLS).
- Impostos: um adulto declara como chefe de família; dois adultos, casados declarando juntos (p. 10).
- Salário por hora: orçamento ÷ número de adultos que trabalham ÷ 2.080 horas por ano (página de método).

(4) Interface
- Página por condado com uma tabela que mostra os 12 tipos lado a lado; não há seletor de família (WebFetch da página de Los Angeles).
- Linhas: salário digno, salário de pobreza e salário mínimo por hora; abaixo, a tabela "Typical Expenses" com comida, creche, saúde, moradia, transporte, vida cívica, internet e celular, outros, renda anual antes e depois dos impostos.
- Em casas com 2 adultos, o valor por hora é o que cada adulto que trabalha precisa ganhar, supondo que o outro ganhe o mesmo (nota da página).
- Exemplo, condado de Los Angeles (dados 2026, página atualizada em 15/02/2026; estimativa): 1 adulto sem filhos US$ 28,92/h; 2 adultos (1 trabalhando) e 2 filhos US$ 50,03/h; 2 adultos (ambos trabalhando) e 2 filhos US$ 33,83/h por adulto. Creche anual: US$ 26.634 no tipo "ambos trabalham, 2 filhos" e US$ 0 no tipo "1 trabalha". Moradia anual: US$ 22.471 (1 adulto) e US$ 31.372 (famílias com 2 filhos).

(5) Links e data (acesso em 19/11/2026)
- Página: https://livingwage.mit.edu/counties/06037
- Método: https://livingwage.mit.edu/pages/methodology
- Documentação técnica (fev/2026): https://livingwage.mit.edu/resources/living_wage_technical_documentation.pdf

#### A2. EPI Family Budget Calculator (EUA)

(1) Família que dá para montar
- 10 tipos fixos: 1 ou 2 adultos com 0 a 4 filhos. A documentação lista: pessoa só sem filhos; casal sem filhos; mãe ou pai só com 1, 2, 3 ou 4 filhos; casal com 1, 2, 3 ou 4 filhos (documentação técnica, jan/2024, p. 1).
- Idades fixas: 1 filho = 4 anos; 2 filhos = 4 e 8; 3 filhos = 4, 8 e 12; 4 filhos = 4, 8, 12 e 16. Adultos com 40 anos, não fumantes (p. 2 e seção de saúde, p. 8).
- Todos os adultos trabalham (não há tipo "1 de 2 trabalha"). Sem bebê de 0–2 anos, idoso, deficiência ou gravidez: a documentação diz que não inclui bebê nem criança pequena em nenhum tipo.

(2) Limites
- Máximo 2 adultos e 4 filhos (p. 1). O guia de 2024 diz que os 10 tipos não esgotam as famílias e são arquétipos.

(3) Como o custo muda com a família (documentação técnica, jan/2024)
- Sete componentes somados: moradia, comida, transporte, creche, saúde, impostos, outros itens.
- Moradia (regra de quartos): 1 adulto mora em quitinete; 2 adultos em 1 quarto; 1 ou 2 filhos em 2 quartos; 3 ou 4 filhos em 3 quartos (p. 3).
- Comida: pessoa a pessoa pelo plano do USDA por idade, com o mesmo ajuste de tamanho: +20% para 1 pessoa, +10% para 2, +5% para 3, −5% para 5 e para 6 (seção de comida, p. 4). A própria documentação dá a fórmula do exemplo de 1 adulto e 2 filhos.
- Creche por idade: criança de 4 anos paga creche em tempo integral o ano todo; a de 8 anos paga antes/depois da escola mais 2 meses de férias; a de 12 só 2 meses de férias; a de 16 não paga (seção de creche, p. 6–7).
- Saúde: prêmio do plano bronze mais barato pela calculadora da KFF, ajustado por tamanho da família e idade.

(4) Interface
- Não verificado: a página da calculadora recusou o WebFetch (403).
- O guia de 2024 descreve a ferramenta como interativa, para famílias de tamanhos e composições diferentes, com dados para baixar de todos os condados e áreas metropolitanas.
- Exemplos do guia (dados 2024, estimativa): orçamento anual de US$ 33.416 para 1 adulto em Norton, Virgínia, até US$ 243.296 para 2 adultos e 4 filhos em San Mateo, Califórnia. Em Los Angeles, o salário digno com um só trabalhador vai de US$ 26,81/h (família de 1) a US$ 62,55/h (família de 4).
- O guia mostra que a mesma família 2+2 tem salário digno diferente se forem 2 trabalhadores em tempo integral, ou 1 em tempo integral e 1 em meio período (60 horas por semana, Figura A).

(5) Links e data (acesso em 19/11/2026)
- Calculadora (recusou): https://www.epi.org/resources/budget/
- Documentação técnica, 30/01/2024: https://files.epi.org/uploads/142508.pdf
- Guia de uso, 31/01/2024: https://files.epi.org/uploads/277833.pdf

#### A3. Self-Sufficiency Standard (Universidade de Washington)

(1) Família que dá para montar
- Adultos (1 a 10) e crianças em quatro faixas de idade: bebê de 0 a 2 anos (0–35 meses), pré-escola de 3 a 5, idade escolar de 6 a 12, adolescente de 13 a 17 (Technical Brief 2025, p. 4).
- Adultos além de 2 entram como dependentes que não trabalham: pagam comida, moradia, saúde e outros, mas não transporte. A justificativa é que muitos desses adultos têm menos de 25 anos, estudam ou estão sem emprego (p. 5).
- Fora: a nota diz que não calcula custos de adultos com deficiência que impede o trabalho nem de idosos que não trabalham mais (p. 4).

(2) Limites
- Mais de 700 tipos de família calculados um a um, de 1 adulto sem filhos até 3 adultos com 6 adolescentes. Para famílias maiores usa custo médio ponderado por criança: 1 a 3 adultos com 7 a 10 crianças, e 4 a 10 adultos com 0 a 10 crianças (p. 5). Na prática, o teto é 10 adultos e 10 crianças.

(3) Como o custo muda com a família (Technical Brief 2025)
- Moradia (regra de quartos): pais e filhos não dividem quarto e no máximo 2 pessoas por quarto. Pessoa só e casal sem filhos: 1 quarto; 1 ou 2 filhos: 2 quartos; 3 ou 4: 3 quartos; 5 ou 6: 4 quartos (p. 6).
- Creche por idade: tempo integral para bebê (0–2) e pré-escola (3–5); meio período no ano letivo para 6 a 12 (p. 8). Mistura de creche familiar e centro: bebê 43% / 57%, pré-escola 26% / 74%, escolar 46% / 54% (p. 8).
- Comida: plano "Low-Cost" do USDA, que varia pelo número e idade das crianças e pelo número de adultos (p. 14–15).
- Saúde: gasto do próprio bolso por faixa (adulto, bebê, pré-escola, escolar, adolescente).
- Horas: 8 h por dia, 22 dias por mês; salário por hora = orçamento mensal ÷ 176 (p. 4).

(4) Interface
- Não verificado: a página da calculadora só tem a introdução sem o formulário (carrega com JavaScript). Ela diz que leva em conta composição da família, idade das crianças e lugar.
- A página de ferramentas cita versões estaduais (Nevada, Arizona) que comparam tipos de família, condados e referências como o salário mínimo, e painéis no Tableau.

(5) Links e data (acesso em 19/11/2026)
- Calculadora: https://selfsufficiencystandard.org/calculator/
- Ferramentas: https://selfsufficiencystandard.org/tools/
- Método: https://selfsufficiencystandard.org/the-standard/methodology/
- Technical Brief 2025: https://selfsufficiencystandard.org/wp-content/uploads/2025/03/SSS2025_TechnicalBrief.pdf

#### A4. Minimum Income Standard (Reino Unido; Loughborough / JRF)

(1) Família que dá para montar
- Adulto em idade de trabalho sozinho ou em casal, aposentado sozinho ou em casal, mãe/pai só ou casal com filhos. Filhos em quatro faixas: 0–1 ano, 2–4 anos, idade de escola primária e idade de escola secundária (relatório 2026, cap. 3 e anexo).
- Fora: famílias que dividem a casa com outros adultos (há estudos à parte para adulto que divide casa e jovem de 20 e poucos anos morando com os pais). Não inclui custo extra de deficiência; supõe saúde relativamente boa (relatório 2026, anexo).

(2) Limites
- O anexo diz que dá para calcular mais de 100 combinações de família, conforme número e idade dos membros. Teto de filhos: não achado.

(3) Como o custo muda com a família (relatório 2026)
- Orçamentos montados com grupos de pessoas comuns, por tipo de casa e por faixa de idade dos filhos.
- Moradia por tipo de casa (Tabela 2): adulto só e aposentado só em apartamento de 1 quarto; casal de aposentados em 2 quartos; pais com 2 filhos em casa de 3 quartos; aluguel do quartil mais barato do mercado privado.
- Creche: pré-escola com 10 horas por dia, 5 dias por semana, para os pais trabalharem em tempo integral, já descontadas as horas gratuitas de cada país; filhos de primária têm clube de café da manhã e pós-escola; férias cobertas supondo 4 semanas de folga por pai/mãe.
- Exemplos (abril/2026; estimativa): adulto só £ 483,32 por semana (renda bruta anual £ 31.500); mãe/pai só com 2 filhos (2–4 anos e primária) £ 1.138,25 por semana (£ 67.600 por ano); casal com os mesmos 2 filhos £ 1.309,64 por semana (£ 77.400, ou £ 38.700 cada); casal de aposentados £ 613,01 por semana.

(4) Interface
- Capa da calculadora: "responda três perguntas curtas" e descubra a renda mínima do seu tipo de família, com botão "Start". Há versão do Reino Unido (preços de abril/2026) e de Londres (abril/2025). A capa avisa que não serve como ferramenta de orçamento pessoal.
- As três perguntas e a forma de escolher membros e idades: não verificado (carrega com JavaScript).
- Existe também uma versão em Excel que gera o orçamento de qualquer tipo de casa (relatório 2026); o repositório recusou (403).

(5) Links e data (acesso em 19/11/2026)
- Calculadora: https://www.minimumincome.org.uk/
- Relatório 2026: https://www.jrf.org.uk/income-savings-and-debt/a-minimum-income-standard-for-the-united-kingdom-in-2026
- Página da Loughborough: https://www.lboro.ac.uk/research/crsp/minimum-income-standard/calculator/

#### A5. MESL Calculator — padrão mínimo essencial de vida (Irlanda, Vincentian MESL Research Centre)

(1) Família que dá para montar
- Seis tipos de casa: casal com até 4 filhos; mãe/pai só com até 4 filhos; adulto em idade de trabalho morando só; casal em idade de trabalho; idoso morando só; casal de idosos.
- Supõe que todas as crianças de 4 a 18 anos estão em escola em tempo integral. Os idosos recebem a pensão máxima, sem pensão privada.

(2) Limites
- Até 4 filhos. A página diz que ficam de fora casas com mais de 4 filhos e casas com outros adultos (por exemplo, pais, filhos e um avô). Os seis tipos cobririam cerca de 90% das casas da Irlanda.

(3) Como o custo muda com a família
- Orçamento semanal com mais de 2.000 itens de bens e serviços, montado por tipo de casa e idade dos filhos (os orçamentos publicados trazem as idades no nome, por exemplo um casal com filhos de 10 e 15 anos, urbano).
- A pessoa pode ajustar moradia, energia da casa e transporte, mas não comida nem roupa.
- Trabalho em tempo integral = 37,5 h por semana; meio período = 19 h.

(4) Interface
- "Responda algumas perguntas curtas" sobre a casa; o resultado é o orçamento semanal médio de uma casa parecida. Depois, a pessoa escolhe entre (a) calcular o salário bruto que cobre o orçamento ou (b) conferir se a renda de benefícios sociais cobre o orçamento.
- Tipo de campo (lista, botões): não verificado; o botão "Start" leva a uma página com JavaScript.

(5) Links e data (acesso em 19/11/2026)
- https://budgeting.ie/calculate-minimum-income/
- Exemplo de orçamento publicado por idade dos filhos (2013; visto só o nome do arquivo na busca): https://budgeting.ie/wp-content/uploads/2024/08/Two_Parents_Two_Children_10__15_-_Urban_-_2013.pdf

#### A6. ALICE Household Survival Budget (EUA, United For ALICE)

(1) Família que dá para montar
- Combinações de adultos, bebês, crianças de pré-escola e crianças de idade escolar (6–17) (PDF de método, jan/2023, abertura da seção do orçamento de quem tem menos de 65 anos). Para creche, as faixas são bebê 0–2, pré-escola 3–4 e escolar 5–12.
- Idosos: orçamento próprio para quem tem 65 anos ou mais ("Senior Survival Budget"), com menos comida e transporte e mais saúde (Medicare Partes A e B, gasto do próprio bolso, supondo uma doença crônica por idoso). A nota lembra que um terço dos idosos tem deficiência, mas não soma esse custo.

(2) Limites
- Um resumo de busca diz que as calculadoras do ALICE aceitam até 6 adultos (abaixo e acima de 65 anos) e até 6 crianças. Não verificado na página oficial, que recusou o WebFetch (403).

(3) Como o custo muda com a família (PDF de método, jan/2023)
- Moradia (regra de quartos, aluguel justo do HUD): quitinete para pessoa só; 1 quarto para mãe/pai com 1 filho ou para 2 adultos; 2 quartos para família de 3 ou 4; mais 1 quarto a cada 2 pessoas a mais (seção "Housing").
- Creche: preço de creche familiar registrada por idade; criança de idade escolar paga 3/8 da creche em tempo integral de uma de 4 anos (seção "Child Care", p. 2).
- Transporte: um carro por família, que passa de pequeno a médio quando a casa tem mais de 2 pessoas; cada adulto a mais é mais um motorista (seção "Transportation", p. 4–5).
- Mais impostos e 10% de reserva para imprevistos.

(4) Interface
- Não verificado: a ferramenta "ALICE Income Status Tool" recusou o WebFetch (403).

(5) Links e data (acesso em 19/11/2026)
- Ferramenta (recusou): https://unitedforalice.org/alice-income-status-tool
- Método (recusou): https://unitedforalice.org/methodology
- PDF de método usado (jan/2023, hospedado no planejador CLIFF do Fed de Atlanta): https://federalbankofatlanta-cliff-planner.share.connect.posit.cloud/_w_b42be3cf1080407bb849f172d57e8091/22ALICE_Methodology.pdf

#### A7. WageIndicator — salário digno (mundial)

(1) Família que dá para montar
- Não se monta. Três tipos fixos por país e região (relatório de março/2026, glossário p. 11–12 e seção 4.6.1, p. 62):
  - "Standard family": 2 adultos e 2 filhos; um adulto trabalha em tempo integral e o outro 80% da jornada legal.
  - "Typical family": 2 adultos e número de filhos igual à taxa de fecundidade do país; um adulto em tempo integral e as horas do outro dadas pela participação no mercado de trabalho e pela taxa de meio período.
  - "Single income earner": mesma família típica, mas só um adulto ganha tudo.
- Ainda mostra o valor de 1 pessoa só, para entendimento e não como referência (p. 62).
- Idades: adultos de 18 a 65 anos (p. 53). Gravidez é citada só para dizer que a dieta não a diferencia (abaixo).

(2) Limites
- Só esses tipos; não há montagem. O número de pessoas que ganham na família tem piso de 1,5 (p. 22).

(3) Como o custo muda com a família
- Número de pessoas que ganham: 1 + participação média dos adultos × (1 − desemprego) × (1 − meio período ÷ 2), com dados de 2014–2023 e piso de 1,5 (p. 22; fórmula).
- Comida: todos, adultos e crianças, com 2.100 calorias por dia; o modelo não distingue adulto, criança, grávida ou lactante (p. 56).
- Roupa e saúde: o gasto de 1 pessoa é 1/4 do gasto da família padrão 2+2 (p. 30; escala proporcional por pessoa).
- Moradia: quem não tem filhos aluga 1 quarto; casa com filhos aluga 2 quartos (p. 53 e 56).
- Creche: supõe uma cuidadora que ganha o salário digno e cuida de 6 crianças ao mesmo tempo, 12 anos de cuidado por filho, custo espalhado pelos anos de trabalho (exemplo com taxa de fecundidade 1,5 e 1,8 pessoas que ganham, p. 58).
- Faixa de valores: piso com preços do 25º percentil e teto com a mediana (p. 12).

(4) Interface
- Tabelas públicas por país e região com os três tipos e a faixa (piso e teto); sem seletor de família. Ferramentas ligadas: GapCheck, Living Tariff. Não abri uma tabela de país.

(5) Links e data (acesso em 19/11/2026)
- Página: https://wageindicator.org/salary/living-wage
- Relatório "Living Wages, Living Income, Living Tariff Worldwide — Update March 2026": https://wageindicator.org/media/documents/Living_Wages_Living_Income_Living_Tariff__Worldwide_-_Update_March_2026.pdf
- Perguntas frequentes (respostas fechadas; o WebFetch só viu os títulos): https://wageindicator.org/work/living-wages/faq/

#### A8. Metodologia Anker / Global Living Wage Coalition

(1) Família que dá para montar
- Não há ferramenta de montagem. A família de referência varia por país e lugar conforme o tamanho médio das casas, a taxa de fecundidade e a mortalidade infantil (página da Anker Research Institute).

(2) Limites
- O número de trabalhadores por família fica entre 1 e 2 e depende da participação no mercado de trabalho, do desemprego e do meio período (mesma página).

(3) Como o custo muda com a família
- Custo calculado para a família de referência e dividido pelo número médio de trabalhadores por família no lugar (FAQ da GLWC).
- Moradia segue padrões da ONU-Habitat e do país, incluindo espaço para os pais dormirem separados dos filhos (página de método da GLWC).
- Valores de referência por país, separados em rural e urbano, com margem de cerca de ±10%.

(4) Interface
- Relatórios em PDF por país e lugar; não há calculadora.

(5) Links e data (acesso em 19/11/2026)
- https://www.ankerresearchinstitute.org/anker-methodology
- https://www.globallivingwage.org/about/anker-methodology/
- https://www.globallivingwage.org/anker-living-wage-and-living-income-reference-values/
- https://www.globallivingwage.org/faq/

---

### Grupo B — Montadores de família em calculadoras de benefício, imposto e saúde

#### B1. entitledto (Reino Unido, calculadora de benefícios)

(1) Família que dá para montar
- Pessoa sozinha ou casal (há regra para casal de idades mistas), número de filhos e idade ou data de nascimento de cada um, outros adultos que moram na casa ("non-dependants"), deficiência (incluindo criança com deficiência), quem cuida de alguém ("carer"), gravidez e bebê a caminho, aposentados (índice de ajuda do site).
- Jovem de 16 a 19 anos só conta como filho se estiver em escola ou formação aprovada; quem está no ensino superior entra como "outro adulto" (ajuda "Number of children").
- Bebê a caminho: a ajuda manda informar idade "0" com a data de hoje como data de nascimento. Isso conta o bebê no Universal Credit e na regra de quartos (ajuda "Children born recently or expected").

(2) Limites
- Teto de pessoas: não achado. Outro adulto só é "non-dependant" se tiver mais de 18 anos e não for parceiro nem filho dependente.

(3) Como o custo muda com a família
- É calculadora de benefício, não de custo. A família muda: os adicionais por filho, a regra de quartos para ajuda de aluguel e o desconto por outro adulto na casa. Exemplo: no Universal Credit, cada outro adulto gera um desconto fixo de £ 96,55 por mês em 2026/27 (regra oficial), com isenções (menos de 21 anos, alguns benefícios, quem cuida de criança de até 4 anos) (ajuda "Non-dependant rules").
- A idade do filho muda a exigência de trabalho: filho com menos de 1 ano, nenhuma; de 3 a 12 anos, até 30 h por semana; 13 anos ou mais, tempo integral (35 h) (ajuda sobre idade do filho).

(4) Interface
- Passo a passo com barra de progresso: "Where you live", "Your household", "Age and disability", "Benefits you currently receive", "Net income", "Housing costs", "Council Tax", "Research questions", "Results". A primeira tela mostra "11% complete" e botão "Next >".
- Cada pergunta tem um texto de ajuda que explica por que se pergunta e como responder. Os outros adultos são informados primeiro pelo total e depois em páginas próprias ("Other people who live with you").
- Dá para salvar o cálculo criando conta. Conteúdo da tela "Your household": não verificado.

(5) Links e data (acesso em 19/11/2026)
- Calculadora: https://www.entitledto.co.uk/benefits-calculator/
- Ajudas: https://www.entitledto.co.uk/help/children ; https://www.entitledto.co.uk/help/child-new-born-or-expected ; https://www.entitledto.co.uk/help/non-dependants ; https://www.entitledto.co.uk/help/Your-dependent-childs-age-Universal-Credit ; índice: https://www.entitledto.co.uk/help-page-index/

#### B2. Turn2us Benefits Calculator (Reino Unido)

(1) Família que dá para montar
- Parceiro (casado, união civil ou morando junto), outros adultos que moram junto (por exemplo, filhos adultos, se trabalham ou recebem benefício e quanto ganham) e quem recebe auxílio para cuidar de alguém da casa (página "Information for a benefits calculation").

(2) Limites
- Não achado.

(3) Como o custo muda com a família
- É calculadora de benefício: o resultado lista os benefícios a que a pessoa pode ter direito, quanto pode receber e como pedir.

(4) Interface
- Série de perguntas, umas com opções e outras com caixa em branco; link de ajuda abaixo de cada pergunta; no resultado, um botão "How to Claim" por benefício e indicação de outras ajudas (contas, saúde) (página "Using the Benefits Calculator").
- Tela da família: não verificado; a calculadora só mostrou "Loading" (JavaScript).

(5) Links e data (acesso em 19/11/2026)
- Calculadora: https://benefits-calculator.turn2us.org.uk/
- https://www.turn2us.org.uk/get-support/information-about-benefits/using-the-benefits-calculator
- https://www.turn2us.org.uk/get-support/Benefits-Calculator/Information-for-a-benefits-calculation

#### B3. Better Off Calculator (Policy in Practice, Reino Unido)

(1) Família que dá para montar
- A página diz que cobre pessoa só, casal, família, quem cuida de alguém, pessoa com deficiência ou doença, estudante e aposentado. Campos exatos: não verificado.

(2) Limites
- Não achado.

(3) Como o custo muda com a família
- Calculadora de benefício com simulação de cenários: o orientador muda a situação e compara, por exemplo, quanto a pessoa ganharia com 16, 24, 27 ou 30 horas de trabalho (depoimento na página).

(4) Interface
- Checagem rápida de 30 segundos; dicas em cada pergunta e chat ao vivo; gráficos de orçamento para a conversa entre orientador e cliente. A calculadora pública só carrega com JavaScript (não verificado).

(5) Links e data (acesso em 19/11/2026)
- https://policyinpractice.co.uk/better-off-calculator/
- Calculadora pública: https://www.betteroffcalculator.co.uk

#### B4. Calculadora de seguro saúde da KFF (EUA)

(1) Família que dá para montar
- "Number of people in family" (todos da casa, inclusive quem tem Medicare); quem vai se inscrever ("Individual", "Couple", "One parent + child(ren)", "Two parents + child(ren)"); número de adultos de 21 a 64 anos que se inscrevem; número de crianças de até 20 anos que se inscrevem.
- Sem campo de fumo nem de gravidez. A ajuda diz que a idade muda o prêmio; o campo de idade não apareceu no texto lido.

(2) Limites
- Tamanho da família de 1 a 15; adultos inscritos de "No Adults" a "6 Adults"; crianças "No Children", "1 Child", "2 Children", "3 or more".

(3) Como o custo muda com a família
- Prêmio ajustado por tamanho da família e idade; subsídio pela renda em relação à linha de pobreza do tamanho da família; mostra também se a família teria Medicaid, conforme o estado.

(4) Interface
- Uma página: estado e CEP (o CEP escolhe o condado); renda em dólares ou em % da linha de pobreza; pergunta sim/não sobre plano do emprego; listas suspensas para tamanho da família, tipo de inscrição e número de adultos e crianças. Resultado: prêmio do plano prata de 2º menor custo e do bronze mais barato, subsídio e se há desconto extra de coparticipação.

(5) Links e data (acesso em 19/11/2026)
- https://www.kff.org/interactive/subsidy-calculator/ (a página fala em renda de 2027)

#### B5. HealthCare.gov — regra de quem conta na casa (EUA)

(1) Família que dá para montar
- Quem declara imposto, o cônjuge e os dependentes no imposto, mesmo que não precisem de plano.

(2) Limites
- Bebê só entra depois de nascer (há 60 dias para inscrevê-lo).

(3) Como o custo muda com a família
- O tamanho da casa assim definido serve para comparar a renda com a linha de pobreza e calcular o subsídio.

(4) Interface
- A ferramenta "See plans & prices" não foi aberta (JavaScript). Lida só a página de regras.

(5) Links e data (acesso em 19/11/2026)
- https://www.healthcare.gov/income-and-household-information/household-size/

#### B6. Bolsa Família (Brasil) — regra oficial, sem simulador oficial

(1) Família que dá para montar
- A regra conta: cada pessoa da casa; crianças de 0 a 6 anos; crianças e adolescentes de 7 a menos de 18 anos; gestantes; nutrizes (MDS, "Fala MDS", publicado em 04/11/2024).

(2) Limites
- Sem teto de pessoas. Renda de entrada de até R$ 218 por pessoa: dado de resumo de busca com fontes de prefeituras e gov.br; não confirmei na página do MDS.

(3) Como o custo muda com a família (regra oficial do benefício)
- R$ 142 por pessoa; nenhuma casa recebe menos de R$ 600; mais R$ 150 por criança de 0 a 6 anos; mais R$ 50 por criança ou adolescente de 7 a 18 anos incompletos, por gestante e por nutriz (MDS, 04/11/2024).
- Conta de exemplo (minha, só aritmética): 1 adulto, 1 criança de 3 anos e 1 de 10 anos = 3 × 142 + 150 + 50 = R$ 626.
- A página do programa diz que o valor leva em conta quantas pessoas vivem na família.

(4) Interface
- Não há simulador oficial: a busca achou só calculadoras de terceiros, que pedem renda da família, número de pessoas, crianças de 0 a 6, de 7 a 17 e gestantes ou nutrizes. Também não achei simulador público do Cadastro Único.

(5) Links e data (acesso em 19/11/2026)
- https://www.gov.br/mds/pt-br/noticias-e-conteudos/original/desenvolvimento-social/noticias-desenvolvimento-social/fala-mds-bolsa-familia-tem-cesta-de-beneficios-com-adicionais-para-criancas-adolescentes-gestantes-e-nutrizes
- https://www.gov.br/mds/pt-br/acoes-e-programas/bolsa-familia
- Exemplo de terceiro (não oficial): https://www.guardardinheiro.com.br/calculadoras/beneficios/bolsa-familia

#### B7. Imposto de renda — dependentes e simulador da Receita Federal (Brasil)

(1) Família que dá para montar
- Dependentes possíveis (Receita, pergunta 29, atualizada em 16/03/2026): cônjuge ou companheiro(a) (inclui união homoafetiva; companheiro com filho em comum ou mais de 5 anos juntos); filho ou enteado até 21 anos, ou de qualquer idade se incapaz para o trabalho; até 24 anos se cursa faculdade ou escola técnica; filho com deficiência de qualquer idade, capaz para o trabalho, com renda até o limite; irmão, neto ou bisneto sob guarda judicial (mesmas idades); pais, avós e bisavós com renda até R$ 28.467,20 em 2025; menor pobre até 21 anos sob guarda; pessoa incapaz sob tutela ou curatela.
- Deficiência e incapacidade aparecem como exceção ao limite de idade.

(2) Limites
- Sem teto de dependentes. Cada dependente com CPF e em uma só declaração.

(3) Como o custo muda com a família
- Valor fixo por dependente: dedução anual de R$ 2.275,08 (regra oficial; pergunta 29). Fontes secundárias dão R$ 189,59 por mês na retenção mensal (não confirmado em página da Receita).

(4) Interface
- Simulador de alíquota efetiva da Receita: só o título carregou ("Simulador de alíquotas efetivas"); campos não verificados (JavaScript).

(5) Links e data (acesso em 19/11/2026)
- https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/perguntas-frequentes/dirpf/deducoes/29-despesa-com-dependente
- https://www27.receita.fazenda.gov.br/simulador-irpf/

#### B8. Imposto de renda chinês — 专项附加扣除 (deduções adicionais especiais)

(1) Família que dá para montar
- Filhos em educação (do pré-escolar a partir de 3 anos ao ensino superior), bebês e crianças de menos de 3 anos, e pais idosos (60 anos ou mais; avós só se todos os filhos deles já morreram). Também se informa se a pessoa é filho único; quem tem irmãos não pode se declarar filho único (regras de idade e de avós: notícias de nov–dez/2025 achadas na busca, não página da Receita chinesa).

(2) Limites
- Sem teto de filhos (valor por criança). Para idosos o teto é por contribuinte: quem é filho único deduz o valor todo; quem tem irmãos divide, com no máximo metade para cada um.

(3) Como o custo muda com a família (regras oficiais desde 2023; Receita de Jiangsu, 06/12/2023)
- 子女教育 (educação dos filhos): 2.000 yuan por mês por filho (1.000 de 2019 a 2022).
- 3岁以下婴幼儿照护 (cuidado de menores de 3 anos): 2.000 yuan por mês por criança (1.000 em 2022; não existia de 2019 a 2021).
- 赡养老人 (sustento de pais idosos): filho único 3.000 yuan por mês; quem tem irmãos divide os 3.000, até 1.500 cada (divisão igual, combinada ou indicada pelos pais).
- Nas deduções dos filhos, o casal escolhe: um deduz 100% ou cada um 50%.

(4) Interface
- Oficial: aplicativo 个人所得税 (imposto de renda pessoal). Escolhe-se o ano e o item (por exemplo, educação dos filhos) e preenche-se conforme as instruções; a divisão entre os pais se muda em "修改设置扣除比例" (mudar a proporção de dedução). Há "一键带入" para repetir as informações do ano anterior (notícias de dez/2025).
- Calculadoras online de terceiros testadas mostram um campo só, em yuan por mês, para todas as deduções (tool.teamzlab.com); não achei uma calculadora web que peça número de filhos e idosos.

(5) Links e data (acesso em 19/11/2026)
- https://jiangsu.chinatax.gov.cn/art/2023/12/6/art_9280_442317.html
- Notícia sobre a confirmação anual no aplicativo (26/12/2025): https://www.yzwb.net/news/ch/202512/t20251226_304441.html
- https://tool.teamzlab.com/zh/gongzi-jisuanqi/
- Aplicativo: https://etax.chinatax.gov.cn/download.html

---

### Grupo C — Custo de vida e orçamento familiar

#### C1. Numbeo

(1) Família que dá para montar
- Na página pública, só dois tipos fixos: "família de quatro" e "pessoa só", ambos sem aluguel.

(2) Limites
- Esses dois tipos. O estimador que aceita tamanho da casa e hábitos é pago.

(3) Como o custo muda com a família
- O índice de custo de vida parte do gasto médio estimado de uma família de 4 pessoas na cidade (página de método). Como a família de 4 é montada a partir da pessoa só: não explicado.
- Exemplo, São Paulo (página acessada em 19/11/2026; estimativa colaborativa): família de 4 R$ 13.419,70 por mês e pessoa só R$ 3.666,00 por mês, os dois sem aluguel.

(4) Interface
- Duas frases fixas no topo da página da cidade, mais tabela de preços. O "Cost of Living Estimator" pede tamanho da casa, frequência de refeições fora, entretenimento, cigarro e álcool, meio de transporte, viagens, compra de roupas e se aluga ou é dono. Só para assinantes "Advantage" (US$ 250 por mês) ou "Premier".

(5) Links e data (acesso em 19/11/2026)
- https://www.numbeo.com/cost-of-living/in/Sao-Paulo
- https://www.numbeo.com/cost-of-living/city-estimator/in/Sao-Paulo
- https://www.numbeo.com/cost-of-living/estimator_main
- https://www.numbeo.com/common/motivation_and_methodology.jsp

#### C2. Expatistan

(1)–(4) Não verificado: a página recusou o WebFetch (403) e não achei nota de método própria. Artigos de terceiros só repetem números de "família de quatro" e "pessoa só"; um guia diz que somou um adicional de escola e família aos números do Expatistan. Não conta para o mínimo do grupo.

(5) Links e data (acesso em 19/11/2026)
- https://www.expatistan.com/cost-of-living/sao-paulo (403)

#### C3. Livingcost.org

(1) Família que dá para montar
- Dois tipos fixos: "One person" e "Family of 4".

(2) Limites
- Não há casal nem outros tamanhos.

(3) Como o custo muda com a família
- Cesta de consumo de padrão moderado de país desenvolvido, com pesos por item. Itens marcados "separados para solteiros e famílias": conta de luz e água "de uma pessoa" e "de família", creche ou pré-escola, escola primária internacional; aluguel com apartamento de 1 quarto (40 m²) e de 3 quartos (80 m²) (página "About Data"). Qual apartamento vai para qual família: não explicado.
- Exemplo, São Paulo (atualização de 21/06/2026; estimativa): 1 pessoa US$ 1.126 por mês com aluguel (US$ 588 sem aluguel); família de 4 US$ 2.856 com aluguel (US$ 1.902 sem). A comida vai de US$ 331 para US$ 876 (2,6 vezes).

(4) Interface
- As duas colunas lado a lado na mesma tabela, por categoria (moradia e contas, comida, transporte...), com total com e sem aluguel. Sem seletor.

(5) Links e data (acesso em 19/11/2026)
- https://livingcost.org/cost/brazil/sao-paulo
- https://livingcost.org/about

#### C4. DIEESE — salário mínimo necessário (Brasil)

(1) Família que dá para montar
- Uma só família fixa: 2 adultos e 2 crianças.

(2) Limites
- Só esse tipo.

(3) Como o custo muda com a família (metodologia da cesta básica, PDF de jan/2017, seção 5)
- As 2 crianças consomem como 1 adulto, então a família vale 3 adultos.
- Custo familiar de comida = a maior ração (cesta básica mais cara do mês entre as capitais) × 3.
- Na pesquisa de orçamento do DIEESE em São Paulo (1994/95), a comida era 35,71% do gasto das famílias de renda mais baixa; então o orçamento total = custo familiar de comida ÷ 0,3571.
- Valor (tabela da página; dado de outubro/2026; estimativa): salário mínimo necessário R$ 7.992,47 contra salário mínimo de R$ 1.621,00. Atenção: o título da página fala em junho/2025, enquanto a tabela começa em outubro/2026; vale conferir.

(4) Interface
- Tabela mensal com o salário mínimo nominal e o necessário. Não há escolha de família.

(5) Links e data (acesso em 19/11/2026)
- https://www.dieese.org.br/analisecestabasica/salarioMinimo.html
- https://www.dieese.org.br/metodologia/metodologiaCestaBasica2016.pdf

#### C5. China — custo de criar filho por idade (育娲人口研究, 中国生育成本报告 2022)

Não achei simulador chinês de 生活成本 ou 家庭预算 que monte família. As buscas trouxeram planilhas de gasto mensal preenchidas à mão (cngold.org, que recusou a conexão) e este relatório, que tem o método por idade mais claro.

(1) Família que dá para montar
- Relatório, não ferramenta. Custo por filho em faixas de idade: 0–2, 3–5 (jardim de infância), 6–14 (ensino obrigatório), 15–17 (ensino médio), 18–21 (faculdade); também por província, cidade e campo, faixa de renda e 1º, 2º ou 3º filho.

(2) Limites
- Até o 3º filho; acima disso, aplica o mesmo fator do 3º.

(3) Como o custo muda com a família (dados de 2019; estimativa)
- Base = gasto de consumo por pessoa (21.559 yuan por ano no país). 0–2 anos = a base; 3–5 = base + 12.000 de pré-escola = 33.559; 6–14 = base + 2.513 de educação, cultura e lazer = 24.072; 15–17 = 24.072 + 2.000 = 26.072. Total de 0 a 17 anos: 485.218 yuan (Tabela 1).
- Mais filhos ficam mais baratos cada um: usa a razão do USDA (filho único custa 27% mais que a média por filho numa família de 2; com 3 ou mais, 24% menos). O 2º filho de 0–2 anos economiza 5.724 yuan por ano em roupa reaproveitada e quarto (não precisa de quarto próprio).
- Resultado na cidade: 1 filho 631 mil yuan; com 2 filhos, 497 mil cada; com 3, 377 mil cada.

(4) Interface
- PDF com tabelas.

(5) Links e data (acesso em 19/11/2026)
- https://download.caixin.com/upload/shengyubaogao2022.pdf (育娲人口研究, fev/2022; há versão de 2024 citada em buscas, não aberta)

#### C6. USDA Cost of Raising a Child Calculator (EUA, cópia arquivada)

(1) Família que dá para montar
- Até 6 filhos, cada um com sua idade; um ou dois pais; região; faixa de renda.

(2) Limites
- 6 filhos; idade de menos de 1 ano até 17. Não inclui faculdade nem gravidez.

(3) Como o custo muda com a família
- Gasto por filho por idade, região e renda, a partir do relatório do USDA de gastos com filhos. A moradia do filho é o custo médio de um quarto a mais. O ajuste por número de filhos (filho único mais caro, 3 ou mais mais baratos por filho) está no relatório (citado pelo 育娲); a página da calculadora não o explica.

(4) Interface
- Formulário de uma página: nome opcional e lista "Age of First Child" com "< 1" e 1 a 17; listas do 2º ao 6º filho, cada uma com um texto inicial que já é a resposta para quem não tem aquele filho ("I Just Have 1 Child", "I Do Not Have 3 Children"...); "One Parent" ou "Two Parents"; região; faixa de renda.

(5) Links e data (acesso em 19/11/2026)
- https://webharvest.gov/congress115th/20190108210331/http://www.cnpp.usda.gov/tools/CRC_Calculator/default.aspx (cópia de jan/2019; a ferramenta original saiu do ar)

#### C7. ONS Wealth Calculator (Reino Unido)

(1) Família que dá para montar
- Três contadores: adultos de 18 anos ou mais; crianças de 14 a 17; crianças com menos de 14. Não pede idade de cada um.
- Se a pessoa não sabe as finanças de todos os adultos da casa, a calculadora a trata como quem mora só.

(2) Limites
- A página não mostra mínimo nem máximo.

(3) Como o custo muda com a família
- Ajusta renda, gasto e poupança pelo tamanho e composição da casa ("equivalização"), porque casas maiores precisam de mais para o mesmo padrão. Os pesos não aparecem na página. As faixas (menos de 14; 14 ou mais) são as da escala da OCDE modificada usada nas estatísticas britânicas; segundo resumo de busca sobre a calculadora parecida do IFS, os pesos são: chefe 0,67, outro adulto 0,33, criança de 0 a 13 anos 0,20, de 14 a 18 anos 0,33 (antes de moradia); o IFS recusou o WebFetch.

(4) Interface
- Botões "−" e "+" em cada contador; perguntas sim/não; caixas de valor com lista de período (semana, mês, ano).
- Resultado: posição da casa numa distribuição para cada medida (renda, poupança, imóvel, gasto), média dos 10% mais altos e mais baixos e um link "Change answers" por medida.

(5) Links e data (acesso em 19/11/2026)
- https://www.ons.gov.uk/visualisations/dvc1802/calculator/index.html
- IFS (recusou): https://ifs.org.uk/tools_and_resources/where_do_you_fit_in

#### C8. Pew Research — "Você é da classe média americana?"

(1) Família que dá para montar
- Só o tamanho da casa, mais renda e área metropolitana (254 de 387 áreas; fora delas usa o estado).

(2) Limites
- Opções de tamanho: não verificado (formulário dentro de um iframe).

(3) Como o custo muda com a família
- A renda de cada casa é convertida na de uma casa de 3 pessoas: sobe para casas menores e desce para maiores. Também ajusta pelo custo de vida da área. Faixa da classe média nacional em 2022 para 3 pessoas: cerca de US$ 56.600 a US$ 169.800 (estimativa).

(4) Interface
- Resultado em três faixas (baixa, média, alta), comparando com a área, com o país e com adultos parecidos em escolaridade, idade, raça e estado civil.

(5) Links e data (acesso em 19/11/2026)
- https://www.pewresearch.org/short-reads/2024/09/16/are-you-in-the-american-middle-class/

---

### Padrões

#### 1. Como as ferramentas deixam escolher a família

| Ferramenta | Como escolhe | Máximo | Crianças | Trabalho |
|---|---|---|---|---|
| MIT | tabela com os 12 tipos de uma vez | 2 adultos, 3 filhos | idades fixas 4, 9, 15 | 1 ou 2 trabalham |
| EPI | 10 tipos (tela não verificada) | 2 adultos, 4 filhos | idades fixas 4, 8, 12, 16 | todos trabalham |
| Self-Sufficiency | adultos + 4 faixas de idade | 10 + 10 (700+ calculados) | 0–2, 3–5, 6–12, 13–17 | 2 primeiros trabalham; demais dependentes |
| MIS Reino Unido | 3 perguntas (tela não verificada) | 100+ combinações | 0–1, 2–4, primária, secundária | — |
| MESL Irlanda | 6 tipos | 4 filhos, sem outros adultos | 4–18 na escola | 37,5 h ou 19 h |
| ALICE | adultos, bebês, pré-escola, escolar, 65+ | 6 + 6 (não confirmado) | 0–2, 3–4, 5/6–17 | — |
| WageIndicator, Anker | família fixa por país | — | taxa de fecundidade | WageIndicator: 1,5 ou mais pessoas que ganham; Anker: entre 1 e 2 |
| KFF | listas: tamanho e quem se inscreve | 15 pessoas; 6 adultos; "3 ou mais" crianças | até 20 anos | — |
| entitledto | passo a passo; data de nascimento por filho | não achado | idade exata; bebê a caminho = idade 0 | horas de cada adulto |
| USDA | lista de idade por filho | 6 filhos | <1 a 17 | 1 ou 2 pais |
| ONS | contadores − / + | não informado | <14, 14–17 | — |
| Numbeo, Livingcost, DIEESE | 1 ou 2 tipos fixos | — | sem idade | — |

O que se repete:
- As ferramentas de salário digno quase nunca deixam montar a família livremente. Calculam uma grade fechada de tipos (MIT 12, EPI 10, MESL 6, WageIndicator 3) e a pessoa escolhe ou vê todos. Só a Self-Sufficiency (mais de 700 tipos) e o MIS (mais de 100) chegam perto de uma montagem livre, e mesmo assim por faixas de idade.
- Onde a idade não é perguntada, a ferramenta fixa e publica as idades das crianças (MIT 4/9/15; EPI 4/8/12/16). O MIT ainda usa preço de creche de criança mais nova do que a idade fixada, de propósito, para não subestimar.
- Criança entra por faixa de idade, e a faixa segue o que muda o custo: creche de bebê, pré-escola, escola, adolescente que come como adulto. Faixas vistas: 0–2 / 3–5 / 6–12 / 13–17 (Self-Sufficiency); 0–1 / 2–4 / primária / secundária (MIS); 0–2 / 3–4 / 5–17 (ALICE); <14 / 14–17 (ONS, OCDE); 0–6 / 7–17 / gestante / nutriz (Bolsa Família); <3 / em educação (imposto chinês); 0–2 / 3–5 / 6–14 / 15–17 (育娲).
- Adulto que trabalha é separado de adulto que mora na casa. MIT tem "2 adultos, 1 trabalhando"; a Self-Sufficiency trata o 3º adulto em diante como dependente sem transporte; o WageIndicator calcula 1,5 a 2 pessoas que ganham a partir do mercado de trabalho; o EPI mostra que a mesma família 2+2 tem salário digno diferente com 2, 1,5 ou 1 trabalhador.
- Casos especiais aparecem mais nas calculadoras de benefício que nas de salário digno. Gravidez: Bolsa Família (gestante, nutriz), entitledto (bebê a caminho com idade 0). Deficiência: imposto brasileiro (dependente de qualquer idade), entitledto (criança com deficiência). Idosos: ALICE 65+, MESL, MIS, imposto chinês (pais de 60 anos ou mais). As de salário digno costumam declarar que deixam de fora deficiência e idoso que não trabalha (Self-Sufficiency, MIS).

#### 2. Como o custo muda com a família

- O mais comum é somar componente por componente, cada um com sua regra, e não usar escala de equivalência. MIT, EPI, Self-Sufficiency, ALICE e MIS fazem assim.
- Comida: pessoa a pessoa por idade e sexo (plano do USDA), com ajuste de tamanho da casa: +20% para 1 pessoa, +10% para 2, +5% para 3, −5% para 5 ou 6 (MIT e EPI). O WageIndicator, ao contrário, dá 2.100 calorias a todos.
- Moradia: regra de quartos. As versões vistas:
  - MIT: 0 quarto para pessoa só; 1 para casal; 2 com 1 ou 2 filhos; 3 com 3 filhos.
  - EPI: igual, com 3 quartos para 3 ou 4 filhos.
  - Self-Sufficiency: no máximo 2 por quarto e pais separados dos filhos; 1, 2, 3 e 4 quartos para 0, 1–2, 3–4 e 5–6 filhos.
  - ALICE: quitinete; 1 quarto para mãe/pai com 1 filho ou casal; 2 para 3 ou 4 pessoas; +1 a cada 2 pessoas.
  - WageIndicator: 1 quarto sem filhos, 2 com filhos.
  - MIS: 1 quarto para adulto só, 3 quartos para casal com 2 filhos.
- Creche: por idade e por quem trabalha. Tempo integral até 5 anos, meio período de 6 a 12 (Self-Sufficiency); 4 anos integral, 8 anos meio período mais férias, 12 anos só férias, 16 anos nada (EPI); custo zero se um adulto não trabalha (MIT); escolar a 3/8 do custo integral (ALICE).
- Itens da casa contam uma vez: internet (MIT); um carro por família, maior com mais de 2 pessoas (ALICE).
- Saúde por faixa de cobertura: individual, +1, família (MIT).
- Proporção simples por pessoa: roupa e saúde de 1 pessoa = 1/4 da família 2+2 (WageIndicator); 2 crianças = 1 adulto, família = 3 adultos (DIEESE).
- Economia de escala por filho: 2º e 3º filho custam menos cada um (USDA, citado pelo 育娲: filho único +27%, 3 ou mais −24%; 2º filho de 0–2 anos não precisa de quarto próprio).
- Escala de equivalência aparece só nas ferramentas que comparam renda (ONS, IFS, Pew), não nas que calculam custo.
- Benefícios e impostos somam valor fixo por membro e por condição: R$ 142 por pessoa + R$ 150 (0–6) + R$ 50 (7–17, gestante, nutriz), com piso de R$ 600 (Bolsa Família); R$ 2.275,08 por dependente por ano (imposto brasileiro); 2.000 yuan por mês por filho e 3.000 por pais idosos (imposto chinês).

#### 3. Ideias de interface mais claras vistas

- Tabela com todos os tipos lado a lado (MIT; Livingcost com 2 colunas): a pessoa vê de uma vez quanto cada filho ou cada trabalhador a mais muda o valor, sem precisar clicar.
- Contadores com "−" e "+" por faixa de idade (ONS: adultos, 14–17, menos de 14): rápido, sem digitar idade, e cada faixa já corresponde a uma regra de custo.
- Uma lista por filho, cujo texto inicial já é a resposta para quem não tem aquele filho (USDA: "I Just Have 1 Child"): evita um campo separado de "quantos filhos".
- Pergunta de "quem trabalha" separada de "quem mora" (MIT, KFF, MESL com 37,5 h ou 19 h): o mesmo grupo de pessoas pode ter 1 ou 2 rendas.
- Passo a passo com barra de progresso e ajuda em cada pergunta (entitledto, Turn2us, Better Off): serve quando há muitas perguntas, mas é mais longo; o entitledto mostra o percentual concluído ("11% complete" na 1ª de 9 telas).
- Regras de borda escritas na própria ajuda: quem conta como filho (16 a 19 anos só se estuda), bebê a caminho (idade 0), outro adulto na casa, bebê só depois de nascer (HealthCare.gov).
- Avisar o que fica de fora (MESL: mais de 4 filhos ou outros adultos; Self-Sufficiency: deficiência e idoso fora do trabalho; MIS: "não é orçamento pessoal").
- Mostrar as suposições fixas junto do resultado (idades das crianças, número de quartos, tipo de creche), como fazem as notas do MIT e do EPI.
- Resultado com várias leituras da mesma família: orçamento por categoria e salário por hora (MIT); salário necessário ou conferência da renda de benefícios (MESL); posição na distribuição (ONS, Pew); lista de benefícios com botão de como pedir (Turn2us).
- Nenhuma ferramenta vista usa bonecos ou avatares para as pessoas; também não achei cartões por pessoa nas páginas que abriram. As telas de montagem das calculadoras com JavaScript (MIS, Self-Sufficiency, Turn2us, Better Off, ALICE) não foram vistas.

