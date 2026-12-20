# Lugares rico, pobre e rural (tarefa 1.1.6)

**Depois (19/11/2026, emenda E95):** as tabelas completas citadas abaixo como "na pasta de rascunho" estão no repositório, em `data/regioes/`, e `node tools/check.mjs percentis` refaz a fila de cada país e confere o valor, a faixa do acumulado e a regra de escolha de cada um dos 15 lugares.

Rascunho de 12/11/2026, para o André decidir (leaf-1.1.6:G3). A emenda E33 pede 5 lugares por país: maior metrópole, rico, médio, pobre e rural. A metrópole e o médio já estão em `contract/lugares.csv`. Este documento levanta os outros três.

## Régua

É a mesma da região mediana (E24, E26, E31): renda por pessoa, com as unidades ordenadas da mais pobre para a mais rica e a população acumulada. Uma unidade "está no p90" quando o acumulado passa de 90% dentro dela.

- **Brasil:** 5.570 municípios. Renda domiciliar per capita média do Censo 2022 (SIDRA, tabela 10295, variável 13431), com peso pela população residente (tabela 4709, variável 93).
- **EUA:** 3.144 condados. Renda por pessoa da ACS 2020-2024 (tabela B19301), com peso pela população (B01003).
- **China:** 156 das 297 cidades de nível de prefeitura, que somam 61,5% da população urbana. Renda urbana por pessoa (城镇居民人均可支配收入), com peso pela população urbana (城镇常住人口).

As tabelas são as que a tarefa 1.1.4 montou, com os links e as datas de consulta em `docs/regioes.md`. A conta foi refeita do zero e devolveu os mesmos medianos: Capivari, Tarrant County e Zhengzhou.

## Rico: a unidade mais perto do p90 fora da maior metrópole

| País | No p90 | Faixa do acumulado | Renda por pessoa | População | Observação |
|---|---|---|---|---|---|
| Brasil | São Paulo, a própria metrópole | 88,77% a 94,41% | R$ 2.713,36/mês | 11.451.999 | Logo abaixo de São Paulo, até 88,77%, só há municípios pequenos: Iomerê (SC), com 2.877 habitantes, e Anta Gorda (RS), com 5.957. O primeiro com mais de 100 mil é Paulínia (SP): R$ 2.680,07 e 110.537 habitantes, de 88,71% a 88,77%. Logo acima vem Belo Horizonte (MG): R$ 2.748,85 e 2.315.560 habitantes, de 94,41% a 95,55%. |
| EUA | Hennepin County, Minnesota (Minneapolis) | 89,86% a 90,24% | US$ 59.401/ano | 1.269.496 | Fica fora da CBSA de Nova York (os 22 condados da metrópole foram excluídos). |
| China | 杭州 Hangzhou | 89,24% a 91,09% | 86.640 元/ano | 1.083,9 万 | Variante com a parte que falta de cada província, estimada pela 1.1.4 a partir do Anuário de 2025: o p90 passa a 深圳 Shenzhen (84.945 元, de 89,59% a 91,53%) e Hangzhou cai para 93,30% a 94,45%. É o mesmo fio da navalha do médio. |

Decidido pelo André em 12/11/2026: o rico do Brasil é **Belo Horizonte (MG)**, por ser cidade grande como o rico dos outros dois países (emenda E35); nos EUA, **Hennepin County, Minnesota**, e na China, **杭州 Hangzhou**, pela conta das 156 cidades (emenda E38).

## Pobre: entre o p10 e o p15

| País | No p10 | No p15 |
|---|---|---|
| Brasil | Belo Campo (BA): R$ 746,56/mês, 18.412 habitantes, de 9,99% a 10,00% | Goiana (PE): R$ 839,04/mês, 81.055 habitantes, de 14,97% a 15,01% |
| EUA | Jefferson County, Texas (Beaumont): US$ 32.101/ano, 253.878 habitantes, de 9,94% a 10,02% | McCormick County, Carolina do Sul: US$ 33.965/ano, 9.760 habitantes, de 15,00% a 15,00% |
| China | 衡水 Hengshui (河北): 41.144 元/ano (renda de 2024), 240,24 万 urbanos, de 9,76% a 10,17% | 张家口 Zhangjiakou (河北): 43.435 元/ano (renda de 2024), 277,68 万 urbanos, de 14,98% a 15,45% |

Na variante chinesa com a parte que falta de cada província, os blocos estimados ocupam o p10 (resto de 新疆) e o p15 (resto de 河南), que não têm nome de cidade. As cidades com nome mais perto passam a ser 商丘 Shangqiu (9,29% a 9,70%) e 达州 Dazhou (16,42% a 16,72%). As cidades que faltam tendem a ser mais pobres, então a tabela de 156 cidades põe o p10 e o p15 chineses acima do que seriam com o país inteiro.

Decidido pelo André em 12/11/2026 (emenda E37): o pobre é o p10 com piso de 100 mil habitantes. Brasil: **Itacoatiara (AM)**, R$ 734,27, 103.598 habitantes, de 9,27% a 9,32%. EUA: **Jefferson County, Texas**. China: **衡水 Hengshui**, pela conta das 156 cidades. O piso não muda os EUA nem a China. Com população parecida com a do médio, o pobre iria a San Bernardino (EUA) e a Baoding (China), perto do p15, por isso esse critério ficou de fora. As contas estão em `pobre-min.mjs` e `pobre-min.txt`, na pasta de rascunho (`scratchpad/1.1.6/`).

## Rural: classificações oficiais encontradas

| País | Classificação | Unidade | O que diz | Consulta |
|---|---|---|---|---|
| Brasil | Censo 2022, população residente por situação do domicílio, urbana ou rural ([SIDRA, tabela 9923](https://apisidra.ibge.gov.br/desctabapi.aspx?c=9923)) | Município (5.570) | Dado do universo; permite saber a parte rural da população de cada município. | 12/11/2026, pelo Chrome (a API recusa o terminal com bloqueio de robô) |
| Brasil | IBGE, [Proposta Metodológica para Classificação dos Espaços do Rural, do Urbano e da Natureza no Brasil](https://www.ibge.gov.br/geociencias/organizacao-do-territorio/tipologias-do-territorio/15790-classificacao-e-caracterizacao-dos-espacos-rurais-e-urbanos-do-brasil.html) (2023) | Escala municipal e intramunicipal | 16 tipos em três categorias (urbana, rural e natureza). O próprio IBGE marca como experimental, "em fase de teste e sob avaliação". | 12/11/2026, pelo Chrome |
| EUA | USDA ERS, [Rural-Urban Continuum Codes 2023](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes/documentation) | Condado (3.144) | Códigos 1 a 3: condados metropolitanos (1.186). Códigos 4 a 9: não metropolitanos (1.958 condados, 45,8 milhões de pessoas em 2020), separados pela população urbana do condado e pela vizinhança com uma metrópole. Os códigos 8 e 9 têm menos de 5 mil pessoas em área urbana. | 12/11/2026, pelo terminal |
| China | 国家统计局, [统计上划分城乡的规定](https://www.stats.gov.cn/sj/tjbz/gjtjbz/202302/t20230213_1902742.html) (em vigor desde 1/8/2008) | Comitê de moradores ou de aldeia | O território se divide em 城镇 (城区 e 镇区) e 乡村, o que fica fora do 城镇. A renda rural por pessoa (农村居民人均可支配收入) sai nos boletins das cidades e dos condados. | 12/11/2026, pelo terminal |

Decidido pelo André em 12/11/2026 (emenda E34): o rural é o lugar do meio entre os que o país classifica como rurais, pela renda por pessoa ponderada pela população. Brasil: municípios onde mais da metade mora em situação rural (Censo 2022). EUA: códigos 8 e 9 do USDA. China: condados (县), pela renda rural por pessoa. Próximo passo: baixar as tabelas, com o OK do André, e levantar a renda rural dos condados chineses.

## Rural do meio (E34)

| País | Rural do meio | Renda por pessoa | População | Faixa do acumulado | Conjunto rural |
|---|---|---|---|---|---|
| Brasil | Bom Jardim (PE), 52,8% dos moradores em situação rural | R$ 690,72/mês | 37.629 | 49,84% a 50,15% | 1.097 municípios com maioria rural, 11.971.164 pessoas |
| EUA | Fountain County, Indiana (código 8: menos de 5 mil pessoas em área urbana, vizinho de metrópole) | US$ 32.433/ano | 16.617 | 49,91% a 50,07% | 1.055 condados com código 8 ou 9, 10.727.148 pessoas |
| China | 郯城县 (Tancheng), em 临沂 (Linyi), Shandong (E43, E48) | 22.998 元/ano (renda rural, 2025) | 474 mil rurais | 临沂 de 49,60% a 51,04% entre as cidades; 郯城县 de 45,49% a 59,84% entre os 9 condados | 184 cidades com 68,2% da população rural do país |

Confirmados pelo André em 12/11/2026 (emenda E39): **Bom Jardim (PE)** e **Fountain County, Indiana**. O piso de 100 mil habitantes do pobre não vale para o rural.

- **Brasil:** a situação do domicílio vem do Censo 2022 ([SIDRA, tabela 9923](https://apisidra.ibge.gov.br/desctabapi.aspx?c=9923)), lida em 12/11/2026 pela API do IBGE no Chrome do André, com o OK dele. A conta foi feita na própria aba, com a renda (tabela 10295) e a população (tabela 4709) da mesma API. Os totais batem: 203.080.756 pessoas, 25.572.339 no rural, e a mediana geral repete Capivari. Vizinhos na fila: Palmácia (CE), de 49,75% a 49,84%, e Farias Brito (CE), de 50,15% a 50,30%. A renda do rural do meio fica abaixo do p10 do país inteiro (Belo Campo, R$ 746,56).
- **EUA:** os códigos vêm do arquivo `2023-rural-urban-continuum-codes.csv` do [USDA ERS](https://www.ers.usda.gov/data-products/rural-urban-continuum-codes), com 629.322 bytes, baixado pelo terminal em 12/11/2026 com o OK do André. Todos os 3.144 condados da tabela de renda têm código. Vizinhos na fila: McPherson County, Nebraska (475 pessoas), e Page County, Virginia (23.727 pessoas). Com todos os não metropolitanos (códigos 4 a 9), a variante descartada na E34, o meio seria Jackson County, Texas (US$ 33.242).

## Renda média-alta: Palhoça e dois lugares do mesmo porte (E108 a E110)

Palhoça (SC) entrou como sexto tipo de lugar por escolha do André, militante do PCdoB na cidade, para o material servir à prática do partido ali. Na fila dos 5.570 municípios pela renda média por pessoa do Censo 2022, com a população como peso, Palhoça (R$ 2.029,43 por mês, 222.598 habitantes) fica entre 72,618% e 72,727% da população: o alvo dos outros países é o meio dessa faixa, 72,67%.

A regra do lugar do meio (a unidade cuja faixa contém o alvo) daria Cook County, Illinois (Chicago, 5,2 milhões de habitantes) e Wuhan (武汉, 11,8 milhões urbanos): metrópoles, que comparariam Palhoça com a vida de cidade grande. Por isso a regra é a do porte parecido, como o piso de população que o lugar pobre já usa:

| País | Regra | Lugar | Renda | População | Faixa do acumulado |
|---|---|---|---|---|---|
| EUA | o condado mais perto do alvo entre os de 100 mil a 500 mil habitantes numa região metropolitana (códigos rurais-urbanos 1 a 3 do USDA, 2023) | Butler County, Pennsylvania, na região de Pittsburgh | US$ 49.125 por ano (ACS 2020-2024, B19301) | 197.254 | 72,562% a 72,621% |
| China | a cidade mais perto do alvo entre as 95 das 156 cidades com dado que têm até 3 milhões de habitantes urbanos (a menor da tabela tem 375 mil) | Lishui (丽水), Zhejiang | 64.895 yuan por ano de renda disponível urbana (boletim de 2025 da cidade) | 1,70 milhão urbanos | 70,96% a 71,25% |

Como Palhoça na região de Florianópolis, Butler County fica na região metropolitana de Pittsburgh. Na China, as cidades de nível de prefeitura são grandes: Lishui é das menores da fila perto do alvo e fica 1,4 ponto abaixo dele. Nos EUA, Washington County (Wisconsin) fica a 0,11 ponto do alvo, quase empatado com Butler County (0,05), e a renda dos dois difere em US$ 19 por ano, dentro da margem de erro da pesquisa. `node tools/check.mjs percentis` refaz as três escolhas a partir das tabelas de `data/regioes/`.

## Limites

- O p90 do Brasil cai dentro de São Paulo, então o rico brasileiro sai da vizinhança da metrópole na fila, e não do p90 exato.
- Na China, renda e peso são de 2025 na maior parte das cidades e de 2024 em outras (a coluna `ano` da tabela da 1.1.4 marca cada caso).
- As contas estão em `percentis.mjs` e `saida.txt`, na pasta de rascunho desta sessão (`scratchpad/1.1.6/`), e leem as tabelas da 1.1.4 sem alterá-las.
