# Relatório final da fase 1

Quantas horas de trabalho por mês uma família precisa para pagar uma vida digna em 18 lugares do Brasil, da China e dos EUA, em 2025. Todos os números saem de `npm run refazer` (tabelas `out/dlh.csv`, `out/validation.csv` e `out/ppp_audit.csv`) e do painel em `data/dwi.csv`; são contas do WWF (tipo `conta_propria`) sobre os preços, salários e impostos do inventário, cada um com fonte, data e tipo de dado em `data/`. Remedidos em 19/11/2026; o aluguel do Brasil e as linhas de Itacoatiara, Bom Jardim e Tancheng, em 21/12/2026 (E122, E123, E129 e E130); as horas e a ida ao trabalho, sem as férias pagas (E135), e o salário-família, o abono do PIS (E139) e o terço de férias contado uma vez só (E141), no mesmo dia.

## O que se mede

- **Horas para uma vida digna:** o custo mensal da cesta da família dividido pelo salário líquido por hora (fórmula da família no PRD). No Brasil e na China, o custo sai já sem a parte da prestação da casa que o FGTS ou o fundo de habitação paga (E55). Na família com 2 trabalhadores, as horas são as que os dois precisam **somar** no mês.
- **Comprometimento:** o custo da cesta sobre a renda líquida da família. Acima de 100%, a renda não paga a cesta.
- **Renda residual:** a renda líquida menos o custo da cesta, em moeda local de 2025.
- **Casos:** família de 2 adultos e crianças de 2 e 8 anos, com 2 ou com 1 trabalhador, sem e com creche; adulto sozinho. Resultado principal: casa comprada com financiamento, transporte público onde ele serve, Lazer só com as linhas que têm preço nos três países (E84).
- **Salário:** mediano de quem trabalha em tempo integral no Brasil (RAIS 2025) e nos EUA (ACS); médio na China, que não publica mediana, ponderado entre unidades privadas e não privadas (E75). Horas efetivas: 42,75 por semana no Brasil (PNAD 2025), 41,9 nos EUA (CPS) e 48,6 na China (国家统计局, empresas).

## Resultado principal

Família com 2 adultos e 2 crianças, horas por mês somadas pelos trabalhadores (`out/dlh.csv`).

| Lugar | 2 trabalhadores, sem creche | 2 trabalhadores, com creche | 1 trabalhador, sem creche | Adulto sozinho | Comprometimento (2 trabalhadores, sem creche) | Renda residual por mês (2 trabalhadores, sem creche) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| São Paulo | 514 | 583 | 517 | 281 | 148% | −3.037 reais |
| Belo Horizonte | 480 | 534 | 483 | 268 | 138% | −2.442 reais |
| Palhoça | 482 | 534 | 487 | 249 | 139% | −2.196 reais |
| Capivari (mediano) | 352 | 424 | 357 | 148 | 101% | −73 reais |
| Itacoatiara | 581 | 654 | 586 | 263 | 167% | −2.793 reais |
| Bom Jardim | 532 | 580 | 537 | 248 | 153% | −2.215 reais |
| Xangai | 370 | 383 | 388 | 170 | 91% | 1.859 yuan |
| Hangzhou | 302 | 332 | 319 | 132 | 74% | 5.049 yuan |
| Lishui | 234 | 266 | 255 | 90 | 58% | 7.353 yuan |
| Zhengzhou (mediano) | 275 | 308 | 294 | 100 | 68% | 4.180 yuan |
| Hengshui | 309 | 355 | 331 | 108 | 76% | 2.519 yuan |
| Tancheng | 342 | 413 | 364 | 123 | 84% | 1.394 yuan |
| Nova York | 233 | 283 | 201 | 149 | 67% | 3.363 dólares |
| Hennepin County (Minneapolis) | 160 | 217 | 140 | 85 | 46% | 5.717 dólares |
| Butler County | 155 | 195 | 140 | 85 | 44% | 5.548 dólares |
| Tarrant County (Fort Worth, mediano) | 175 | 211 | 151 | 104 | 50% | 4.477 dólares |
| Jefferson County (Beaumont) | 179 | 208 | 146 | 93 | 51% | 3.774 dólares |
| Fountain County | 201 | 258 | 163 | 123 | 58% | 3.157 dólares |

## Conclusões comparativas

1. **No lugar mediano, a família brasileira precisa de mais horas que a chinesa, e a chinesa de mais que a americana:** 352 horas em Capivari, 275 em Zhengzhou e 175 em Fort Worth. Cada trabalhador faz, por mês, na média do ano e sem as férias pagas (E135), 173,9 horas no Brasil, 203,2 na China e 174,5 nos EUA, então o comprometimento é de 101%, 68% e 50%. O que difere entre as fontes: o salário do Brasil é a mediana de um registro administrativo de empregos formais (RAIS), o dos EUA a mediana de uma pesquisa domiciliar (ACS) e o da China a média de unidades de trabalho urbanas (国家统计局), que fica acima da mediana e favorece a China; as horas da China são as efetivas das empresas, mais longas que as da lei.
2. **Com as horas da lei chinesa (40 por semana), Zhengzhou cai de 275 para 226 horas e Xangai de 370 para 305** (variante `horas_lei`). A jornada efetiva de 48,6 horas por semana estica a renda do mês; com a da lei, o salário por hora sobe (de 31,85 para 38,70 yuan em Zhengzhou) e as horas para a cesta caem. As duas medidas vêm do mesmo 国家统计局; a diferença é o que se considera jornada normal.
3. **No Brasil, os lugares pobre e rural pedem mais de uma vez e meia as horas do mediano:** 581 em Itacoatiara e 532 em Bom Jardim, contra 352 em Capivari, com comprometimento de 167% e 153%. O salário por hora, já com o abono do PIS e, em Bom Jardim, o salário-família (E139), é 11,96 e 12,01 reais, contra 17,23 em Capivari. O que difere entre as fontes: a casa de Itacoatiara e de Bom Jardim segue o preço de Manaus e de Jaboatão, porque as duas cidades têm menos de 10 anúncios (E71), o que deve pôr o custo acima do local; o condomínio entra como zero, porque quase não há apartamento nelas (E129).
4. **A creche pesa mais no Brasil:** com creche, a família com 2 trabalhadores soma 72 horas a mais em Capivari, 36 em Fort Worth e 33 em Zhengzhou. A creche custa 1.184 reais por mês em Capivari, 1.001 yuan em Zhengzhou (740 da taxa e 261 da refeição) e 882 dólares em Fort Worth, sem a reserva de 5%. O que difere entre as fontes: no Brasil, o preço vem de uma plataforma privada sem método publicado, com o valor do estado usado para o município; na China, da creche de preço controlado (普惠托育), com a refeição à parte (E82); nos EUA, da mediana da base nacional de preços de creche do Departamento do Trabalho (NDCP, E44).
5. **Alugar em vez de comprar muda pouco nos EUA e muito no Brasil:** 512 horas com aluguel contra 352 com a casa financiada em Capivari, 175 contra 175 em Fort Worth, 332 contra 370 em Xangai. No Brasil, a prestação da casa é a média real das prestações do SAC com a TR (E70, E73) e o FGTS paga parte dela (501 reais por mês em Capivari, E55); o aluguel de Capivari segue o de Campinas (E71). Nos EUA, o aluguel bruto do Census já inclui luz e água.
6. **Contra os salários dignos publicados, o WWF fica acima do método Anker em 7 de 8 lugares e abaixo do MIT nos EUA** (`out/validation.csv`, com o custo já sem a parte da prestação que o fundo de habitação paga e os valores publicados levados a 2025 pela inflação do país): −13% em Capivari e +35% em São Paulo contra o Anker e Cebrap de junho de 2024 (×1,0518 pelo IPCA), e até +103% em Itacoatiara contra o valor de Roraima lido no Jornal da USP; +29% em Zhengzhou, +80% em Hangzhou e +100% em Xangai contra o GLWC; de −14% a −33% contra o MIT, com uma exceção, o adulto sozinho de Nova York (+0,5%). O que difere entre as fontes: o Anker usa o aluguel de uma moradia decente local, os outros gastos pela proporção observada nas famílias e de 1,53 a 1,78 trabalhador por família nas estimativas comparadas, e o WWF compra a casa, soma listas normativas de Outros e Lazer e divide por 2 trabalhadores; o MIT usa o aluguel justo do HUD e o carro, e o WWF a casa comprada e o transporte público.
7. **A PPC esconderia a ordem real do esforço** (`out/ppp_audit.csv`, E88): em dólares, pelo câmbio ou pela PPC do FMI, a cesta é mais cara nos EUA (4.514), depois na China (1.432 pelo câmbio, 3.029 pela PPC) e no Brasil (1.175 e 2.571); em horas, a ordem se inverte (352, 275 e 175). A cesta do WWF custa no Brasil 43,0% menos do que a PPC indica, e na China 32,9% menos, em relação aos EUA. O que difere entre as fontes: a PPC do FMI é de base PIB e mede a cesta média de consumo; a do WWF é uma cesta de necessidades, com casa comprada e saúde e escola pagas do bolso só onde não há serviço público.
8. **O painel aponta na mesma direção das horas, com medidas mais distantes entre si** (`data/dwi.csv`): horas trabalhadas por ano de 1.994 no Brasil, 2.328 na China e 1.789 nos EUA (2023); Gini de 0,503, 0,361 e 0,418; 23,7%, 12,2% e 4,5% da população sem dinheiro para uma dieta saudável (2024). O Gini é do ano da pesquisa de cada país (2022 na China) e, na China, mede renda ou consumo conforme a base do Banco Mundial, por isso fica marcado como medida parecida; o deslocamento casa e trabalho ficou sem medida igual para os três países inteiros; por cidade, em 15 das 18, está na página das horas, fora das horas necessárias (E133).

## As cidades de renda média-alta

Palhoça, Lishui e Butler County entraram em 20/12/2026 (E108), para o estudo servir à cidade onde ele nasceu. São lugares em que uns 7 em cada 10 habitantes do país vivem em lugar de renda menor. Pelo casal com 2 salários, sem creche, são 482, 234 e 155 horas: a mesma ordem das outras faixas. Três cuidados: o salário das empresas privadas de Lishui é o da província e pode estar alto, a creche de Butler é provisória, e as duas primeiras ainda não têm salário digno para comparar: o de Santa Catarina existe, mas pede cadastro e não foi baixado, e o de Lishui não foi achado. As conclusões acima foram escritas para os outros 15 lugares e conferidas com os números de hoje.

## Limites e incertezas

Cada limite, com o efeito provável no resultado. A lista inteira está no PRD; aqui ficam os que mais mexem nos números acima.

- **Salário médio na China, mediano no Brasil e nos EUA:** a média fica acima da mediana, então as horas da China saem baixas, a favor da China.
- **Preço da casa emprestado da cidade grande nas cidades pequenas do Brasil (E71):** as horas de Itacoatiara, Bom Jardim e, no aluguel, de Capivari devem sair altas.
- **Listas de Outros e de Lazer sem preço na China (E65):** férias perto do mar, atividades pagas das crianças e festa de aniversário ficaram fora; nos EUA essas linhas pesam de 5% a 11% da cesta, então a China sai baixa nessa medida. O Lazer do resultado principal tem só as linhas com preço nos três países (E84): com o Lazer completo, Fort Worth vai de 175 para 193 horas.
- **Salário-família e abono do PIS pelo limite de renda (E139):** a conta usa o salário do meio, então cada um entra inteiro ou não entra. O abono decide se a conta de Capivari chega perto de fechar: com ele, o básico leva 101% da renda; sem ele, levaria 106%. A conta supõe 12 meses trabalhados e 5 anos de cadastro no PIS.
- **As horas do ano descontam as férias a que a pessoa tem direito, não as de fato tiradas (E135):** 6,4% no Brasil, 4,2% nos EUA e 3,8% na China. Na China se tiram menos dias (6,29, contra 10 de direito), então as horas de lá saem um pouco baixas. As pesquisas domiciliares contam férias de menos e não servem para isso.
- **A prestação da casa descontada a inflação supõe que o salário acompanha a inflação por 30 anos (E70):** se o salário crescer menos, a casa pesa mais do que o número mostra.
- **Menos níveis de renda que lugares (E86):** no Brasil e nos EUA, o lugar pobre e o rural têm quase a mesma renda, e Belo Horizonte fica só 1,3% acima de São Paulo. Dos seis lugares de cada país, sobram na prática quatro níveis no Brasil e cinco nos EUA.
- **A auditoria da PPC usa a PPC de base PIB do FMI (E89):** a de consumo das famílias e a por tipo de gasto do Banco Mundial não abriram, e o tamanho dessa diferença não foi medido; perto da distância da H1 (−43,0% no Brasil e −32,9% na China), ela dificilmente inverte a direção.
- **Comparação com Anker e MIT por valores brutos:** no Brasil, o WWF vai a bruto pela regra completa do INSS, do imposto e dos benefícios; na China e nos EUA, pelos descontos do salário de hoje. Quando a fonte não diz se o valor é bruto ou líquido (Jornal da USP, GLWC em Minas Gerais), a diferença pode estar inflada.
- **Dados oficiais dos três governos não têm auditoria independente**, e a fase 1 não mede patrimônio, satisfação com a vida nem liberdades no trabalho.

## Como refazer

```
npm run refazer
npm run conferir
```

O dicionário de todas as colunas está em `data/dictionary.csv`; a estrutura das tabelas, em `docs/estrutura-dados.md`; o método, em `docs/metodologia.md`.
