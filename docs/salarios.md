# Salários e horas (tarefa 1.1.3)

12/11/2026. O salário que entra nas horas é o **líquido por hora**: o salário mensal menos impostos e contribuições do trabalhador, dividido pelas horas efetivas da pesquisa do país, nunca por 160 (PRD, seção Definições). A população de referência é quem trabalha em tempo integral. `data/wages.csv` é montado por `node src/salarios/salarios.mjs` e tem uma linha por lugar, grupo, caso (E59) e caminho da casa (E60): o grupo `referencia` nos 15 lugares e, na China, o grupo `horas_lei`, com as 40 horas da lei. Não há cenário de todos os ocupados: saiu na E62, porque o questionário usa o caso de quem responde (E52).

## Média ou mediana, e quais horas

| País | Salário bruto | Média ou mediana | Horas por semana | Fontes |
|---|---|---|---|---|
| Brasil | RAIS 2025, por município do estabelecimento: R$ 1.836,11 (Bom Jardim) a R$ 3.268,86 (Belo Horizonte) por mês, mais 13º e terço de férias (E57) | **Mediana** dos empregos com carteira e dos servidores estatutários de 40 a 44 horas contratadas (E58, E83) | 42,75 efetivas no trabalho principal, de quem tem carteira ou é estatutário e trabalha em tempo integral (35 horas habituais ou mais), pelos microdados da PNAD Contínua de 2025 (E77, E83) | `br-mte-rais-2025-vinculos`, `br-ibge-pnadc-microdados-2025` |
| EUA | ACS: US$ 51.449 (Jefferson County, TX) a US$ 77.768 (Hennepin County) por ano; Fountain County pela ACS de 5 anos (2020-2024), levada a 2025 pelo CPI-U | **Mediana** de quem trabalhou em tempo integral o ano todo | 41,9 efetivas de quem costuma trabalhar em tempo integral (CPS, 2025, média de 11 meses) | `us-acs-b20018`, `us-acs5-2024-b20018`, `us-bls-cps-horas`, `cesta-bls-cuur0000sa0` |
| China | Anuários e avisos oficiais: 5.160 元 (Tancheng) a 12.577 元 (Xangai) por mês, já com a média das privadas; Xangai de todas as unidades urbanas; nas outras cidades, a média das não privadas e das privadas, com 38,5% de peso para as privadas (E75); no rural (Tancheng), o salário das privadas de Linyi (E76); Zhengzhou e Hengshui com o salário de 2025 publicado; Linyi (2024) levada a 2025 pelo crescimento do salário das privadas de Shandong (E79) | **Média**: a China não publica mediana nas fontes achadas | 48,6 efetivas nas empresas da China urbana (2025); no grupo `horas_lei`, as 40 da lei | `cn-sh-rsj-pjgz-2025`, `cn-zz-tjnj-2024-0202`, `cn-hz-tjj-pjgz-2025`, `cn-hb-tjnj-2025-0408`, `cn-sd-tjnj-2025-0408`, `cn-ha-tjnj-2024-0416`, `cn-hz-tjj-pjgz-2025-siying`, `cn-hb-tjj-gongzi-2024`, `cn-sd-tjnj-2025-0409`, `cn-peso-privadas-sd-2024`, `cn-nbs-2025`, `cn-gov-40h`, `cesta-nbs-cpi` |

O Brasil e os EUA usam mediana, e a China, média. A média fica acima da mediana quando poucos ganham muito, então o salário por hora da China sai mais alto que o de um trabalhador típico, e as horas para a cesta saem mais baixas. Esse viés vai para os limites de cada número. No Brasil, desde a E77, as horas e o salário são do mesmo grupo de tempo integral.

## Limites a levar para a página de método

- RAIS: só emprego com carteira; quem trabalha sem carteira fica de fora, o que sobe o salário onde há mais informalidade (Itacoatiara e Bom Jardim).
- Terço de férias: se a remuneração média da RAIS já o inclui no mês em que foi pago, a E57 conta essa parte duas vezes (cerca de 2,8% no ano).
- China: sem dado oficial da parte do bônus anual no salário médio [cn-stats-gongzi-zonge], então o bônus não sai à parte (E53, Q11) e o imposto pode sair um pouco maior. Em Hengshui, a base da seguridade de 2025 não tem fonte, a previdência e a saúde seguem a regra nacional, e a base do fundo vem da imprensa; o salário fica longe de qualquer piso ou teto conhecido. Em Hengshui e em 郯城县, falta o porte da cidade que define a dedução de aluguel (800 ou 1.100 元), então não há linha `aluguel` nesses dois lugares.
- EUA: falta fonte de que Hennepin County e Minneapolis não cobram imposto de renda local; a mediana de Nova York é da região metropolitana, e o imposto é o da cidade (E54). O imposto predial da cesta entra na dedução detalhada federal com os impostos locais (E72), mas não nas deduções estaduais.
- Juros da dedução: média real dos juros dos 30 anos do financiamento (E70); no começo do financiamento os juros são maiores, e a dedução também.
- Horas por mês: as horas efetivas por semana vezes 4,348 (365,25 ÷ 7 ÷ 12) contam as férias como semanas trabalhadas (os feriados já entram, porque a semana com feriado tem menos horas efetivas): no Brasil, onde a lei dá 30 dias de férias (CLT, art. 130), o salário por hora sai cerca de 8% baixo; na China, com 5 a 15 dias úteis de férias pagas, de 2% a 6%; nos EUA, a lei não garante férias pagas (revisão 1.1.7, S8; conta refeita na releitura da página do método, 19/11/2026).
- China, cenário das 40 horas da lei: supõe que a hora extra além das 40 horas não é paga; se for paga com o adicional da lei, o salário por hora do cenário sobe (S9).
- EUA, cenário com creche: o crédito federal por despesa de creche não é calculado, e o líquido sai de 1% a 2,4% baixo nesse cenário (S10).
- EUA: o lugar pobre (Jefferson County) fica abaixo do rural (Fountain County) só pela estimativa de 1 ano da ACS, com margem de erro maior; na de 5 anos, a ordem pode mudar (S11).
- Lugar mediano no fio da navalha: a renda das cidades vizinhas na fila é quase igual, e o que vem preso ao nome escolhido, como o piso salarial do estado de São Paulo, pesa mais no resultado que a diferença de renda (F4).

## Levantamento (1.1.3)

Os insumos do levantamento (regras de imposto, salário do Brasil, fontes e buscas, arquivos brutos) estão em `src/salarios/insumos/`.

- **Salário de tempo integral no Brasil (E58), RAIS 2025:** mediana da remuneração média mensal nominal dos vínculos ativos em 31/12, com 40 a 44 horas contratadas, sem trabalho parcial nem intermitente, pelo município do estabelecimento. "Com carteira" são os tipos de vínculo da CLT urbanos e rurais, por prazo indeterminado e determinado (10, 15, 20, 25, 60, 65, 70, 75), o temporário da Lei 6.019 (50), o aprendiz (55) e o prazo determinado da Lei 9.601 (90); desde a E83 entram também os estatutários (30, 31 e 35); ficam fora avulsos, diretores e contratos temporários de órgão público. Roteiros em `src/salarios/rais/` (`roda.sh` baixa e filtra; `mediana.py` resume); resumo em `src/salarios/rais/rais2025_resumo.csv` [br-mte-rais-2025-vinculos].

| Lugar | Vínculos de tempo integral (carteira e estatutários) | Mediana mensal (R$) | Média (R$) | p25 a p75 (R$) | Só carteira: vínculos e mediana (R$) |
|---|---|---|---|---|---|
| São Paulo | 4.141.429 | 3.227,78 | 5.941,58 | 2.199,84 a 6.166,49 | 3.760.538; 3.004,76 |
| Capivari | 14.331 | 2.895,47 | 3.700,69 | 2.202,94 a 4.310,59 | 11.833; 2.696,53 |
| Belo Horizonte | 1.027.599 | 3.268,86 | 5.580,21 | 2.078,56 a 6.110,08 | 759.071; 2.541,14 |
| Itacoatiara | 5.511 | 1.960,65 | 2.860,09 | 1.570,40 a 3.042,94 | 5.313; 1.952,64 |
| Bom Jardim | 1.987 | 1.836,11 | 2.436,63 | 1.537,98 a 3.036,00 | 1.273; 1.641,97 |

  Só com carteira, Belo Horizonte, o lugar rico pela renda por pessoa, ficava com a mediana abaixo de Capivari; com os estatutários (E83), passa à frente dos outros quatro. A remuneração média da RAIS não traz o 13º; se ela já incluir o terço de férias no mês em que foi pago, somar o terço pela E57 conta essa parte duas vezes (cerca de 2,8% a mais no ano). Limite a escrever.
- **Impostos e contribuições:**
    - Brasil: conta em `src/salarios/impostos_br.mjs`, com testes. Base anual da E57; o 13º paga imposto à parte, só na fonte, com o INSS e os dependentes [br-lei-8134-art16]; o resto vai ao ajuste anual pelo maior entre as deduções legais e o desconto simplificado de 20% [br-lei-9250-art10]. Na família com 1 trabalhador, o cônjuge sem renda e os 2 filhos são dependentes, como a lei permite.
    - EUA: parte federal em `src/salarios/impostos_us.mjs`, com testes. Texas sem imposto de renda de pessoa física [us-tx-const-art8-24a]. Estados e cidades em `src/salarios/impostos_us_estados.mjs`, com testes. Indiana: 3% do estado e 2,1% de Fountain County sobre a renda menos as isenções [us-in-dor-it40-2025; us-in-dor-ct40-2025]. Nova York: estado e cidade, com a planilha de renda alta das instruções do IT-201 [us-nydtf-it201i-2025]. Minnesota: o crédito por filho não chega aos casos (a família passa de US$ 70.232); falta fonte de que Hennepin County e Minneapolis não cobram imposto de renda local. As deduções que seguem o caminho da casa entram pela coluna `variante` (E60): a linha sem variante é o caminho do financiamento; em Indiana, a linha `aluguel` tem a dedução de US$ 3.000.
    - China: conta em `src/salarios/impostos_cn.mjs`, com testes. Contribuições do trabalhador por lugar (previdência, saúde e desemprego) e fundo de habitação a 5% (E55, piso nacional [cn-gov-gjj-tiaoli]); imposto anual com 60.000 元 de dedução fixa, as contribuições, 2.000 元 por mês por filho e a moradia pelo caminho da casa (E56, E60); no casal com 2 salários, a divisão de menor imposto. Fontes oficiais chinesas em `src/salarios/insumos/brutos/cn/`.
- **Trabalhadores por família:** saiu da conta com a análise unitária (E52); o que foi levantado fica em `src/salarios/insumos/trabalhadores.csv` como contexto.

## Decisões de método (André, na mesa, 12/11/2026)

| Emenda | Decisão |
|---|---|
| E52 | **Análise unitária:** a conta sai para três casos, 1 adulto e a família de 2 adultos e 2 crianças com 1 ou com 2 trabalhadores. O questionário mostra o caso de quem responde. O número de trabalhadores observado no lugar sai da conta (substitui a E50 e a E51). |
| E53 | **Questões simples, pelas recomendações:** casal declara junto nos EUA e o adulto sozinho como solteiro; a parte paga em dinheiro dos créditos por filho dos EUA vai para transferências; deduções de hora extra e gorjeta fora; bônus anual chinês tributado à parte; base chinesa de julho de 2025; filhos dependentes de quem ganha mais no Brasil; salário por hora = mensal dividido pelas horas efetivas da PNAD. |
| E54 | **Nova York:** imposto do estado e da cidade de Nova York. |
| E55 | **Fundo de habitação chinês (住房公积金) e FGTS:** saem do salário do mês e voltam nos caminhos da casa (E40); taxa mínima de 5% na China. |
| E56 | **Deduções do imposto chinês:** por filho, sim; moradia conforme o caminho da casa; sustento de pais, não; divisão entre os pais pelo menor imposto. |
| E57 | **13º e terço de férias no Brasil:** somados (mensal vezes 13,33 sobre 12), para ficar na base anual dos EUA e da China. |
| E58 | **Tempo integral no Brasil:** RAIS 2025, mediana dos empregos com carteira de 40 a 44 horas contratadas, por município, como a mediana de tempo integral dos EUA. Fica de fora quem trabalha sem carteira, o que tende a subir o salário onde há mais trabalho informal (Itacoatiara e Bom Jardim). O roteiro que baixa e filtra os microdados está em `src/salarios/rais/`. |
| E59 | **Uma linha por caso em `data/wages.csv`** (consequência das E52, E53 e E56): colunas `familia` (`adulto1` ou `ref4`) e `trabalhadores` (1 ou 2), porque o imposto muda com o caso. Valores por trabalhador; o líquido do caso é o líquido da casa dividido pelos trabalhadores. |
| E60 | **Coluna `variante`** (consequência das E5, E40 e E56): deduções que seguem o caminho da casa. Sem variante, o caminho do financiamento (China: juros; Indiana: nenhuma); `aluguel`, o do aluguel (China: 住房租金; Indiana: até US$ 3.000). |
| E61 | **Dedução detalhada nos EUA no caminho do financiamento** (consequência das E53, Q13, e E56: a família usa a opção legal que dá menos imposto). Juros: média anual dos 30 anos do financiamento da cesta (prestações menos o valor financiado, divididas por 30). Federal: juros mais imposto de renda estadual e local, até US$ 40.000 [us-irs-i1040sca-2025]. Nova York: só os juros, porque o estado não aceita abater o próprio imposto [us-nydtf-it196i-2025]. Sem imposto predial, que a cesta não cobra. Só Nova York muda: juros de US$ 17.984 (1 quarto) e US$ 20.919 (2 quartos) por ano passam da padrão; nos outros lugares ficam entre US$ 3.701 e US$ 12.167, abaixo dela. |
| E62 | **Sem cenário de todos os ocupados:** fica só o salário de tempo integral, mais as 40 horas da lei na China; o questionário usa o caso de quem responde (E52). |

## Lugares

Os 6 lugares atuais primeiro. Os 9 novos (emendas E33 a E39) entram depois da segunda rodada do inventário.

## Decisões da revisão crítica (André, 13/11/2026)

- **Salário chinês por tipo de unidade (E75, achado S1):** as unidades privadas pagam de 35% a 50% menos que as não privadas, e o PRD mede os ocupados em tempo integral. O salário de Zhengzhou, Hangzhou e Hengshui passa a ser a média das não privadas e das privadas, pesada pelo emprego. Nenhum nível publica o número de empregados das privadas desde 2020 (o 国家统计局 confirmou que a série acabou); o peso sai de Shandong, a única província com os três números oficiais do mesmo ano: o salário de todas as unidades (90.072 元, a base da seguridade de 2025), o das não privadas (108.131) e o das privadas (61.196). Dá 38,5% de peso para as privadas; Hebei, em 2023, dá 37,7%. Salários das privadas: Zhengzhou 57.559 (2023), Hangzhou 95.545 (2025), Hengshui 50.342 (2024). Xangai já usa todas as unidades.
- **Horas do Brasil (E77, achado S4, 19/11/2026):** as horas de quem tem carteira e trabalha em tempo integral (35 horas habituais ou mais), trabalhando na semana, no trabalho principal: 43,05 por semana (42,75 com os estatutários, desde a E83), pelos microdados da PNAD Contínua de 2025 (`src/salarios/pnadc/horas.py`). Antes, 38,6, de todos os ocupados. Outros recortes: carteira com 40 horas habituais ou mais 43,31; carteira de 40 a 44 horas habituais 41,74; carteira e estatutários 42,75; todos os ocupados em tempo integral 43,34; todos os ocupados trabalhando 38,84; por estado, carteira em tempo integral: SP 43,18, MG 42,94, AM 42,20, PE 43,34.
- **Créditos em dinheiro nos EUA (E78, achado S5, 19/11/2026):** a parte reembolsável do crédito por filho e o crédito por renda do trabalho (EITC, tabela do IRS de 2025, US$ 7.152 no máximo para casal com 2 filhos, até a renda de US$ 64.430) entram no salário líquido, com os créditos estaduais do mesmo tipo (Indiana, 10% do EITC; a sobra do crédito por filho de Nova York). Na família com 1 trabalhador, o líquido passa do bruto em Beaumont, em Fountain County e em Tarrant County. Os programas sociais seguem fora (segunda rodada).
- **Estatutários no salário do Brasil (E83, achado S3, 19/11/2026, por delegação do André):** a mediana da RAIS soma aos vínculos com carteira os servidores estatutários (tipos 30, 31 e 35) de 40 a 44 horas: São Paulo 3.227,78, Capivari 2.895,47, Belo Horizonte 3.268,86, Itacoatiara 1.960,65 e Bom Jardim 1.836,11 por mês (só carteira, na coluna `mediana_so_carteira`). As horas vão ao mesmo grupo, 42,75. Limite: os descontos seguem o INSS do empregado com carteira, e o estatutário paga o regime próprio.
- **Salário chinês de outro ano (E79, achado S7, 19/11/2026):** chega a 2025 pelo crescimento do salário, não pela inflação. Zhengzhou e Hengshui já publicaram 2025 e entram sem correção (Zhengzhou 111.465 e 60.104; Hengshui 88.349 e 51.724, não privadas e privadas); Linyi, sem 2025 legível, sobe 1,3%, o crescimento das privadas de Shandong (61.910).
- **Salário do rural chinês (E76, achado S2):** Tancheng usa o salário das unidades privadas de Linyi, 61.123 元 em 2024, e não mais o das não privadas, 4,1 vezes a renda rural por pessoa do condado.
- **Limite:** o peso de Shandong vale como hipótese para Henan, Zhejiang e Hebei; Zhejiang, mais privada, deve ter peso maior, e o salário de Hangzhou pode estar alto.

## Correções da revisão crítica (1.1.7, E68)

- **Caminho do aluguel nos EUA:** os 5 lugares ganham a linha `variante = aluguel`, sem os juros da casa. Antes, só Indiana a tinha, e Nova York herdava no aluguel a dedução de juros do financiamento (o adulto sozinho ficava com o líquido 4% alto).
- **Plano de saúde antes do imposto nos EUA:** a parte do trabalhador no plano do empregador (a linha de saúde da cesta) sai da base do imposto federal, do estadual e da FICA, como no plano da seção 125. O líquido sobe de 0,6% a 2,4%. O crédito por creche fica de fora, porque mudaria o salário só no cenário com creche.
- **Resolvidos depois:** o salário chinês de todas as unidades, pela média com 38,5% de peso das privadas (E75); as horas de quem trabalha em tempo integral no Brasil, que a PNAD não publica pronta, pelos microdados (E77).
