# Metodologia

Cópia da aba Metodologia do Claude Doc https://claude.ai/artifact/HEhteUzbibnmN3Ns24DjUE#12e32e05-49ec. Se divergirem, vale o Doc.

As decisões de método da fase 1, tomadas com o André, uma seção por decisão: o que foi escolhido, o que fica como cenário de comparação e de onde vêm os números.

## Comida: piso comum com composição nacional (opção C)

Decidida pelo André em 12/11/2026 (emenda E1 do PLAN.md, contrato rev 3). As quantidades de cada grupo de alimentos são as mesmas nos três países; os alimentos que preenchem cada grupo seguem a diretriz nacional e o que se come na cidade; os preços são os da cidade.

**Requisito comum por adulto de referência, por dia.** Vem da Cesta de Dieta Saudável da FAO e do Banco Mundial, de 2.330 kcal ([Herforth e outros, 2023](https://sites.tufts.edu/foodpricesfornutrition/files/2023/04/Methods_Brief_FAOSTAT_CoAHD_indicators.pdf)). É método internacional e entra com esse rótulo.

| Grupo | Energia (kcal/dia) | Alimentos escolhidos | Equivalente em alimento de referência |
|---|---|---|---|
| Amiláceos | 1.160 | 2 | 322 g de arroz cru |
| Hortaliças | 110 | 3 | 270 a 400 g |
| Frutas | 160 | 2 | 230 a 300 g |
| Origem animal | 300 | 2 | 210 g de ovo |
| Leguminosas, castanhas e sementes | 300 | 1 | 85 g de feijão cru |
| Óleos e gorduras | 300 | 1 | 34 g de óleo |

**Composição nacional dentro de cada grupo.**

| País | Diretriz que escolhe os alimentos | Situação da fonte |
|---|---|---|
| Brasil | Guia Alimentar para a População Brasileira e Decreto nº 11.936/2024: alimentos in natura ou minimamente processados, sem ultraprocessados | Não abriu no terminal (CAPTCHA e 403); confirmar no texto oficial, pendência 9 |
| China | 中国居民膳食指南（2022）e 中国居民平衡膳食宝塔（2022） | Aberta: [texto oficial publicado pela comissão de saúde da Mongólia Interior](https://wjw.nmg.gov.cn/xwzx/jkzs/tw/202206/t20220616_2072361.html); o site da CNSOC não abriu |
| EUA | Dietary Guidelines for Americans 2020–2025, pelas cestas do Thrifty Food Plan 2021 | Aberta: [USDA, Thrifty Food Plan 2021](https://www.fns.usda.gov/cnpp/thrifty-food-plan-2021) |

**Regra de preço.** Menor custo entre os alimentos de consumo comum na cidade, não o mais barato absoluto. O critério de consumo comum e as fontes de preço ficam na tarefa 1.1.2, com fonte.

**Escala por pessoa.** Decidida em 12/11/2026 (emenda E3): a comida de cada pessoa é a cesta acima multiplicada pela razão entre a energia de que ela precisa e 2.330 kcal. A energia por idade vem de uma única tabela internacional (FAO/OMS), a mesma nos três países; os adultos usam a média entre homem e mulher, para não fixar o sexo de ninguém. Por convenção, a FAO conta 2.330 kcal para todos, a energia de uma mulher adulta ativa de referência ([Herforth e outros, 2022](https://ageconsearch.umn.edu/record/324075/files/cc1169en.pdf)): 30 anos, 163 cm e 57 kg da referência da OMS ([Herforth e outros, 2020, p. 8](https://www.fao.org/3/cb2431en/cb2431en.pdf)). Pela E3, o adulto do WWF é a média dessa mulher e de um homem com a mesma idade, a mesma atividade e a mesma referência da OMS (176,5 cm e 68 kg), pela tabela da FAO/OMS/UNU de 2004 usada nas crianças ([cap. 5](https://www.fao.org/4/y5686e/y5686e07.htm)): 2.330 e 3.003 kcal, média de 2.666 kcal (emenda E63). As crianças de 2 e 8 anos têm 1.088 e 1.764 kcal; a família de 4 pessoas come 3,51 vezes a cesta de 2.330 kcal.

**Cenários de comparação, fora do resultado principal.**

- A: a cesta da FAO pura, com o alimento mais barato de cada grupo, sem olhar hábito.
- B: a norma de cada país com as próprias quantidades; na China, por exemplo, pelo menos 300 g de leite e 300 g de hortaliças por dia. O Brasil não tem quantidades oficiais, então B fica como lacuna declarada no Brasil.

**Crivo.** Para Marx, entra na determinação do valor da força de trabalho "um elemento histórico e moral", e num dado país e período a quantidade média dos meios de subsistência é conhecida ([O Capital, Livro I, compra e venda da força de trabalho](https://www.marxists.org/archive/marx/works/1867-c1/ch06.htm)). Daí a composição nacional; a comparação pede uma só régua material, daí o piso comum. A dieta mais barata transfere custo para horas de preparo não pagas, em geral das mulheres: o efeito fica nos limites e se liga à dimensão Tempo do painel.

**Em aberto.**

- A tabela de energia por idade e o nível de atividade física: escolhidos na tarefa 1.1.2 (emenda E63), a tabela da FAO/OMS/UNU de 2004 e a atividade da pessoa de referência das 2.330 kcal (1,75 vezes o metabolismo basal); o adulto tem 2.666 kcal.
- A nota da FAO divide as hortaliças em 3 itens de "66,7 kcal (=110/3)", mas 110 ÷ 3 = 36,7. O DWWF usa 110 kcal no grupo, 36,7 por item.
- A cesta da FAO usa preços médios nacionais do ICP; o DWWF usa preços da cidade, então os valores não são diretamente comparáveis aos da FAO.

**Fontes abertas em 12/11/2026:** [nota de método da FAO](https://sites.tufts.edu/foodpricesfornutrition/files/2023/04/Methods_Brief_FAOSTAT_CoAHD_indicators.pdf), [宝塔 2022](https://wjw.nmg.gov.cn/xwzx/jkzs/tw/202206/t20220616_2072361.html), [Thrifty Food Plan 2021](https://www.fns.usda.gov/cnpp/thrifty-food-plan-2021), [artigo de método da FAO de 2022](https://ageconsearch.umn.edu/record/324075/files/cc1169en.pdf), [O Capital](https://www.marxists.org/archive/marx/works/1867-c1/ch06.htm).

## Moradia: base na compra, aluguel como métrica secundária

Decidida pelo André em 12/11/2026 (emenda E4). A base da moradia é o tempo de trabalho necessário para comprar a casa; o aluguel do mesmo imóvel entra como métrica secundária, ao lado. Decidido em 20/12/2026 (emendas E122 e E123): no Brasil, o aluguel soma o condomínio e o IPTU, os mesmos da casa comprada, porque o anúncio vem sem eles e quem aluga costuma pagar os dois.

**Conta mensal.** Decidida em 12/11/2026 (emenda E5): a moradia entra no mês como a prestação do financiamento da casa nas condições oficiais usuais de cada país, com juros, prazo e entrada tirados de fonte. Os juros entram no custo: pelo crivo, são parte real do custo de morar para quem compra. Decidido em 12/11/2026 (emenda E70): entra a média das prestações do financiamento inteiro, cada uma descontada a inflação esperada do país até o mês dela, nos três países, para a prestação de 30 anos não pesar como se a inflação não a corroesse; a inflação esperada é a projeção do FMI ([World Economic Outlook de outubro de 2026](https://www.imf.org/external/datamapper/PCPIPCH@WEO)), a mesma fonte para os três, ano a ano até 2031 e depois a de 2031. A conta supõe que o salário acompanha a inflação. Decidido em 12/11/2026 (emenda E72): entram também os custos obrigatórios de quem é dono. Os seguros que o banco cobra com a prestação entram no mesmo fluxo: nos EUA, o seguro da hipoteca exigido com entrada abaixo de 20%, até a dívida chegar a 78% do valor ([Arch MI, 2026](https://mortgage.archgroup.com/wp-content/uploads/sites/4/MCUS-B0283B-AMI-BP-Monthly-FICO-Rate-Card.pdf)); no Brasil, os de morte e invalidez e de danos ao imóvel, obrigatórios pela [Lei 11.977/2009, art. 79](https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2009/lei/l11977.htm). Os custos fixos ficam numa linha à parte: nos EUA, o imposto predial pela alíquota efetiva do Census e o seguro da casa pela média do estado ([NAIC](https://content.naic.org/sites/default/files/publication-hmr-zu-homeowners-report.pdf)); no Brasil, o condomínio e o IPTU pelos anúncios da mesma base do preço (sem condomínio em Itacoatiara e Bom Jardim, onde só 3,3% e 0,3% das moradias são apartamentos no Censo 2022; decidido em 21/12/2026, emenda E129), e o IPTU das cidades pequenas pela arrecadação por domicílio; na China, a taxa de administração do prédio (物业费), que é zero em Tancheng, no campo, porque em Shandong 94,0% das famílias rurais moram em casa que elas mesmas construíram (Censo de 2020; emenda E130). A China não cobra imposto anual do primeiro imóvel nem exige seguro. Os custos de compra (ITBI, 契税, custos de fechamento) ficam de fora. À parte, o DWWF mostra quantos anos de trabalho custa a casa inteira à vista. Limite: quem não tem acesso a crédito, como muitos informais, não compra assim.

**Tamanho.** Decidido em 12/11/2026 (emenda E6): a família compra um apartamento de 2 quartos, um para o casal e outro para as crianças, com sala, cozinha e banheiro; o adulto sozinho, um apartamento de 1 quarto. Os dois têm água encanada, esgoto e energia elétrica. O padrão é o mesmo nos três países, e o preço é o desse imóvel em cada cidade. **Área**, decidida em 12/11/2026 (emenda E64): no Brasil e na China o preço vem por m², e a área típica de 2 e de 1 quarto não está em fonte aberta; vale a norma oficial inglesa de tamanho mínimo de moradia ([Technical housing standards, 2015](https://assets.publishing.service.gov.uk/media/6123c60e8fa8f53dd1f9b04d/160519_Nationally_Described_Space_Standard.pdf)), 70 m² de área interna para 2 quartos e 4 pessoas e 39 m² para 1 quarto e 1 pessoa. Na China, onde o preço é por área construída, a área interna é dividida por 0,75, a parte interna da área construída (得房率) entre prédios altos novos e usados ([证券时报, 2022](https://www.chinanews.com.cn/cj/2022/08-29/9839009.shtml)): 93,3 e 52 m². Nos EUA, o preço já vem por número de quartos (Zillow). **Preço nas cidades sem índice**, decidido em 12/11/2026 (emenda E71): onde o índice FipeZAP não cobre a cidade, vale a mediana do preço por m² dos anúncios de venda de casas e apartamentos da própria cidade no [VivaReal](https://www.vivareal.com.br/venda/sp/capivari/), da mesma base de anúncios do índice; com menos de 10 anúncios do número de quartos, entram todos os anúncios residenciais da cidade; sem 10 anúncios residenciais, a cidade mais próxima do índice, como hipótese. Capivari passa a R$ 3.648 por m², contra R$ 7.111 de Campinas; Itacoatiara (5 anúncios de casa) e Bom Jardim (3 imóveis) ficam abaixo do mínimo e seguem Manaus e Jaboatão.

**Contrato.** O indicador obrigatório `moradia` foi emendado (E5): agora pede o preço de compra; as condições de financiamento e o aluguel viraram indicadores obrigatórios próprios.

## Casa e carro: três caminhos

Decidido pelo André em 12/11/2026 (emenda E40), a partir da proposta dele de separar o tempo guardando dinheiro até comprar à vista do tempo financiando, e de pôr o carro no mesmo molde.

| Bem | Guardar e comprar à vista | Financiar | Pagar pelo uso |
|---|---|---|---|
| Casa | anos guardando até ter o preço inteiro | prestação por mês, com juros, prazo e entrada da modalidade usual | aluguel do mesmo imóvel |
| Carro | anos guardando até ter o preço do carro de entrada | prestação, com juros, prazo e entrada do financiamento de veículo | corridas de aplicativo (Uber, 99, 滴滴) |

- **Juros da modalidade.** Os juros da casa são os da modalidade usual com taxa de mercado, e não a média que mistura crédito com subsídio. No Brasil, decidido em 13/11/2026 (emenda E73), a taxa do Sistema Financeiro da Habitação, de no máximo 12% ao ano efetivos ([Lei 8.692/1993, art. 25](https://www.planalto.gov.br/ccivil_03/leis/l8692.htm)), mais a TR, que corrige o saldo: a dos últimos 12 meses no 1º ano (2,00%) e a média de 2017 a 2026 depois (0,86% ao ano); nos EUA, hipoteca de 30 anos com juros fixos; na China, a taxa do primeiro imóvel (首套房).
- **Entrada (emenda E45).** A entrada da casa e do carro é o mínimo da regra da modalidade, igual nos três países: o menor tempo guardando antes de financiar. Exceção decidida em 13/11/2026 (emenda E74): no Brasil, a entrada da casa é de 20%, porque a Caixa, maior financiadora, só financia 80% pela SAC desde 13/10/2025. A média observada nos contratos fica como referência.
- **Carro de entrada (emenda E47).** O mais barato entre os 10 carros de passeio mais vendidos do país em 2025, com pelo menos 5 lugares, pelo preço de tabela com impostos; picapes e microcarros ficam de fora.
- **Aplicativo (emenda E46).** Uber e 99 não publicam tarifa por km e por minuto no Brasil nem nos EUA. A corrida é o preço médio que a plataforma publica para trajetos reais, levado a 10 km pela distância de dois trajetos; onde a tabela é publicada (滴滴), ela confere o valor.
- **Por que.** Os três caminhos mostram quanto custa, em tempo de vida, cada forma de acesso a um bem grande: o crédito antecipa o uso e cobra juros; guardar adia o uso; pagar pelo uso não deixa patrimônio.

## Saúde: sistema público onde existe, mais o gasto do bolso

Decidida pelo André em 12/11/2026 (emenda E7). A família usa o sistema público onde ele existe e paga do bolso o que ele não cobre: remédios, consultas e exames.

| País | O que entra no custo |
|---|---|
| Brasil | SUS, mais o gasto do bolso |
| China | Seguro saúde público, mais o gasto do bolso |
| EUA | Parte do trabalhador no plano do empregador, mais franquia e copagamentos |

- **Sem contar duas vezes:** contribuições já descontadas do salário, como a do seguro saúde público chinês para trabalhadores formais e o imposto do Medicare nos EUA, ficam nos descontos do salário e não voltam na cesta.
- **Cenário de comparação:** plano de saúde privado no Brasil, fora do resultado principal.
- **Regra do PRD:** serviço público reduz o custo só quando o acesso é efetivo. Filas e falta de atendimento ficam declaradas no painel, na dimensão Serviços públicos, e nos limites.

## Educação: escola pública, mais o que a família paga por fora

Decidida pelo André em 12/11/2026 (emenda E8). A criança de 8 anos estuda em escola pública, gratuita nos três países; o custo é o que a família paga por fora, como material, uniforme e, onde não for gratuita, a alimentação escolar.

- **Cenário de comparação:** escola particular, fora do resultado principal. Mostra o custo para quem não confia na escola pública.
- **Creche, decidida em 12/11/2026 (emenda E19):** a criança de 2 anos tem os dois cenários, com e sem creche paga, nos três países. "Sem creche paga" não é cuidado de graça: alguém da família cuida sem receber, em geral a mãe. A diferença entre os cenários mostra em horas o custo desse trabalho não pago e se liga à dimensão Tempo do painel.
- **Preço da creche nos EUA, decidido em 12/11/2026 (emenda E44):** a mesma base em todos os condados, a mediana semanal de creche em centro para criança pequena da base nacional do Departamento do Trabalho (NDCP, 2022, corrigida para 2025). As pesquisas estaduais mais recentes medem coisas diferentes, como o teto do subsídio em Nova York.
- **Regra do PRD:** a escola pública só zera a mensalidade onde o acesso é efetivo; falta de vaga e qualidade ficam no painel e nos limites.

## Transporte: duas dimensões, transporte público em primeiro

Decidida pelo André em 12/11/2026 (emenda E9). Transporte público e carro são duas dimensões calculadas nos 6 recortes, para cada adulto que trabalha ir e voltar do trabalho nos dias úteis. O transporte público é a prioridade 1 e entra no resultado principal; o carro é a segunda dimensão, mostrada ao lado.

- **Férias (emenda E135):** quem está de férias não vai ao trabalho, então a passagem e o combustível descontam a mesma parte do ano que as horas trabalhadas: 6,4% no Brasil, 4,2% nos EUA e 3,8% na China.
- **Regra de reserva:** onde nenhum transporte público atende o trajeto, o resultado principal usa o carro e diz isso.
- **Brasil:** o trabalhador formal tem vale-transporte e paga só até uma parte do salário; conta-se o que ele paga, pela regra da lei, com o texto aberto antes do cálculo.
- **Tempo:** o tempo de deslocamento entra no painel, na dimensão Tempo, como tempo não pago ligado ao trabalho. Decidido em 21/12/2026 (emenda E133): por cidade, ele aparece na página das horas numa linha à parte, em horas por mês de ida e volta, sem somar às horas necessárias. No painel, que compara países inteiros, segue como lacuna. Fontes: Censo 2022 (tabela 10330), ACS 2020-2024 (B08013 e B08303) e o relatório chinês de deslocamento de 2024, por celular, só com cidades grandes (E134).
- **Contrato:** entra o indicador obrigatório `transporte_carro` (emenda E9); o custo do carro fica fora da soma da cesta, num arquivo próprio.

## Energia: consumo residencial médio da cidade, vezes a tarifa com tributos

Decidida pelo André em 12/11/2026 (emenda E10). O consumo de referência é o consumo residencial médio das famílias na própria cidade, com dado oficial; o custo é esse consumo vezes a tarifa residencial local com tributos.

- **O que entra:** eletricidade, gás de cozinha e aquecimento onde o clima exige.
- **Por que o consumo local:** a necessidade de energia depende do clima e do tipo de prédio, como o aquecimento no inverno de Nova York e a ventilação no calor de Fortaleza. Uma quantidade fixa igual nos três países ignoraria isso.
- **Tarifa:** onde houver tarifa social ou escalonada, como a tarifa social no Brasil e a tarifa em degraus na China, o preço segue a faixa em que a família cai.
- **Limite:** a média inclui famílias de renda alta, o que tende a puxar o consumo para cima; o efeito fica declarado nos limites.

## Água: 100 litros por pessoa por dia, vezes a tarifa local

Decidida pelo André em 12/11/2026 (emenda E11). O consumo de referência é de 100 litros por pessoa por dia nos três países, o topo da faixa de 50 a 100 litros que a ONU associa ao direito à água ([ONU](https://www.un.org/en/global-issues/water), aberta em 12/11/2026). O custo é esse volume vezes a tarifa local de água e esgoto com tributos.

- **Por que uma quantidade igual:** a necessidade de água é sobretudo beber, cozinhar e higiene, e varia bem menos com o clima do que a de energia. A média observada pode incluir usos que não são necessidade, como jardim e piscina.
- **Referência de acesso:** a mesma página da ONU diz que o custo da água não deve passar de 3% da renda do domicílio; o DWWF mostra essa razão ao lado do custo.

## Comunicação: um celular com dados por adulto e uma internet fixa por casa

Decidida pelo André em 12/11/2026 (emenda E12).

- **Celular:** cada adulto tem um plano com dados 4G, o mais barato entre as principais operadoras da cidade.
- **Internet fixa:** um plano de banda larga para a casa, o mais barato disponível na cidade; a criança de 8 anos usa essa internet para a escola.
- **Aparelho:** o preço do celular entra em Outros, como bem durável, e não aqui.
- **Padrão de dados e velocidade:** vem dos planos básicos de fato vendidos em cada cidade, com a fonte registrada, sem número fixado antes.

## Outros: lista normativa de itens

Decidida pelo André em 12/11/2026 (emenda E13). Roupa, calçados, higiene, limpeza, móveis, eletrodomésticos e o aparelho de celular entram por uma lista normativa, montada para ser justa: cada item com quantidade e vida útil. O custo mensal é o preço local dividido pela vida útil em meses, vezes a quantidade.

- **Por que lista e não gasto observado:** o gasto observado reproduz o consumo como ele é, inclusive a privação de quem ganha pouco; a lista diz o que é preciso.
- **Critério de entrada, decidido em 12/11/2026 (emenda E14):** móveis e eletrodomésticos entram quando a maioria das famílias do país já os possui, segundo as pesquisas oficiais de bens duráveis (PNAD no Brasil; posse por 100 domicílios do Escritório Nacional de Estatística na China; pesquisas oficiais nos EUA).
- **Roupa, higiene e limpeza:** rascunho com quantidades e vida útil tiradas da lista de itens do MIS 2024 do Reino Unido para a mesma composição de família, com as propostas do Claude. Decidido pelo André em 12/11/2026 (emenda E30): o preço segue esse rascunho, guardado em `contract/listas.csv`, e a revisão dele fica para o fim, antes da publicação.
- **Para depois:** a lista por consenso, com grupos de pessoas comuns, no método do Minimum Income Standard do Reino Unido, está no backlog.

## Lazer e cultura: lista normativa de itens

Decidida pelo André em 12/11/2026 (emenda E15). Lazer e cultura entram na cesta como item próprio, por uma lista normativa: cada item com quantidade e frequência. O custo mensal segue a conta de Outros: preço local vezes a quantidade por mês, ou dividido pela vida útil em meses quando o item dura mais.

- **Por que entra:** para Marx, o valor da força de trabalho tem "um elemento histórico e moral", além do mínimo físico ([O Capital, Livro I, compra e venda da força de trabalho](https://www.marxists.org/archive/marx/works/1867-c1/ch06.htm), aberto em 12/11/2026). Sem lazer e cultura, a cesta mediria só a sobrevivência, o limite que o DWWF aponta nas linhas de pobreza.
- **Norma pública:** a Declaração Universal dos Direitos Humanos garante repouso e lazer (art. 24) e o direito de participar livremente da vida cultural da comunidade (art. 27) ([texto em português no UNICEF Brasil](https://www.unicef.org/brazil/declaracao-universal-dos-direitos-humanos), aberto em 12/11/2026).
- **Serviço público:** parques, bibliotecas, museus e centros culturais gratuitos reduzem o custo só onde o acesso é efetivo, a mesma regra de saúde e educação.
- **Lista:** rascunho com quantidades e frequências tiradas da lista do MIS 2024; onde o MIS dá um valor em dinheiro, a descrição dele vira itens, marcados como proposta. Decidido pelo André em 12/11/2026 (emenda E30): o preço segue esse rascunho, em `contract/listas.csv`, e a revisão dele fica para o fim (critério GATES:R5).
- **Contrato:** entra o indicador obrigatório `lazer` (emenda E15).

## Família de referência: dois adultos e crianças de 2 e 8 anos

Decidida pelo André em 12/11/2026 (emenda E2 do PLAN.md, contrato rev 4). A família de referência tem 2 adultos e 2 crianças, uma de 2 e outra de 8 anos; a variante tem 1 adulto. É uma escolha normativa, não um dado.

- A criança de 2 anos é a do cenário com creche, nos três países.
- A de 8 anos é a da educação escolar: escola pública e o que a família paga por fora.
- A comida das crianças segue a escala por pessoa da seção Comida.
- **Análise unitária (emenda E52, 12/11/2026):** a conta sai para três casos, 1 adulto, a família com 1 trabalhador e a família com 2 trabalhadores, e o questionário mostra o de quem responde. O número de trabalhadores observado no lugar sai da conta: ele daria um número que nenhuma família vive, como 1,67 trabalhador.

## Região mediana: a cidade do meio pela renda por pessoa

Decidido pelo André em 12/11/2026 (emenda E23, pendência 3). Em cada país, a região mediana é a cidade do meio entre as mais ricas e as mais pobres, medida pela renda por pessoa de quem mora nela. O critério é o mesmo nos três países.

- **Por que renda e não PIB.** O PIB por pessoa mede a capacidade produtiva da cidade, e parte do valor produzido sai dela como lucro. A renda mede o que fica com quem mora.
- **Por que não um critério de custo.** Nenhum existe com dado aberto nos três países: o salário digno Anker só tem mediana no Brasil, o orçamento do EPI só existe nos EUA e o índice de preços por região só existe nos EUA (`docs/regioes.md`).
- **A conta (emenda E24).** Mediana ponderada pela população: a cidade onde mora a pessoa do meio, com metade da população em cidades mais ricas e metade em cidades mais pobres. Entram todas as cidades de cada país, para cobrir a população inteira: municípios no Brasil, cidades de nível de prefeitura na China (só a parte urbana) e condados nos EUA. Sem peso, o meio cairia numa cidade pequena; só com as grandes cidades, subiria.
- **A medida (emenda E26).** Renda média por pessoa nos três países, porque a China só publica a média por cidade. Nos EUA, a pesquisa domiciliar do Census (ACS), que mede a renda como o Censo brasileiro, e não a renda pessoal da BEA, que inclui aluguel imputado e benefícios em espécie. Regiões: Capivari (SP), no lugar de Fortaleza, e Tarrant County, Texas (Fort Worth).
- **China (emenda E31):** Zhengzhou, a cidade do meio pela renda urbana por pessoa (城镇居民人均可支配收入), ponderada pela população urbana, com 156 das 297 cidades de nível de prefeitura e 61,5% da população urbana do país. O nome está no fio da navalha (Chongqing e Shijiazhuang aparecem em outras variantes da conta), mas a renda das três difere 1,4%.

## Auditoria da PPC: o que a moeda comum esconderia

O WWF calcula tudo em moeda local e compara os países em horas de trabalho. A auditoria (emendas E88 e E89, `src/ppp/auditoria.mjs`, resultado em `out/ppp_audit.csv`) mostra o que mudaria se a comparação usasse a paridade do poder de compra (PPC). Caso de referência: família de 4 pessoas com 2 trabalhadores, sem creche, caminho do financiamento, no lugar mediano de cada país. PPC: taxa implícita do FMI de 2025, base PIB (2,555 reais e 3,398 yuan por dólar internacional; [World Economic Outlook de outubro de 2026](https://www.imf.org/external/datamapper/PPPEX@WEO), estimativa oficial, consultado em 19/11/2026). Câmbio: média de 2025 do FRED (5,589 reais e 7,188 yuan por dólar; [DEXBZUS](https://fred.stlouisfed.org/series/DEXBZUS) e [DEXCHUS](https://fred.stlouisfed.org/series/DEXCHUS), observado, consultado em 19/11/2026).

| Hipótese | Resultado (cálculo do WWF sobre a cesta de 2025) |
| --- | --- |
| H1: a PPC dá a mesma razão de custo que a cesta | Não. Em relação aos EUA, a cesta do WWF custa no Brasil 43,0% menos do que a PPC indica, e na China 32,9% menos |
| H2: a casa comprada custa diferente do aluguel que a PPC usa | Sim. Comprar sobre alugar o mesmo imóvel dá 0,91 em São Paulo, 1,53 em Xangai e 1,70 em Nova York; em relação aos EUA, a casa comprada custa 46,1% menos no Brasil e 9,9% menos na China do que uma PPC de moradia pelo aluguel indicaria (desde 20/12/2026, o aluguel do Brasil soma condomínio e IPTU, emenda E123) |
| H3: a comida segue a PPC | Não. Em relação aos EUA, a comida da cesta custa no Brasil 22,2% mais do que a PPC geral indica, e na China 10,2% menos |
| H4: as cidades fogem da média nacional | Sim. O lugar mais caro custa 1,51 vez o mais barato no Brasil (São Paulo sobre Capivari), 2,59 vezes na China (Xangai sobre Tancheng) e 1,69 vez nos EUA (Nova York sobre Beaumont) |
| H5: os serviços públicos gratuitos mudam a comparação | Sim. Saúde e educação pesam 5,1% da cesta no Brasil, 11,7% na China e 20,8% nos EUA; sem elas, o Brasil fica 19,8% e a China 11,5% mais caros em relação aos EUA |
| H6: atualizar a PPC de 2021 para 2025 muda a conclusão | Não. Levar a PPC de 2021 pela inflação ao consumidor muda menos de 5% (Brasil −1,8%, China +1,1%), pouco perto da distância da H1 |
| H7: câmbio ou PPC mudam a ordem em dinheiro, não em horas | A ordem em dinheiro é a mesma pelo câmbio e pela PPC (EUA, China, Brasil); em horas ela se inverte: a família com 2 trabalhadores precisa somar 352 horas de trabalho por mês em Capivari, 275 em Zhengzhou e 175 em Fort Worth |

Limites: a PPC de consumo das famílias e a PPC por tipo de gasto do ICP 2021 não abriram (a API e o site do Banco Mundial não responderam ou pediram verificação anti-robô), então H1 usa a PPC de base PIB e H3 compara a comida com a PPC geral. Na China, só Xangai tem aluguel, por isso a H2 usa as três maiores metrópoles. A auditoria completa, com as PPCs por categoria, segue fora do escopo.

## Organização dos dados: referências e aprendizados

Registrado em 12/11/2026, a pedido do André, depois da pesquisa da tarefa 1.1.4 e da conversa sobre a estrutura dos dados. Não é uma decisão de método: é a base da tarefa de estrutura de dados.

**Como pesquisas desse porte organizam os dados**

- **Duas camadas.** Uma ficha por indicador, que diz o que o dado é, e os valores numa tabela longa, com uma linha por observação.
- **Ficha por indicador.** O modelo de metadados dos indicadores dos ODS responde, para cada indicador: definição e conceitos, unidade, classificações, fontes, método de coleta, calendário, quem produz, para que serve, limitações e comparabilidade, método de cálculo, validação, desagregação e diferenças entre o dado nacional e o internacional ([campos do modelo, via Open SDG](https://open-sdg.readthedocs.io/en/latest/metadata-format/), aberto em 12/11/2026; [repositório da ONU](https://unstats.un.org/sdgs/metadata/)).
- **Valores.** O padrão SDMX (ISO 17369) separa as dimensões, que identificam o valor (no DWWF: indicador, país, lugar e período), a medida, que é o próprio valor, e os atributos, que o qualificam (unidade, fonte, tipo de dado, situação) ([Eurostat](https://ec.europa.eu/eurostat/web/sdmx-infospace/sdmx-explained), conferido por busca). O "tidy data" diz o mesmo: cada variável numa coluna, cada observação numa linha e uma tabela para cada tipo de unidade ([Wickham, 2014](https://vita.had.co.nz/papers/tidy-data.html), conferido por busca).
- **Processo.** O GSBPM 5.2 da UNECE divide a produção estatística em oito fases (especificar necessidades, desenhar, construir, coletar, processar, analisar, disseminar e avaliar), que podem se repetir e não seguem ordem fixa. Variáveis, forma de coleta e metadados se definem na fase de desenho, antes da coleta. A gestão de metadados atravessa todas as fases: os metadados devem ser registrados o mais cedo possível e andar junto com o dado ([GSBPM 5.2](https://unece.github.io/GSBPM-5.2), aberto em 12/11/2026).
- **Painel e salário digno.** Referências de método para as duas partes: o manual da OCDE e do JRC para indicadores compostos ([2008](https://publications.jrc.ec.europa.eu/repository/handle/JRC47008)) e o manual de Richard e Martha Anker para medir salário digno (*Living Wages Around the World: Manual for Measurement*, Edward Elgar, 2017, [registro no RePEc](https://econpapers.repec.org/RePEc:elg:eebook:17350)), ambos conferidos por busca.

**O que a escolha das regiões ensinou (tarefa 1.1.4, `docs/regioes.md`)**

- Fortaleza não foi escolhida pelo estudo: é a mediana, sem peso, do salário digno pelo método Anker entre as 79 macrorregiões estaduais (ARI e Cebrap, 2026). O valor embute o número de trabalhadores por família, então não mede só preço.
- A China não tem índice oficial de nível de preços por cidade: o próprio 国家统计局 sugere comparar variações de preço. No Brasil, a pesquisa não achou índice oficial, porque o site do IBGE recusou o terminal.
- Nos EUA, a mediana sem peso e a mediana ponderada pela população apontam lugares bem diferentes: 93,5 contra 100,7 no índice regional de preços da BEA (Bloomington, IL, contra Redding, CA).
- O método Anker na China cobre só 8 cidades, sem amostra nacional. O MIT é licenciado e não publica mediana.
- Decidido em 12/11/2026 (emenda E33): 5 lugares por país. Além da maior metrópole e da região mediana, um lugar rico (a cidade mais perto do percentil 90 fora da metrópole), um pobre (entre os percentis 10 e 15) e um rural, pela mesma renda por pessoa ponderada pela população. O rural é o lugar do meio entre os que o próprio país classifica como rurais (emenda E34): no Brasil, municípios onde mais da metade mora em situação rural (Censo 2022); nos EUA, condados com menos de 5 mil pessoas em área urbana (códigos 8 e 9 do USDA); na China, condados (县), pela renda rural por pessoa. A comparação é sempre entre lugares do mesmo tipo. A escolha dos 9 lugares novos é a tarefa 1.1.6. No Brasil, o p90 cai dentro de São Paulo; o rico é Belo Horizonte (MG), a cidade logo acima na fila, escolhida por ser cidade grande como o rico dos outros países (emenda E35). O pobre é o p10 com piso de 100 mil habitantes, para ser cidade e não um município pequeno: Itacoatiara (AM), Jefferson County, Texas, e Hengshui (emenda E37). Nos EUA e na China, o rico é a cidade no p90: Hennepin County, Minnesota (Minneapolis), e Hangzhou (emenda E38). Os rurais do Brasil e dos EUA são Bom Jardim (PE) e Fountain County, Indiana (emenda E39). Na China, a conta por condado só cobriu 17% da população rural, então o rural sai em duas etapas: a cidade de nível de prefeitura do meio pela renda rural por pessoa, ponderada pela população rural, e, dentro dela, o condado do meio (emenda E43). Em aberto: salário do lugar ou do país na conta das horas de cada lugar.
