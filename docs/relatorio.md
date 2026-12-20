# Relatório final da fase 1

Quantas horas de trabalho por mês uma família precisa para pagar uma vida digna em 15 lugares do Brasil, da China e dos EUA, em 2025. Todos os números saem de `node src/build.mjs` (tabelas `out/dlh.csv`, `out/validation.csv` e `out/ppp_audit.csv`) e do painel em `data/dwi.csv`; são contas do WWF (tipo `conta_propria`) sobre os preços, salários e impostos do inventário, cada um com fonte, data e tipo de dado em `data/`. Remedidos em 19/11/2026.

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
| São Paulo | 538 | 609 | 540 | 293 | 145% | −2.900 reais |
| Belo Horizonte | 502 | 558 | 504 | 280 | 135% | −2.304 reais |
| Capivari (mediano) | 384 | 462 | 389 | 162 | 103% | −194 reais |
| Itacoatiara | 688 | 768 | 693 | 316 | 185% | −3.418 reais |
| Bom Jardim | 689 | 745 | 694 | 308 | 185% | −3.207 reais |
| Xangai | 386 | 398 | 403 | 177 | 91% | 1.845 yuan |
| Hangzhou | 314 | 346 | 332 | 138 | 74% | 5.031 yuan |
| Zhengzhou (mediano) | 287 | 321 | 306 | 104 | 68% | 4.166 yuan |
| Hengshui | 321 | 370 | 344 | 112 | 76% | 2.515 yuan |
| Tancheng | 362 | 436 | 384 | 132 | 86% | 1.264 yuan |
| Nova York | 243 | 296 | 210 | 156 | 67% | 3.352 dólares |
| Hennepin County (Minneapolis) | 167 | 227 | 146 | 89 | 46% | 5.710 dólares |
| Tarrant County (Fort Worth, mediano) | 183 | 221 | 158 | 109 | 50% | 4.470 dólares |
| Jefferson County (Beaumont) | 187 | 217 | 153 | 97 | 51% | 3.768 dólares |
| Fountain County | 210 | 270 | 171 | 129 | 58% | 3.153 dólares |

## Conclusões comparativas

1. **No lugar mediano, a família brasileira precisa de mais horas que a chinesa, e a chinesa de mais que a americana:** 384 horas em Capivari, 287 em Zhengzhou e 183 em Fort Worth. Cada trabalhador faz, por mês, 185,9 horas no Brasil, 211,3 na China e 182,2 nos EUA, então o comprometimento é de 103%, 68% e 50%. O que difere entre as fontes: o salário do Brasil é a mediana de um registro administrativo de empregos formais (RAIS), o dos EUA a mediana de uma pesquisa domiciliar (ACS) e o da China a média de unidades de trabalho urbanas (国家统计局), que fica acima da mediana e favorece a China; as horas da China são as efetivas das empresas, mais longas que as da lei.
2. **Com as horas da lei chinesa (40 por semana), Zhengzhou cai de 287 para 236 horas e Xangai de 386 para 317** (variante `horas_lei`). A jornada efetiva de 48,6 horas por semana estica a renda do mês; com a da lei, o salário por hora sobe (de 30,63 para 37,21 yuan em Zhengzhou) e as horas para a cesta caem. As duas medidas vêm do mesmo 国家统计局; a diferença é o que se considera jornada normal.
3. **No Brasil, os lugares pobre e rural pedem quase o dobro de horas do mediano:** 688 em Itacoatiara e 689 em Bom Jardim, contra 384 em Capivari, com comprometimento de 185%. O salário por hora é 10,80 e 10,12 reais, contra 15,85 em Capivari. O que difere entre as fontes: a casa de Itacoatiara e de Bom Jardim segue o preço de Manaus e de Jaboatão, porque as duas cidades têm menos de 10 anúncios (E71), o que deve pôr o custo acima do local.
4. **A creche pesa mais no Brasil:** com creche, a família com 2 trabalhadores soma 78 horas a mais em Capivari, 38 em Fort Worth e 34 em Zhengzhou. A creche custa 1.184 reais por mês em Capivari, 1.001 yuan em Zhengzhou (740 da taxa e 261 da refeição) e 882 dólares em Fort Worth, sem a reserva de 5%. O que difere entre as fontes: no Brasil, o preço vem de uma plataforma privada sem método publicado, com o valor do estado usado para o município; na China, da creche de preço controlado (普惠托育), com a refeição à parte (E82); nos EUA, da mediana da base nacional de preços de creche do Departamento do Trabalho (NDCP, E44).
5. **Alugar em vez de comprar muda pouco nos EUA e muito no Brasil:** 552 horas com aluguel contra 384 com a casa financiada em Capivari, 183 contra 183 em Fort Worth, 345 contra 386 em Xangai. No Brasil, a prestação da casa é a média real das prestações do SAC com a TR (E70, E73) e o FGTS paga parte dela (515 reais por mês em Capivari, E55); o aluguel de Capivari segue o de Campinas (E71). Nos EUA, o aluguel bruto do Census já inclui luz e água.
6. **Contra os salários dignos publicados, o WWF fica acima do método Anker em 7 de 8 lugares e abaixo do MIT nos EUA** (`out/validation.csv`, com o custo já sem a parte da prestação que o fundo de habitação paga e os valores publicados levados a 2025 pela inflação do país): −9% em Capivari e +27% em São Paulo contra o Anker e Cebrap de junho de 2024 (×1,0518 pelo IPCA), e até +112% em Itacoatiara contra o valor de Roraima lido no Jornal da USP; +29% em Zhengzhou, +81% em Hangzhou e +100% em Xangai contra o GLWC; de −13% a −33% contra o MIT, com uma exceção, o adulto sozinho de Nova York (+1%). O que difere entre as fontes: o Anker usa o aluguel de uma moradia decente local, os outros gastos pela proporção observada nas famílias e de 1,53 a 1,78 trabalhador por família nas estimativas comparadas, e o WWF compra a casa, soma listas normativas de Outros e Lazer e divide por 2 trabalhadores; o MIT usa o aluguel justo do HUD e o carro, e o WWF a casa comprada e o transporte público.
7. **A PPC esconderia a ordem real do esforço** (`out/ppp_audit.csv`, E88): em dólares, pelo câmbio ou pela PPC do FMI, a cesta é mais cara nos EUA (4.521), depois na China (1.434 pelo câmbio, 3.033 pela PPC) e no Brasil (1.181 e 2.583); em horas, a ordem se inverte (384, 287 e 183). A cesta do WWF custa no Brasil 42,9% menos do que a PPC indica, e na China 32,9% menos, em relação aos EUA. O que difere entre as fontes: a PPC do FMI é de base PIB e mede a cesta média de consumo; a do WWF é uma cesta de necessidades, com casa comprada e saúde e escola pagas do bolso só onde não há serviço público.
8. **O painel aponta na mesma direção das horas, com medidas mais distantes entre si** (`data/dwi.csv`): horas trabalhadas por ano de 1.994 no Brasil, 2.328 na China e 1.789 nos EUA (2023); Gini de 0,503, 0,361 e 0,418; 23,7%, 12,2% e 4,5% da população sem dinheiro para uma dieta saudável (2024). O Gini é do ano da pesquisa de cada país (2022 na China) e, na China, mede renda ou consumo conforme a base do Banco Mundial, por isso fica marcado como medida parecida; o deslocamento casa e trabalho ficou sem dado comparável nos três países.

## Limites e incertezas

Cada limite, com o efeito provável no resultado. A lista inteira está no PRD; aqui ficam os que mais mexem nos números acima.

- **Salário médio na China, mediano no Brasil e nos EUA:** a média fica acima da mediana, então as horas da China saem baixas, a favor da China.
- **Preço da casa emprestado da cidade grande nas cidades pequenas do Brasil (E71):** as horas de Itacoatiara, Bom Jardim e, no aluguel, de Capivari devem sair altas.
- **Listas de Outros e de Lazer sem preço na China (E65):** férias perto do mar, atividades pagas das crianças e festa de aniversário ficaram fora; nos EUA essas linhas pesam de 5% a 11% da cesta, então a China sai baixa nessa medida. O Lazer do resultado principal tem só as linhas com preço nos três países (E84): com o Lazer completo, Fort Worth vai de 183 para 201 horas.
- **Horas do mês contam as férias como semanas trabalhadas:** no Brasil, onde a lei dá 30 dias de férias (CLT, art. 130), o salário por hora sai cerca de 8% baixo; na China, com 5 a 15 dias úteis de férias pagas, de 2% a 6%; nos EUA, a lei não garante férias pagas. As horas saem altas, mais no Brasil.
- **A prestação da casa descontada a inflação supõe que o salário acompanha a inflação por 30 anos (E70):** se o salário crescer menos, a casa pesa mais do que o número mostra.
- **Quatro níveis de renda, não cinco, no Brasil e nos EUA (E86):** os lugares pobre e rural têm quase a mesma renda, e Belo Horizonte fica só 1,3% acima de São Paulo.
- **A auditoria da PPC usa a PPC de base PIB do FMI (E89):** a de consumo das famílias e a por tipo de gasto do Banco Mundial não abriram, e o tamanho dessa diferença não foi medido; perto da distância da H1 (−42,9% no Brasil e −32,9% na China), ela dificilmente inverte a direção.
- **Comparação com Anker e MIT por valores brutos:** a conversão do WWF para bruto usa os descontos do próprio WWF; quando a fonte não diz se o valor é bruto ou líquido (Jornal da USP, GLWC em Minas Gerais), a diferença pode estar inflada.
- **Dados oficiais dos três governos não têm auditoria independente**, e a fase 1 não mede patrimônio, satisfação com a vida nem liberdades no trabalho.

## Como refazer

```
node src/salarios/salarios.mjs
node src/cesta/build.mjs
node src/build.mjs
node tools/check.mjs repro
```

O dicionário de todas as colunas está em `data/dictionary.csv`; a estrutura das tabelas, em `docs/estrutura-dados.md`; o método, em `docs/metodologia.md`.
