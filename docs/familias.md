# Monte sua família: cesta, salário e horas de cada tipo de casa (tarefas 1.4.1 a 1.4.3)

A emenda E98 abriu a etapa 1 do "monte sua família": a casa tem 1 ou 2 adultos, 1 ou os 2 trabalham, e de 0 a 4 crianças em duas faixas, de 0 a 2 anos e de 6 a 11. A E99 decidiu que a cesta de cada tipo sai da mesma conta da cesta de hoje: o montador (`src/cesta/montar.mjs`) recebe a composição da casa em vez das duas famílias fixas, e a família de referência (`ref4`) e o adulto sozinho (`adulto1`) passam a ser duas composições entre as outras. O estudo que fundamenta as regras é `docs/familia-analogos.md` (seção "Recomendação").

## Rodar

- Tudo de uma vez: `node src/familias/build.mjs` refaz as três tabelas (cesta, salário e horas) e só grava se as três saírem; `node tools/check.mjs familias-horas` confere que ele as refaz iguais byte a byte.
- Tabela: `node src/familias/cesta.mjs` grava `out/familias_cesta.csv` (`--out DIR` grava em outra pasta; `--root DIR` lê de outro repositório). O script para sem gravar se um tipo novo tiver uma parte que os tipos de hoje não têm em falta.
- Medição: `node tools/check.mjs familias-cesta` (critério leaf-1.4.1:G1).
- Testes: `node --test "src/familias/*.test.mjs"` (as regras por pessoa; no Node 24, `node --test` com a pasta não acha os testes, emenda E100) e `node --test "src/cesta/*.test.mjs"` (os de hoje).
- A cesta de hoje continua igual byte a byte: `node src/cesta/build.mjs && git diff --quiet -- data/basket.csv data/fontes_cesta.csv && echo BASKET IGUAL` (critério G4; um teste em `src/familias/cesta.test.mjs` faz a mesma comparação).

## A tabela

`out/familias_cesta.csv` tem uma linha por lugar, tipo de casa, cenário, variante e item: 18 lugares (15 até 20/12/2026, mais os três de renda média-alta da E108), 45 tipos, 27.900 linhas.

- **Tipos de casa:** (adultos, trabalham) em (1, 1), (2, 1) e (2, 2); `b` crianças de 0 a 2 anos e `e` de 6 a 11, de 0 a 4, com `b + e` até 4. Id `a{adultos}t{trabalham}b{b}e{e}`. Os três tipos de hoje: `a2t2b1e1` é a família de referência com 2 trabalhadores, `a2t1b1e1` a mesma com 1, `a1t1b0e0` o adulto sozinho.
- **Cenários:** `sem_creche` sempre; `com_creche` só quando há criança de 0 a 2 anos.
- **Variantes:** a principal (vazia, o caminho do financiamento) e `aluguel` nos 13 lugares onde a cesta de hoje tem aluguel. Na variante, as linhas de aluguel trocam as da moradia (e, nos EUA, zeram a energia, luz e gás, e a água, que o aluguel bruto do Census já inclui), como em `src/dlh/motor.mjs`.
- **Itens (12):** moradia, comida, saude, educacao, creche, transporte, energia, agua, comunicacao, outros, lazer e reserva; zero quando o item não se aplica (creche no cenário sem creche, escola sem criança de 6 a 11).
- **Reserva:** 5% do resto da cesta, pela regra de hoje (`linhasReserva` em `src/cesta/contas.mjs`): uma sobre as linhas comuns, uma sobre o transporte de quem trabalha e, no cenário com creche, uma sobre a creche. Na cesta de hoje, a reserva sobre a creche é uma linha do item creche; nesta tabela ela fica no item reserva, e o item creche é só o preço da creche.
- **`quartos`:** 1 + teto((b + e) ÷ 2).

O lazer é o principal (as linhas com preço nos três países, E84); a variante `lazer_completo` e os cenários de salário (`horas_lei`) ficam fora desta tabela.

## As regras por pessoa

Notação: A adultos, b crianças de 0 a 2 anos, e crianças de 6 a 11, P = A + b + e pessoas, Q quartos.

| Parte | Regra | Fonte | Na família de referência e no adulto sozinho |
|---|---|---|---|
| Comida | Soma das calorias de cada pessoa sobre 2.330 kcal: adulto 2.666 kcal, criança de 0 a 2 anos como a de 2 (1.088), de 6 a 11 como a de 8 (1.764); a cesta de alimentos do lugar é a mesma | FAO/OMS/UNU 2004, `src/cesta/dados/energia_idade.csv` (E3, E63) | igual (`fatorEnergia`) |
| Quartos | Q = 1 + teto((b + e) ÷ 2): os pais num quarto, as crianças no máximo 2 por quarto | Self-Sufficiency Standard (`docs/familia-analogos.md`, A3) | 2 e 1 |
| Área | A menor área interna da norma inglesa, num andar, com Q quartos e pelo menos P vagas de cama: 1b1p 39 m², 1b2p 50, 2b3p 61, 2b4p 70, 3b4p 74, 3b5p 86, 3b6p 95. Uma criança de 0 a 2 anos ocupa uma vaga (o berço). Na China, a área construída é a interna ÷ 0,75 (得房率), com 2 casas decimais | NDSS 2015, Tabela 1 revista em 19/05/2016 (`cesta-uk-ndss-2015`; cópia em `src/familias/dados/brutos/uk_ndss_2015_160519.pdf`); `cesta-cn-derfanglv-2022` | 70 e 39 m²; na China, 93,33 e 52 m² construídos. Quando o tipo da norma é o mesmo (1b1p ou 2b4p), o montador usa o insumo de hoje |
| Preço de compra | EUA: o índice da Zillow do número de quartos (1, 2 ou 3). Brasil, onde o índice separa por dormitórios (São Paulo, Belo Horizonte) ou os anúncios separam por quartos (Capivari, em 2 e 3 quartos): o preço por m² de imóveis com Q quartos, vezes a área do tipo. Em Capivari, 1 quarto usa a mediana de todos os 89 anúncios (R$ 3.400 por m²), como a cesta de hoje, porque só há 3 anúncios de 1 quarto, abaixo do mínimo de 10 da E71. Itacoatiara, Bom Jardim e a China: o preço por m² de todos os imóveis, vezes a área do tipo | `us-zillow-*-1q`, `-2q` e `us-zillow-*-3q` (nova); `br-fipezap`; `br-vivareal-capivari`; preços chineses de hoje | igual: o de 1 quarto para o adulto sozinho, o de 2 para a família |
| Financiamento | Entrada, juros, prazo, seguros e média real das prestações como hoje (E5, E40, E45, E55, E70, E72, E73); o seguro da hipoteca e os seguros do SFH seguem o valor do imóvel | `docs/cesta.md` | igual |
| Custos de quem é dono | O que é cobrado por m² usa a área do tipo: condomínio no Brasil (zero em Capivari, Itacoatiara e Bom Jardim, E129) e na China (zero em Tancheng, E130), IPTU de São Paulo e de Belo Horizonte (medianas por m² dos anúncios). O que é cobrado por domicílio fica igual para todos os tipos: IPTU médio por domicílio de Capivari, Itacoatiara e Bom Jardim, seguro da casa nos EUA (prêmio médio do estado). O imposto predial dos EUA é % do valor do imóvel | `cesta-br-vivareal-condominio-iptu`, `cesta-br-siconfi-iptu-2025`, `cesta-us-naic-homeowners-2023`, ACS (E72) | igual |
| Aluguel (variante) | EUA: aluguel bruto mediano do número de quartos (ACS, tabela B25031), que zera a energia (luz e gás) e a água. Brasil: preço por m² do número de dormitórios onde o índice separa, vezes a área do tipo; nos outros lugares e em Xangai, o preço por m² de todos os imóveis vezes a área. No Brasil, mais o condomínio e o IPTU da casa comprada do mesmo tipo (E123) | `us-acs-b25031`, `us-acs5-2024-b25031-fountain`, `br-fipezap`, `cn-sh-zhongzhi-rent` | igual |
| Saúde | Brasil: gasto do bolso da família média da POF ÷ pessoas por família × fator de idade (0,5817, E81) × P. China: gasto por pessoa × P. EUA: a parte do trabalhador no plano do emprego pela faixa (P = 1, individual; P = 2, trabalhador e mais um; P ≥ 3, familiar; no casal sem filhos com os 2 trabalhando, o mais barato entre o de trabalhador e mais um e o individual de cada um no próprio emprego, decisão do André em 20/11/2026, E102), mais a franquia e os copagamentos do bolso por pessoa × P | POF 2017-2018; anuários chineses; MEPS-IC 2025, Tabela IX (a faixa de 2 pessoas é nova, da mesma tabela) | igual |
| Escola | O custo de hoje da criança de 8 anos vezes e: livros e material (Brasil, EUA) ou almoço escolar nos dias letivos (China) | E8; POF, NRF, tabelas de almoço das cidades chinesas | igual |
| Creche | O custo de hoje da criança de 2 anos vezes b, com a refeição da China (E82), só no cenário com creche | E19, E44, E82 | igual |
| Transporte | Transporte público de ida e volta nos dias úteis para cada trabalhador, como hoje; no Brasil, o vale-transporte com o teto de 6% do salário básico. O salário bruto de `data/wages.csv` não depende da família (é o mesmo nas linhas `adulto1` e `ref4` de cada lugar), e o montador usa a linha de `adulto1` com 1 adulto e a de `ref4` com 2 adultos, com o mesmo número de trabalhadores. US-RURAL: um carro por casa, e o combustível e a manutenção por trabalhador (E9, E47) | E9, E52, C26 | igual |
| Água | 100 litros por pessoa por dia, P × 3,04 m³ por mês, na tarifa por faixas do lugar (a conta não é proporcional ao volume, porque a tarifa sobe por faixa) | E11 | igual |
| Comunicação | Um celular por adulto (A) e uma internet por casa | E12 | igual |
| Luz | O consumo da casa média, igual para todos os tipos, como hoje | E10 | igual |
| Gás | China e EUA: o gasto médio da casa, igual para todos. Brasil, botijão de 13 kg: o insumo de hoje para 1 pessoa (0,169 por mês) e para 4 (0,676); nos outros tamanhos, 0,169 × P, o consumo por pessoa que o adulto sozinho de hoje já usa (um quarto da família de 4 do Sindigás) | `cesta-sindigas-glp` (E10) | igual |
| Aquecimento central | A taxa por m² da temporada vezes a área do tipo (interna em Zhengzhou, construída em 衡水) | E10 | igual |
| Roupa, higiene, limpeza, móveis e lazer | A contagem de cada linha de `contract/listas.csv` pela coluna para_quem (tabela abaixo) | MIS 2024 (E30, E41, E91) | a regra reproduz n_ref4 e n_adulto1 de todas as 255 linhas (teste) |
| Reserva | 5% do resto da cesta, como hoje | PRD | igual |

### Contagem das listas por para_quem

| para_quem | Unidades | Família de referência | Adulto sozinho | Por quê |
|---|---|---|---|---|
| mulher, homem | 0,5 × A cada | 1 | 0,5 | o adulto é a média das listas de mulher e de homem, como no adulto sozinho de hoje (E3, sem fixar o sexo) |
| cada adulto | A | 2 | 1 | |
| criança de 2 anos | b | 1 | 0 | a lista da criança de 2 anos serve à faixa de 0 a 2 |
| criança de 8 anos | e | 1 | 0 | a lista da criança de 8 anos serve à faixa de 6 a 11 |
| cada criança | b + e | 2 | 0 | |
| cada pessoa | P | 4 | 1 | |
| casa | 1 | 1 | 1 | |
| família | P ÷ 4 | 1 | 0,25 | o adulto sozinho de hoje leva 1/4 da família de 4 (papel higiênico, toalhas, passeio e férias) |
| casal | 1; a linha que o adulto sozinho não tem (n_adulto1 = 0, a saída do casal) só com 2 adultos | 1 | 1 ou 0 | é o conjunto dos adultos da casa: cama, colchão e criados-mudos do quarto deles e os presentes que a casa dá; a saída a dois só existe com 2 adultos |
| mulher e criança de 2 anos | 0,5 × A + b | 2 | 0,5 | soma das duas regras (elástico de cabelo) |
| cada adulto e a criança de 8 anos | A + e | 3 | 1 | soma das duas regras (corte de cabelo, óculos de natação) |
| casal e criança de 8 anos | 1 + e | 2 | 1 | uma cômoda no quarto dos adultos e uma por criança de 6 a 11; a de 0 a 2 não tem cômoda na lista de hoje |
| cada cama | 1 + b + e | 3 | 1 | a cama de casal dos adultos e uma cama (ou berço) por criança |
| cada quarto | Q | 2 | 1 | |
| cada quarto e a sala | Q + 1 | 3 | 2 | |
| cada cômodo | Q + 3 | 5 | 4 | os quartos, a sala, a cozinha e o banheiro |

Nenhuma regra diminui com uma criança a mais (teste em todas as linhas e composições).

## Dados novos

Em `src/familias/dados/observacoes.csv` (mesmas colunas de `data/observacoes.csv`, chaves de família `3_quartos` e `2_pessoas`); as fontes novas em `src/familias/dados/fontes.csv`; os brutos baixados em `src/familias/dados/brutos/`.

| Dado | Lugar | Valor | Origem |
|---|---|---|---|
| Preço de compra de 3 quartos | US-NY, US-MED, US-RICO, US-POBRE, US-RURAL | US$ 665.826, 286.965, 364.935, 190.874 e 192.105 (junho de 2025) | Zillow, séries de 3 quartos por região metropolitana e por condado, baixadas em 19/11/2026 (`us-zillow-metro-3q`, `us-zillow-condado-3q`) |
| Preço por m² de 3 dormitórios | BR-SP, BR-RICO | R$ 11.538,43 e R$ 9.481,98 (dezembro de 2025) | FipeZAP, colunas 3D do arquivo de hoje (`data/brutos/fipezap-serieshistoricas.xlsx`) |
| Preço por m² de 3 quartos | BR-MED | R$ 3.481,48 (mediana de 33 anúncios) | anúncios de Capivari de hoje (`data/brutos/vivareal_capivari_venda_2026-11-12.csv`), a mesma conta dos de 2 quartos |
| Aluguel de 3 quartos | US-NY, US-MED, US-RICO, US-POBRE | US$ 2.270, 2.178, 1.957 e 1.423 por mês (2025) | ACS 2025 de 1 ano, B25031, coluna de 3 quartos do arquivo de hoje (`data/brutos/acsdt1y2025-b25031.dat`) |
| Aluguel de 3 quartos | US-RURAL | US$ 946 por mês (2020-2024) | ACS 2024 de 5 anos, B25031, condado de Fountain, baixada do endereço de dados do data.census.gov (`src/familias/dados/brutos/data-census-gov_acsdt5y2024_b25031_fountain.json`); a API do Census pede chave e o arquivo-resumo tem 38 MB |
| Aluguel por m² de 3 dormitórios | BR-SP, BR-RICO, BR-MED | R$ 53,27, 39,47 e 45,05 (Campinas) por m² por mês | FipeZAP, colunas 3D de locação do arquivo de hoje |
| Plano de saúde de trabalhador e mais um | US-NY, US-MED, US-RICO, US-POBRE, US-RURAL | US$ 372,83, 426,67, 509,58, 481,00 e 357,00 por mês | MEPS-IC 2025, Tabela IX, linha employee-plus-one dos arquivos de hoje (`data/brutos/meps-ic-*2025.xlsx`), ÷ 12 |

## O que fica de fora

- Crianças de 3 a 5 e de 12 a 17 anos, a pré-escola e o ensino médio (etapa 2 da E98); idosos, pessoa com deficiência, gravidez, mais de 2 adultos e mais de 4 crianças (E98).
- A escala do consumo de luz e do gás de cozinha (China e EUA) pelo tamanho da casa: fica o consumo da casa média, como hoje.
- Plano de saúde de quem não trabalha: com 2 adultos e 1 trabalhando, o plano do emprego cobre a casa pela faixa; não há plano individual para o outro adulto.
- A cesta de alimentos muda só pela energia; não há dieta própria da criança pequena.

## O que ficou incerto

- **Protetor solar por pessoa.** A lista de hoje dá 1,25 frasco por pessoa por ano, a média da família de referência (um frasco por pessoa e mais um para a criança de 8 anos, divididos por 4), e a regra por pessoa precisa reproduzir os dois tipos de hoje. Por isso uma casa com muitas crianças de 6 a 11 leva um pouco menos protetor do que a lista pede, e uma casa sem elas, um pouco mais. O efeito é de centavos por mês.

- **O m² de 1 quarto no Brasil é bem mais caro que o de 2.** No FipeZAP de dezembro de 2025, o m² de 1 dormitório custa 34% mais que o de 2 em São Paulo e 40% mais em Belo Horizonte, e no aluguel de Campinas, 31% mais. Com a regra de preço por número de quartos (a mesma que dá os números de hoje), o casal sem filhos (1 quarto, 50 m²) paga mais moradia que o casal com 1 criança (2 quartos, 61 m²) em BR-SP e BR-RICO, na compra e no aluguel, e em BR-MED no aluguel; em Belo Horizonte, o aluguel por m² de 3 dormitórios (R$ 39,47) também fica abaixo do de 2 (R$ 49,33), e a casa de 3 quartos sai mais barata que a de 2 no aluguel. O total da cesta continua subindo a cada criança (a medição confere). Trocar a regra (o preço de todos os dormitórios para todos os tipos, ou a casa mais barata entre as que servem à família) mudaria a cesta de hoje. Decidido pelo André em 20/11/2026 (emenda E101): a regra fica, e a pergunta da moradia no questionário explica que o m² do apartamento de 1 quarto custa mais.
- **Escola nos EUA:** o material escolar da NRF é por família, não por criança; vezes o número de crianças, pode passar do gasto real das famílias com mais de uma criança.
- **Gás de botijão por pessoa:** a escala linear pode errar para mais nas casas grandes e para menos nas pequenas; o Sindigás dá a duração do botijão nas famílias de 3 e de 4 pessoas, que não foram usadas para outros tamanhos.
- **Zillow de 3 quartos:** a série foi baixada uma semana depois das de 1 e 2 quartos, e a Zillow revisa a série toda: o valor de junho de 2025 de 2 quartos mudou de 0,5% a 1,3% entre as duas baixas.
- **Plano de trabalhador e mais um:** o erro-padrão anual vai de US$ 345 (resto de Indiana) a US$ 676 (resto do Texas), de 8% a 12% do valor, na mesma ordem das outras duas faixas.
- **Regra do casal nas listas:** a regra usa a coluna n_adulto1 para separar a saída do casal (só com 2 adultos) do conjunto dos adultos (cama, presentes); é uma leitura da lista de hoje, não uma regra publicada.

## Salário líquido por composição

Tarefa 1.4.2. `out/familias_salarios.csv` tem uma linha por lugar, tipo de casa e variante (a principal e `aluguel` nos 13 lugares onde `data/basket.csv` tem aluguel; Lishui não tem): 18 × 45 + 13 × 45 = 1.395 linhas, com as colunas de valor de `data/wages.csv` (grupo `referencia`), por trabalhador.

- O salário bruto por trabalhador é o de `data/wages.csv`, igual para todos os tipos do lugar; mudam os descontos, pelos dependentes de cada país, e, no Brasil, o salário-família, pelas crianças (tabela abaixo).
- A conta é a de `src/salarios/salarios.mjs`: os módulos `src/salarios/impostos_*.mjs` ganharam a função da casa (`casoBRCasa`, `casoCNCasa`, `federalUSCasa`) e os casos de hoje passam por ela.
- Nos EUA, os juros do financiamento, o imposto predial e o prêmio do plano de saúde de cada tipo saem da cesta desse tipo, montada em memória pelo montador (`src/cesta/montar.mjs` com as composições de `src/familias/cesta.mjs`). No casal sem filhos com os 2 trabalhando, onde a cesta tem 2 planos individuais (E102: US-NY, US-MED, US-RICO e US-POBRE), cada trabalhador abate o próprio prêmio antes do imposto e da contribuição.
- A linha `aluguel` do Brasil repete a principal: o imposto do Brasil não depende do caminho da casa.

Rodar:

- Tabela: `node src/familias/salarios.mjs` grava `out/familias_salarios.csv` (`--out DIR` grava em outra pasta; `--root DIR` lê de outro repositório).
- Medição: `node tools/check.mjs familias-salarios` (a grade completa, o salário por hora positivo e os três tipos de hoje iguais a `data/wages.csv`, coluna a coluna, nas duas variantes).
- Testes: `node --test "src/salarios/*.test.mjs" "src/familias/*.test.mjs"` (`src/familias/salarios.test.mjs` tem as contas à mão de cada país e dos casos novos).
- `data/wages.csv` não muda: `node src/salarios/salarios.mjs && git diff --quiet -- data/wages.csv && echo IGUAL`.

### Dependentes em cada país (2025)

| País ou estado | Regra | Fonte |
|---|---|---|
| Brasil | Salário-família de R$ 65 por mês por criança, para cada um dos pais que trabalha e ganha até R$ 1.906,04, e abono do PIS de um salário mínimo por ano para cada um que ganha até R$ 2.874 em média (E139). Dependentes do imposto de renda: os filhos (até 21 anos) e o cônjuge; R$ 2.275,08 por dependente no ajuste anual e R$ 189,59 por mês no 13º. O cônjuge só entra como dependente de quem trabalha quando não tem renda (casal com 1 trabalhando). Um dependente não pode ser deduzido por dois contribuintes: com os 2 trabalhando, cada filho fica com um dos dois, e vale a divisão de menor imposto da casa (com 4 filhos e o salário de São Paulo, 3 com um e 1 com o outro: R$ 214,48 de imposto por ano, contra R$ 227,80 com os 4 em um só; a divisão muda com o salário, e o código escolhe a de menor imposto em cada lugar). Cada trabalhador fica com o maior entre as deduções legais e o desconto simplificado, como hoje | [Lei 9.250/1995, art. 35](https://www.planalto.gov.br/ccivil_03/leis/l9250.htm) (dependentes; § 4º, um só contribuinte por dependente); [tabelas de 2025 da Receita Federal](https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2025) (valor por dependente) |
| China | 3岁以下婴幼儿照护 (criança de menos de 3 anos, as de 0 a 2) e 子女教育 (filho de 3 anos ou mais em educação, as de 6 a 11): 2.000 元 por mês por criança. Cada dedução vai 100% para um dos pais ou metade para cada; a moradia (juros, 1.000 元 por mês, ou aluguel, 1.500 元 em Xangai) vai para um dos dois. Com 1 trabalhando, ele fica com tudo; com os 2, vale a divisão de menor imposto da casa (E56). A lei não tem dedução pelo cônjuge sem renda | [国发〔2023〕13号](https://fgk.chinatax.gov.cn/zcfgk/c102440/c5213594/content.html) (valores); [国发〔2022〕8号](https://jiangsu.chinatax.gov.cn/art/2022/3/29/art_8349_379529.html) (criança de menos de 3 anos, divisão entre os pais); [国发〔2018〕41号](https://fgk.chinatax.gov.cn/zcfgk/c102440/c5209858/content.html) (educação, moradia, divisão entre os pais) |
| EUA, federal | Situação: o casal declara junto; o adulto sozinho com filhos, como chefe de família (head of household); sem filhos, como solteiro. Chefe de família: dedução padrão de US$ 23.625 e faixas de 10% até US$ 17.000, 12% até 64.850, 22% até 103.350, 24% até 197.300, 32% até 250.500, 35% até 626.350 e 37% acima. Crédito por filho: US$ 2.200 por criança menor de 17 anos (todas as do montador), com até US$ 1.700 por criança pagos em dinheiro, até 15% da renda do trabalho acima de US$ 2.500 (com 3 ou mais filhos, o maior entre isso e a contribuição paga menos o EITC). EITC de 2025: máximo de US$ 649, 4.328, 7.152 e 8.046 com 0, 1, 2 e 3 ou mais filhos; acaba em US$ 19.104, 50.434, 57.310 e 61.555 (solteiro e chefe de família) ou 26.214, 57.554, 64.430 e 68.675 (casal); entrada de 7,65%, 34%, 40% e 45% e redução de 7,65%, 15,98%, 21,06% e 21,06% | [Rev. Proc. 2024-40](https://www.irs.gov/pub/irs-drop/rp-24-40.pdf) (tabela 2 da seção 3.01, faixas do chefe de família; seção 3.06, EITC com 3 ou mais filhos); [IRS, dedução padrão de 2025](https://www.irs.gov/newsroom/new-and-enhanced-deductions-for-individuals) (já com a lei de 4/7/2025, Public Law 119-21); [instruções do Schedule 8812 de 2025](https://www.irs.gov/instructions/i1040s8) (crédito por filho, parte II-B); [26 U.S. Code § 32](https://www.law.cornell.edu/uscode/text/26/32) (percentuais do EITC) |
| Nova York (US-NY) | Chefe de família (situação ④): dedução padrão de US$ 11.200; US$ 1.000 por dependente; faixas do estado (4% até US$ 12.800; US$ 512 + 4,5% até 17.650; 730 + 5,25% até 20.900; 901 + 5,5% até 107.650; 5.672 + 6% até 269.300) e da cidade (3,078% até US$ 14.400; 443 + 3,762% até 30.000; 1.030 + 3,819% até 60.000; 2.176 + 3,876% acima); crédito escolar da cidade de US$ 63 e 25 + 0,228% do que passa de US$ 14.400. Crédito de moradia (household credit) do casal e do chefe de família pelo número de pessoas da declaração (tabelas 2 e 5). Crédito estadual por filho: US$ 1.000 por criança menor de 4 anos (as de 0 a 2) e US$ 330 por criança de 4 a 16 (as de 6 a 11), menos US$ 16,50 a cada US$ 1.000 de renda federal acima de US$ 75.000 (solteiro e chefe de família) ou 110.000 (casal); reembolsável | [Instruções do IT-201 de 2025](https://www.tax.ny.gov/forms/html-instructions/2025/it/it201i-2025.htm); [instruções do IT-213 de 2025](https://www.tax.ny.gov/forms/html-instructions/2025/it/it213i-2025.htm) |
| Minnesota (US-RICO) | Chefe de família: dedução padrão de US$ 22.500 e faixas de 5,35% até US$ 40.100, 6,8% até 161.130, 7,85% até 264.050 e 9,85% acima; US$ 5.200 por dependente. Crédito por filho de US$ 1.750 por criança menor de 18 anos e crédito da família que trabalha (Working Family Credit) de 4% da renda do trabalho até US$ 9.480 (o acréscimo por filho desse crédito só vale para filho de 18 anos ou mais), reembolsáveis e reduzidos juntos em 12% da renda (a do trabalho ou a federal, a maior) acima de US$ 37.910 (casal) ou 31.950 (as outras situações). A regra reproduz, dólar a dólar, a tabela oficial da renda máxima por número de filhos (de 1 a 8, casal e outras situações), com o crédito arredondado ao dólar (teste) | [Departamento da Receita de Minnesota, crédito por filho](https://www.revenue.state.mn.us/child-tax-credit); [Minn. Stat. 290.0661](https://www.revisor.mn.gov/statutes/cite/290.0661) (crédito por filho, redução conjunta de 12%); [Minn. Stat. 290.0671](https://www.revisor.mn.gov/statutes/cite/290.0671) (crédito da família que trabalha); [valores de 2025](https://www.revenue.state.mn.us/mndor-pp/20636?type=html); [faixas de 2025](https://www.revenue.state.mn.us/minnesota-income-tax-rates-and-brackets) |
| Indiana (US-RURAL) | Alíquota única (3% do estado e 2,1% do condado) sobre a renda federal menos as isenções: US$ 1.000 por contribuinte (2.000 no casal), US$ 1.000 por dependente e US$ 1.500 a mais por filho menor de 19 anos. A situação de chefe de família não muda essa conta: o adulto sozinho tem a isenção de 1 contribuinte. Crédito estadual de 10% do EITC federal, como hoje | [Livreto do IT-40 de 2025](https://forms.in.gov/Download.aspx?id=16915) (a página recusou o acesso, erro 403, em 20/11/2026; a regra é a da cópia da tarefa 1.1.3) |
| Texas (US-MED, US-POBRE) | Sem imposto de renda de pessoa física | [Constituição do Texas, art. 8, seção 24-a](https://statutes.capitol.texas.gov/Docs/CN/htm/CN.8.htm) |

A lei de julho de 2025 (Public Law 119-21) mudou dois valores federais de 2025 que a conta usa: a dedução padrão (a do chefe de família foi de US$ 22.500, na Rev. Proc. 2024-40, para 23.625) e o crédito por filho (de US$ 2.000 para 2.200). As faixas e o EITC de 2025 são os da Rev. Proc. 2024-40.

### O que fica de fora e o que ficou incerto

- **Minnesota, ano dos valores:** confirmado na releitura de 20/11/2026: o PDF oficial dos valores corrigidos de 2025 da Receita de Minnesota traz os limites de US$ 37.910 e 31.950 e a renda do trabalho de US$ 9.480 (a lei traz os de 2023, US$ 35.000, 29.500 e 8.750, corrigidos pela inflação todo ano).
- **Nova York, renda alta do chefe de família:** a planilha de renda acima de US$ 107.650 e o ajuste da dedução detalhada de renda alta não foram implementados para o chefe de família; a conta para se um caso chegar lá (a maior renda de chefe de família da tabela é US$ 77.148).
- **Crédito estadual e da cidade sobre a renda do trabalho em Nova York:** fora da conta, como hoje; a conta para se o EITC federal for positivo em Nova York (nenhum tipo tem, com o salário de US$ 77.148).
- **Dedução detalhada de Nova York:** só os juros do financiamento, como em `data/wages.csv`; o imposto predial da cesta não entra.
- **Fora da conta, como hoje:** os créditos por gasto com creche (federal e de Nova York) e as deduções de instrução e de despesas médicas do Brasil. No Brasil, o 13º leva os dependentes do mesmo trabalhador que os deduz no ajuste anual.

## Horas por composição

Tarefa 1.4.3. `out/familias_horas.csv` tem uma linha por lugar, tipo de casa, cenário (sem creche e, quando há criança de 0 a 2 anos, com creche) e variante (a principal e `aluguel` nos 13 lugares que a têm): 18 × 75 + 13 × 75 = 2.325 linhas, com as colunas de `out/dlh.csv`.

- A conta é a do motor de horas (`src/dlh/motor.mjs`), com as mesmas funções: o custo do mês da cesta do tipo, menos o que o FGTS (Brasil) ou o 公积金 (China) paga da prestação, dividido pelo salário por hora líquido do tipo (`out/familias_salarios.csv`). O comprometimento divide o mesmo custo pela renda de quem trabalha na casa.
- O fundo conta cada trabalhador: com os 2 trabalhando, o abatimento é o dobro, até o teto da prestação. Na China, o teto só limita em casais com os 2 trabalhando e no máximo 1 criança, em CN-MED e CN-POBRE; no Brasil, o teto de 80% nunca é alcançado. O aluguel não recebe o fundo.
- O custo soma as linhas da cesta montadas em memória, como o motor soma `data/basket.csv`, e bate com a soma dos itens de `out/familias_cesta.csv` em todas as linhas. Os três tipos de hoje saem iguais a `out/dlh.csv`.
- As outras variantes e os cenários de salário do motor (carro, escola particular, plano privado, lazer completo e as horas da lei na China) ficam fora, como na cesta e no salário por composição.
- **Uma criança a mais pode baixar as horas nos EUA.** Em 18 casos, em US-RICO (Minnesota) e US-RURAL (Indiana), sempre com 1 adulto trabalhando, o crédito por filho federal e o do estado sobem o salário líquido mais do que a criança sobe o custo. Exemplo: em US-RICO, o adulto sozinho com 3 crianças de 0 a 2 anos, com creche e casa comprada, precisa de 291,07 horas por mês; com mais uma criança de 6 a 11, de 285,44. O custo nunca cai com uma criança a mais (2.496 pares conferidos na releitura de 20/12/2026).

Rodar:

- Tabela: `node src/familias/horas.mjs` grava `out/familias_horas.csv` (refaz o salário em memória; `--out DIR` e `--root DIR` como nas outras).
- Medição: `node tools/check.mjs familias-horas` (a grade completa, a fórmula das horas, os três tipos de hoje iguais a `out/dlh.csv` e `node src/familias/build.mjs` refazendo as três tabelas iguais byte a byte).
