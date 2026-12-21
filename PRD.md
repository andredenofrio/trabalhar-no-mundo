# DWWF — PRD da fase 1

12/11/2026 · André Denófrio
Cópia do Claude Doc https://claude.ai/artifact/HEhteUzbibnmN3Ns24DjUE (revisão 19, mais as emendas de 12/11/2026). A aba Metodologia do Doc está copiada em `docs/metodologia.md`. Se os dois divergirem, vale o Doc.

## Objetivo

O DWWF mede quantas horas de trabalho pagam uma vida digna em cada país e quanto do bem-estar chega ao trabalhador sem depender da renda individual.

- **Pergunta central:** horas de trabalho por mês para pagar uma cesta de vida digna, por região e tipo de família.
- **Pergunta complementar:** quanto da riqueza produzida volta como renda, serviços públicos, proteção social e tempo livre.
- **Não mede:** qual sistema econômico é melhor. Não tem nota única de 0 a 100.
- **Países:** Brasil, China e EUA. É uma proposta metodológica até passar por revisão externa.

A crítica da economia política, em especial a marxista, é o crivo do estudo inteiro. Cada escolha de cesta, preço, população e indicador passa por ela. Ela não vira uma métrica separada nem uma perspectiva a mais.

## Escopo da fase 1

A fase 1 calcula as horas para uma vida digna em 18 lugares, 6 por país: a maior metrópole, um lugar rico, uma cidade de renda média-alta, a região mediana, um lugar pobre e um lugar rural (emendas E33, E108 e E110).

- Inventário de fontes de todos os indicadores obrigatórios.
- Cesta digna para a família de referência, com preços locais.
- Horas, parte da jornada e renda que sobra nos 18 lugares, comparadas com Anker e MIT.
- Painel com os indicadores que cobrem os 3 países, sem nota agregada.
- Auditoria simples da PPC.
- Página do método e página do questionário.

O que fica para depois está no backlog, no fim deste documento.

## Entregáveis

São duas páginas públicas, a do método e a do questionário, e um repositório que refaz todos os números.

| # | Entregável | Onde fica | Fase |
| --- | --- | --- | --- |
| 1 | Inventário de fontes: indicador, região, valor, unidade, ano, instituição, link, população, acesso e limites | Repositório e página do método | 1 |
| 2 | Documento metodológico: definições, fórmulas, cestas e decisões | Página do método | 1 |
| 3 | Horas para uma vida digna, com valores intermediários | Repositório e página do método | 1 |
| 4 | Comparação: horas, parte da jornada e renda que sobra | Página do método | 1 |
| 5 | Painel de bem-estar e trabalho | Página do método | 1, parcial |
| 6 | Auditoria da PPC | Página do método | 1, simples |
| 7 | Código, dicionário de dados, tabelas e instruções | Repositório | 1 |
| 8 | Questionário em perguntas menores da cesta e do painel, cada uma com o contexto na própria pergunta e o peso que a pessoa dá a ela, e o país que combina com esses pesos no fim (E93); cada item aponta para a seção do método. No começo, a pessoa monta a casa (adultos, quem trabalha, crianças de 0 a 2 e de 6 a 11 anos e creche, E98) e escolhe o tipo de lugar (maior cidade, rica, do meio, pobre ou no campo), e as perguntas mostram os números desse lugar nos três países; no fim, vê as vitórias de cada país por tema e o mapa das suas prioridades (E94). As respostas ficam no aparelho da pessoa; no fim, ela escolhe se as envia para o banco do André (opt-in), sem nome, e-mail nem IP na tabela (E28), e vê o seu resultado ao lado da média de quem tem a mesma casa e o mesmo lugar (com botões para tirar cada um) e da média geral. O banco é um Supabase gratuito no nome do André, e o questionário com envio fica no Vercel pessoal dele, porque a página publicada como Artifact não fala com servidor externo (E94, que revoga o envio desligado da E92) | Página do questionário | 1 |
| 9 | Relatório final com limites e incertezas | Página do método | Fim da fase 1 |

## Definições e fórmulas

Todo o cálculo usa a moeda local. A PPC só entra na auditoria, que testa 7 hipóteses (E88), cada uma com direção e tamanho do efeito, ou com o motivo de não ser testável:

- H1: a PPC de consumo dá a mesma razão de custo entre os países que a cesta do WWF
- H2: a moradia comprada custa diferente do aluguel imputado que a PPC usa
- H3: a comida da cesta segue a PPC de alimentos
- H4: os preços das cidades fogem da média nacional da PPC
- H5: os serviços públicos gratuitos mudam a comparação
- H6: a atualização da PPC de 2021 para 2025 muda a conclusão
- H7: câmbio ou PPC mudam a ordem dos países em dinheiro, mas não em horas

Para um trabalhador, C é o custo privado mensal da cesta, W o salário líquido por hora e h as horas efetivas no mês, na média do ano e sem as férias pagas (E135):

```latex
DLH = \frac{C}{W} \qquad \text{Comprometimento} = \frac{DLH}{h} \qquad \text{Renda residual} = W h - C
```

Para uma família com trabalhadores i, cada um com salário por hora W_i e horas h_i, as horas necessárias usam o salário médio ponderado pelas horas:

```latex
H_f = \frac{C_f}{\bar{W}}, \qquad \bar{W} = \frac{\sum_i W_i h_i}{\sum_i h_i}, \qquad \text{Comprometimento}_f = \frac{C_f}{\sum_i W_i h_i}
```

- **Salário líquido:** salário menos impostos e contribuições do trabalhador (nos EUA, mais os créditos pagos em dinheiro pelo imposto de renda, E78; no Brasil, mais o salário-família e o abono do PIS de quem ganha até o limite de cada um, E139, e com o terço de férias uma vez só, porque a RAIS já o traz, E141), dividido pelas horas efetivas da pesquisa domiciliar, sem as férias pagas (E135) e nunca por 160.
- **Transferências em dinheiro** como Bolsa Família, EITC e 低保 entram na renda, em linha separada.
- **Serviços públicos** reduzem o custo C só quando o acesso é efetivo. Um mesmo item nunca entra pelos dois lados.
- **Variante bruta:** salário digno bruto ÷ salário bruto, só para comparar com Anker e MIT, que publicam valores brutos.

Estas fórmulas são a proposta inicial. A conta da família, o tratamento de impostos, transferências e serviços e o nível ampliado ficam para a segunda rodada (pendência 2).

## Cesta digna

Cada item parte de um requisito material fixo e é precificado com preços locais. Família de referência: 2 adultos e 2 crianças, de 2 e 8 anos, com 1 ou 2 trabalhadores: os dois casos são calculados, e o questionário mostra o de quem responde (emenda E52). Variante: 1 adulto.

| Item | Requisito material | Preços no Brasil | Preços na China | Preços nos EUA |
| --- | --- | --- | --- | --- |
| Comida | Quantidades da cesta de dieta saudável da FAO por grupo, iguais nos três países; alimentos da diretriz nacional; escala por idade | DIEESE e IBGE | 商务部 e 农业农村部 | BLS e USDA |
| Moradia | Compra de apartamento de 2 quartos (família) ou 1 quarto (adulto sozinho), com banheiro, água, esgoto e energia; onde o preço é por m², 70 m² e 39 m² de área interna, pela norma inglesa de tamanho mínimo (E64); três caminhos (E40): guardar até comprar à vista, financiar (no mês, a média das prestações com juros, prazo e entrada da modalidade, cada uma descontada a inflação esperada do país, E70; no Brasil, os juros do SFH, 12% ao ano mais TR, E73, e a entrada de 20% da Caixa, E74; mais os custos obrigatórios de quem é dono: seguros do financiamento, imposto predial, seguro da casa nos EUA e condomínio, E72) ou alugar | FipeZAP e IBGE; nas cidades sem o índice, anúncios da própria cidade (E71) | 中指研究院 e 国家统计局 | HUD e Census |
| Saúde | Sistema público onde existe, mais o gasto do bolso; nos EUA, parte do trabalhador no plano do empregador mais o gasto do bolso; plano privado como cenário no Brasil | SUS, POF e ANS | 医保 e gasto do bolso | Prêmio, franquia e MEPS |
| Educação | Escola pública e o que a família paga por fora (material, uniforme, alimentação onde não for gratuita); escola particular como cenário; creche com e sem | IBGE | 国家统计局 | BLS e MIT |
| Transporte | Ir e voltar do trabalho no mês, cada adulto que trabalha: transporte público no resultado principal, carro como segunda dimensão, pelos três caminhos da E40 (comprar à vista, financiar ou usar aplicativo) | Tarifa local | Tarifa local | Tarifa local |
| Energia e água | Energia: consumo residencial médio da cidade (eletricidade, gás de cozinha e aquecimento onde o clima exige) vezes a tarifa com tributos, pela faixa social ou escalonada onde houver. Água: 100 litros por pessoa por dia, vezes a tarifa local de água e esgoto com tributos | ANEEL | Tabelas das cidades | BLS e EIA |
| Comunicação | Um celular com dados 4G por adulto e uma internet fixa por casa, os planos mais baratos das principais operadoras da cidade; o aparelho vai para Outros | Anatel | 工信部 | BLS |
| Outros | Lista normativa de roupa, calçados, higiene, limpeza, móveis, eletrodomésticos e celular, com quantidade e vida útil de cada item | POF | 国家统计局 | BLS |
| Lazer e cultura | Lista normativa com quantidade e frequência de cada item, pelo rascunho com referências publicadas, revisada e aprovada pelo André em 19/11/2026, sem mudança (E30, E91); a oferta pública gratuita conta só onde o acesso é efetivo | A definir com a lista | A definir com a lista | A definir com a lista |
| Reserva | 5% para imprevistos, como no WageIndicator | Conta | Conta | Conta |

Os requisitos da tabela são rascunho. A norma de cada dimensão será definida em conjunto com o André antes do cálculo (pendência 1). O nível digno vem primeiro.

Normas já decididas, com fontes e cenários: aba Metodologia do Doc (`docs/metodologia.md`).

## Regiões, períodos e populações

Só se comparam lugares do mesmo tipo: maior metrópole com maior metrópole, rico com rico, e assim por diante.

| Recorte | Brasil | China | EUA |
| --- | --- | --- | --- |
| Maior metrópole | São Paulo | Xangai | Nova York |
| Lugar rico | Belo Horizonte (MG) | Hangzhou (杭州) | Hennepin County, Minnesota (Minneapolis) |
| Região mediana | Capivari (SP) | Zhengzhou | Tarrant County, Texas (Fort Worth) |
| Lugar pobre | Itacoatiara (AM) | Hengshui (衡水) | Jefferson County, Texas (Beaumont) |
| Lugar rural | Bom Jardim (PE) | Tancheng (郯城县), em Linyi (临沂) | Fountain County, Indiana |

- **Pareamento:** maior metrópole com maior metrópole e região mediana com região mediana. A região mediana é a cidade do meio entre as mais ricas e as mais pobres, pela renda por pessoa dos moradores, nos três países (emenda E23, 12/11/2026); No Brasil, Capivari (SP) ficou no lugar de Fortaleza; nos EUA, Tarrant County, Texas (Fort Worth) (emenda E26). Na China, Zhengzhou (emenda E31).
- **Cinco lugares por país (emenda E33, 12/11/2026):** o rico é a cidade mais perto do percentil 90 fora da maior metrópole; o pobre fica entre os percentis 10 e 15; o rural é o do meio entre os lugares que o país classifica como rurais (emenda E34): municípios com maioria rural no Brasil, condados com menos de 5 mil pessoas em área urbana nos EUA e condados (县) na China. Mesma régua da região mediana: renda por pessoa, ponderada pela população. A escolha é a tarefa 1.1.6. Rico do Brasil: Belo Horizonte (MG), logo acima de São Paulo na fila, porque o p90 cai dentro da metrópole (emenda E35). Pobre: o p10 com piso de 100 mil habitantes: Itacoatiara (AM), Hengshui e Jefferson County, Texas (emenda E37). Ricos dos EUA e da China, no p90: Hennepin County (Minneapolis) e Hangzhou (emenda E38). Rurais do Brasil e dos EUA: Bom Jardim (PE) e Fountain County, Indiana (emenda E39). Rural da China em duas etapas: a cidade do meio pela renda rural e, dentro dela, o condado do meio (emenda E43).
- **Sexto lugar por país (emendas E108 e E110, 20/12/2026):** a cidade de renda média-alta. No Brasil, Palhoça (SC), no percentil 73 da renda por pessoa; nos EUA e na China, o lugar mais perto do mesmo percentil com porte parecido: Butler County, Pensilvânia, e Lishui (丽水), Zhejiang.
- **Ano de referência:** 2025. Valores de outros anos são corrigidos pela inflação oficial e marcados.
- **População:** ocupados em tempo integral. O cenário para todos os ocupados saiu em 12/11/2026 (emenda E62): o questionário usa o caso de quem responde (E52). Média de cidades, de trabalhadores e de famílias nunca se misturam.
- **Horas:** as horas efetivas da pesquisa domiciliar, de quem trabalha em tempo integral. Para a China, dois cenários: 40 h da lei e 48,6 h medidas nas empresas (2025). Nos três países saem as férias pagas a que a pessoa tem direito, conforme o tempo no emprego (emenda E135).
- **Família de referência:** 2 adultos e 2 crianças, de 2 e 8 anos, com 1 ou 2 trabalhadores: os dois casos são calculados, e o questionário mostra o de quem responde (emenda E52). Variante: 1 adulto. Monte sua família (emenda E98): o questionário deixa montar a casa com 1 ou 2 adultos, 1 ou os 2 trabalhando, e até 4 crianças de 0 a 2 e de 6 a 11 anos, com creche; são 45 tipos de casa, com a cesta, o salário e as horas calculados pessoa a pessoa, e a família de referência e o adulto sozinho são três deles, com os mesmos números. Crianças de 3 a 5 e de 12 a 17 anos, idosos, pessoa com deficiência e gravidez ficam de fora, com aviso na tela.

## Painel de bem-estar e trabalho

O painel tem 6 dimensões lado a lado, sem nota agregada. Cada indicador precisa cobrir os 3 países, ou a lacuna fica declarada.

| Dimensão | Indicadores da fase 1 | Situação |
| --- | --- | --- |
| Acesso material | Horas para uma vida digna, renda que sobra; quem alcança a cesta fica para a fase 2 | A calcular |
| Tempo | Jornada efetiva, férias e feriados por lei, deslocamento, trabalho doméstico não pago | Jornada e férias já levantadas; o resto a levantar |
| Distribuição | Gini do Banco Mundial e do WID; parte do trabalho no PIB pela Penn World Table | Levantado |
| Proteção social | Aposentadoria, seguro-desemprego, licenças e cobertura efetiva | Leis já levantadas; cobertura a levantar |
| Serviços públicos | Acesso, qualidade, gasto do bolso e cobertura de saúde | Gasto do bolso levantado; o resto a levantar |
| Resultados | Expectativa de vida, homicídios, IDH, insegurança alimentar, moradia inadequada | Os três primeiros levantados |

O índice de bem-estar da OCDE serve só como lista de dimensões: não cobre a China e tem dados até 2020.

## Fontes e regras de fonte

Todo número carrega o tipo de dado e o link que foi aberto.

- **China:** sempre que possível, dados chineses vêm de fontes chinesas: governo, imprensa e institutos. É uma regra preferencial. Referências internacionais, como OIT, Banco Mundial, Global Living Wage e WageIndicator, entram como método ou estimativa de comparação, sempre com rótulo.
- **Tipo de dado:** observado oficial, estimativa oficial, estimativa de terceiros, conta própria ou hipótese. Cada valor recebe um tipo.
- **Busca esgotada:** a busca só para depois de 3 fontes primárias, uma busca no idioma local e uma alternativa compatível. Aí o dado fica como "não localizado", com data.
- **Sites que recusam o terminal:** o Claude lê a página no Chrome do André, pela extensão Claude in Chrome. CAPTCHA fica com o André, na aba; baixar arquivo só com OK dele. A coluna `acesso` do inventário registra o caminho de cada dado.
- **Dicionário de dados:** nome, definição, unidade, fonte, link, ano, data de consulta, cobertura, população, coleta, transformações, limites e grau de confiança.
- **Bases pagas ou com cadastro** (WageIndicator, LIS e CHFS): só entram com decisão sua.
- **Execução:** a execução vai para o Claude Code, que tem terminal com internet e baixa os microdados.

## Critérios de aceite

Uma entrega só está pronta quando passa no critério da sua linha. Na execução, o unlazy transforma cada critério em verificação.

| # | Entrega | Pronto quando |
| --- | --- | --- |
| 1 | Inventário | Toda linha tem valor, unidade, ano, instituição, link aberto, data de consulta e situação: encontrado, não localizado ou indisponível |
| 2 | Método | Cada fórmula tem um exemplo numérico que o código reproduz |
| 3 | Horas | Os 18 lugares saem do código a partir do inventário, e cada número da página bate com a saída |
| 4 | Comparação | Cada linha diz se é mesma medida, parecida ou diferente, e por quê |
| 5 | Painel | Cada indicador cobre os 3 países ou declara a lacuna; nenhuma nota agregada |
| 6 | Auditoria da PPC | Cada efeito testado mostra direção e tamanho, com o cenário |
| 7 | Repositório | Um comando refaz todas as tabelas, e o dicionário cobre todas as variáveis |
| 8 | Questionário | Cada item aponta para sua seção do método; funciona a 390 px, no tema claro e no escuro; sem o opt-in, nenhuma resposta sai do aparelho |
| 9 | Relatório | Nenhuma conclusão sem número verificável e sem dizer o que muda entre as fontes |

## Limitações e perguntas frequentes

A página do método ganha uma seção própria com os limites da modelagem e as perguntas "por que não usar o modelo X". Cada limite diz o efeito provável no resultado e se ele favorece algum país, quando houver evidência.

**Limites da modelagem, rascunho:**

- A cesta é normativa: mesmo com normas públicas, definir o que é digno é uma escolha.
- Preços e salários vêm de pesquisas e anos diferentes, e alguns recortes são urbanos.
- A China não publica mediana nem distribuição de salários nas fontes achadas; a distribuição completa só vem na fase 2.
- Horas declaradas não são horas medidas, e o trabalho informal é mal captado nos três países.
- Acesso formal a um serviço público não garante acesso efetivo nem qualidade.
- Na China, parte das listas de Outros e de Lazer ficou sem preço, porque os sites de serviço pedem login ou CAPTCHA (emenda E65): férias perto do mar, atividades pagas das crianças e a festa de aniversário. Nos EUA, essas linhas pesam de 5% a 11% da cesta da família, então a cesta da China fica baixa nessa medida.
- As horas por mês descontam as férias a que a pessoa tem direito (6,4% do ano no Brasil, 4,2% nos EUA e 3,8% na China, emenda E135), e não as de fato tiradas: as pesquisas domiciliares contam férias de menos. Na China se tiram menos dias que os de direito, então as horas de lá saem um pouco baixas.
- O salário-família e o abono do PIS seguem o salário do meio de cada lugar, então cada um entra inteiro ou não entra (E139). O abono supõe 12 meses trabalhados no ano e 5 anos de cadastro no PIS.
- O lugar mediano está no fio da navalha: o que vem preso ao nome escolhido, como o piso salarial do estado de São Paulo, pesa mais que a diferença de renda entre as cidades vizinhas na fila.
- Parte dos preços de Outros e de Lazer é nacional ou emprestada de outro lugar (no resultado principal, até 50% do Lazer em Bom Jardim; 35% em Capivari, 47% em Zhengzhou e 33% em Fort Worth), e a energia e a POF usam o dado do estado no lugar do município.
- A prestação da casa descontada a inflação supõe que o salário acompanha a inflação ao longo dos 30 anos (E70).
- No Brasil e nos EUA, os lugares pobre e rural têm quase a mesma renda (Itacoatiara e Bom Jardim; Beaumont e Fountain County, dentro da margem de erro), e Belo Horizonte, o rico, fica só 1,3% acima de São Paulo: os dois países têm 4 níveis de renda, não 5 (E86).
- O Lazer do resultado principal tem só as linhas com preço nos três países; o total completo fica ao lado (E84).
- A auditoria da PPC usa a PPC de base PIB do FMI e compara a comida com a PPC geral, porque a PPC de consumo e a por tipo de gasto do Banco Mundial não abriram; na China, só Xangai tem aluguel (E89).
- Dados oficiais dos três governos não têm auditoria independente.
- A fase 1 não mede patrimônio, satisfação com a vida nem liberdades no trabalho.

**Por que não usar um modelo pronto, rascunho:**

| Modelo | Por que não basta | Como o DWWF usa |
| --- | --- | --- |
| PPC do Banco Mundial | Pesa a cesta média de consumo, não as necessidades, e não diz se uma família paga uma vida digna | Auditoria e comparação |
| Salário digno Anker | Cobertura seletiva: sem EUA e só 8 cidades chinesas; não mede tempo livre nem serviços públicos | Base da cesta e validação |
| WageIndicator | Dados pagos, a partir de 14.250 euros por ano; números dos EUA não publicados | Referência de método, se a pendência 5 liberar |
| MIT Living Wage | Só EUA; soma creche e seguro privado sem par direto no Brasil e na China | Validação nos EUA |
| Better Life Index da OCDE | Sem China, dados até 2020 e não calcula salário digno | Lista de dimensões do painel |
| IDH | Média nacional de saúde, educação e renda; não liga trabalho a custo de vida | Resultado no painel |
| Custo de dieta saudável da FAO e do Banco Mundial | Só comida | Insumo da cesta |
| Salário mínimo necessário do DIEESE | Só Brasil, cesta fixada em 1938 | Comparação no Brasil |
| Linhas de pobreza | Medem sobrevivência, não vida digna, e não estão em horas | Piso de comparação |

O que o DWWF soma: horas de trabalho em vez de moeda, a mesma cesta normativa nos três países, serviços públicos separados do custo privado e um painel sem nota única. A seção está pronta quando responde a cada modelo citado no inventário e cada limite diz o efeito provável no resultado.

## Pendências

O que era óbvio já foi decidido no texto. O que resta, em ordem de quando trava o trabalho (no PLAN.md, cada pendência está ligada à tarefa que ela trava; a 3 virou a tarefa 1.1.4, com um critério automático):

- [x] 1. Definir em conjunto a norma de cada dimensão da cesta: comida, moradia, saúde, educação, transporte, energia, água, comunicação, outros e lazer e cultura. Comida decidida em 12/11/2026: opção C, na aba Metodologia. Moradia: a base é o tempo de trabalho para comprar a casa, que entra no mês como prestação do financiamento, com o aluguel como métrica secundária (12/11/2026); 2 quartos para a família e 1 para o adulto sozinho. Saúde: sistema público onde existe mais o gasto do bolso, com plano privado como cenário no Brasil (12/11/2026). Educação: escola pública mais o que se paga por fora, com escola particular como cenário (12/11/2026). Transporte: transporte público e carro como duas dimensões, com o público como prioridade 1 (12/11/2026). Energia: consumo residencial médio da cidade vezes a tarifa com tributos (12/11/2026). Água: 100 litros por pessoa por dia vezes a tarifa local (12/11/2026). Comunicação: um celular com dados por adulto e uma internet fixa por casa (12/11/2026). Outros: lista normativa de itens com quantidade e vida útil; móveis e eletrodomésticos entram quando a maioria das famílias do país os possui, e o resto o André revisa numa tabela antes do preço (12/11/2026). Lazer e cultura: lista normativa com quantidade e frequência, que o André revisa numa tabela antes do preço (12/11/2026). Em 12/11/2026 (E30), o André decidiu seguir com o rascunho das listas de Outros e de Lazer e cultura, com as propostas do Claude, e revisar as duas no fim, antes da publicação. Concluída em 12/11/2026.
- [ ] 2. Segunda rodada das contas: horas de famílias com mais de um trabalhador, impostos, transferências, serviços públicos e nível ampliado.
- [x] 3. Região de custo mediano: confirmar Zhengzhou na China e escolher o critério e a região nos EUA. Critério decidido em 12/11/2026 (emenda E23): a cidade do meio entre as mais ricas e as mais pobres, pela renda por pessoa dos moradores, nos três países. O PIB por pessoa foi descartado porque mede a capacidade produtiva da cidade, e parte do valor produzido sai dela como lucro. Conta decidida em 12/11/2026 (emenda E24): mediana ponderada pela população entre todas as cidades de cada país (municípios no Brasil, cidades de nível de prefeitura na China, só a parte urbana, e condados nos EUA). Medida e regiões decididas em 12/11/2026 (emenda E26): renda média por pessoa nos três países, com a pesquisa domiciliar do Census (ACS) nos EUA; Brasil, Capivari (SP), no lugar de Fortaleza; EUA, Tarrant County, Texas (Fort Worth). China: Zhengzhou, a cidade do meio pela renda urbana por pessoa, ponderada, com 156 de 297 cidades (emenda E31). Concluída em 12/11/2026.
- [x] 10. Cinco lugares por país (aberta em 12/11/2026, emenda E33): metrópole, rico, médio, pobre e rural. Critério de rural decidido em 12/11/2026 (emenda E34): o rural do meio, pela classificação oficial de cada país. Os 9 lugares novos, escolhidos em 12/11/2026 (emendas E35, E37, E38, E39 e E48): Belo Horizonte, Itacoatiara e Bom Jardim no Brasil; Hangzhou, Hengshui e Tancheng na China; Hennepin County, Jefferson County e Fountain County nos EUA. Salário na conta das horas: o do próprio lugar (no Brasil, a RAIS de cada município, emenda E58); as horas trabalhadas por semana são as do país. Concluída em 12/11/2026.
- [x] 4. Creche: manter os cenários com e sem creche paga ou só um deles. Decidido em 12/11/2026 (emenda E19): ficam os dois; a diferença entre eles mostra em horas o custo do cuidado não pago.
- [ ] 5. Bases pagas ou com cadastro (WageIndicator, LIS e CHFS): usar ou não; cadastros e pagamentos ficam com você.
- [x] 6. Nome do framework e uso da palavra "científico" antes de revisão externa. Decidido em 12/11/2026 (emenda E21): sai o sobrenome. Nomes públicos: Work & Wellbeing Framework (WWF), com "framework" sem tradução também em português (Framework de Trabalho e Bem-Estar); as partes ganham um termo que diz o que são: Living Hours Method (LHM), as horas para uma vida digna, e Work Index Method (WIM), o painel. A sigla WWF coincide com a do World Wide Fund for Nature. Os identificadores internos (dwwf-f1, dlh.csv, dwi.csv, comandos do check.mjs) e o nome de trabalho DWWF nos documentos internos ficam como estão. "Científico" só depois da revisão externa; até lá, proposta metodológica.
- [x] 7. Página atual: vira a base da página do método ou começa do zero. Decidido em 12/11/2026 (emenda E20): as páginas do método e do questionário são o resultado final e refletem o DWWF, então são reconstruídas por inteiro; da página atual ("Trabalhar no Brasil, na China ou nos EUA?", https://claude.ai/artifact/Qtded5yEkvijfN7zb3goUL) só se aproveita o que já é bom: o desenho de holerite comparado, os rótulos de medida mesma, parecida ou diferente, a mecânica do questionário e o layout que funciona no celular. Os números saem do inventário e do código.
- [ ] 8. Confirmar se a OIT publicou mesmo uma metodologia de salário digno em 2025.
- [x] 9. Acesso automatizado às fontes (aberta em 12/11/2026): gov.br e Planalto pedem CAPTCHA; os sites do IBGE, da BVS do Ministério da Saúde e do BLS e o data.stats.gov.cn recusam o terminal (403); a API v1 do BLS sem chave já chega no limite diário. A API SIDRA do IBGE funciona. Decidir: cadastrar ou não a chave gratuita da API v2 do BLS (cadastro é seu) e como confirmar páginas com CAPTCHA (você abre e confirma, ou me passa o arquivo). O Claude não contorna CAPTCHA nem bloqueio de robô. Decidido em 12/11/2026 (emenda E18): o que recusa o terminal é lido no Chrome do André pela extensão Claude in Chrome (BLS, data.stats.gov.cn e IBGE abriram assim no teste); CAPTCHA o André resolve na aba; baixar arquivo só com OK dele, arquivo por arquivo; a coluna acesso do inventário diz por onde veio cada dado. A chave da API v2 do BLS fica dispensada.

Riscos conhecidos: a China não publica mediana nem distribuição de salários nas fontes achadas, os estudos Anker chineses cobrem só 8 cidades e as fontes têm anos diferentes.

## Backlog

Fica fora da fase 1, na ordem provável:

1. Microdados da PNAD, POF, CPS, ACS e CHFS: percentis, formais e informais e parte das famílias que paga a cesta.
2. Níveis essencial e ampliado da cesta.
3. Mais regiões por país e média ponderada pela população trabalhadora.
4. Painel completo: deslocamento, trabalho doméstico não pago e cobertura efetiva de proteção social e serviços.
5. Auditoria completa da PPC, com as PPCs por categoria de despesa do ICP.
6. Estudo de agregação do painel, com métodos que não deixem consumo compensar privação.
7. Dieta própria otimizada por restrições nutricionais.
8. Revisão externa do método.
9. Outros países e atualização anual.
10. Lista de Outros por consenso, com grupos de pessoas comuns, no método do Minimum Income Standard do Reino Unido.

## Execução no Claude Code

O Claude Code no seu computador tem o que falta aqui: terminal com internet para baixar microdados, Node e Python, git, subagentes e hooks.

1. Criar a pasta do projeto no Claude Code e colocar nela este PRD.
2. Levar o esqueleto já montado nesta sessão: contrato dos 6 recortes e 16 indicadores obrigatórios, as verificações automáticas e o plano unlazy com 9 tarefas e os critérios de aceite.
3. Instalar a skill unlazy e, com seu OK, o hook que impede o Claude Code de parar antes dos critérios.
4. Resolver as pendências 1 a 3.
5. Rodar o laço: próxima tarefa pronta, quatro passes, reverificação e registro, até a raiz fechar.
