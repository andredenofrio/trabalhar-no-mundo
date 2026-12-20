# Regiões de custo mediano

**Depois (19/11/2026, emenda E95):** as tabelas completas citadas abaixo como "na pasta de rascunho" estão no repositório, em `data/regioes/`, e `node tools/check.mjs percentis` refaz a fila de cada país e confere o valor, a faixa do acumulado e a regra de escolha de cada um dos 15 lugares.

Tarefa 1.1.4 (pendência 3). O DWWF compara a maior metrópole e uma região de custo mediano em cada país. Este documento reúne, por país, os critérios candidatos para escolher essa região, com fonte aberta, data de consulta, tipo de dado e a região que cada critério escolhe. Não traz recomendação: o critério comum e as regiões são decisão do André.

**Critério decidido em 12/11/2026 (emenda E23):** a região mediana é a cidade do meio entre as mais ricas e as mais pobres, pela renda por pessoa dos moradores, nos três países. O PIB por pessoa ficou de fora porque mede a capacidade produtiva, não o que fica com quem mora. Os critérios de custo abaixo continuam como registro da pesquisa, mas não escolhem mais a região. **Conta decidida em 12/11/2026 (emenda E24):** mediana ponderada pela população entre todas as cidades de cada país: municípios no Brasil, cidades de nível de prefeitura na China (só a parte urbana) e condados nos EUA. 

**Medida e regiões decididas em 12/11/2026 (emenda E26):** renda média por pessoa nos três países, com a pesquisa domiciliar do Census (ACS) nos EUA. Brasil: Capivari (SP), no lugar de Fortaleza. EUA: Tarrant County, Texas (Fort Worth). China (emenda E31): Zhengzhou (郑州).

Todas as páginas e arquivos citados foram abertos em **12/11/2026**. Tipos de dado:

- **Observado oficial:** medido por órgão de estatística (pesquisa domiciliar, pesquisa de preços).
- **Estimativa oficial:** calculada por órgão oficial a partir de dados observados.
- **Estimativa de terceiros:** calculada por instituto de pesquisa ou ONG.
- **Conta própria:** mediana, posição ou ponderação calculada nesta tarefa sobre os dados da fonte. Os cálculos ficam fora do repositório, na pasta de rascunho da tarefa.

## Região mediana pela renda por pessoa (emendas E23 e E24)

Segunda rodada da tarefa 1.1.4, feita por três subagentes em paralelo, um por país, com autorização do André. A conta de cada país foi refeita a partir da tabela completa e bateu. Os arquivos (tabelas, scripts e saídas) ficam na pasta de rascunho da tarefa, fora do repositório. As seções Brasil, Estados Unidos e China mais abaixo registram a primeira rodada, com critérios de custo, que não escolhem mais a região.

### Brasil

Aplica o critério da emenda E23 (renda por pessoa dos moradores) com a conta da emenda E24: ordenar os 5.570 municípios da renda mais baixa para a mais alta, acumular a população e achar o município em que o acumulado passa de 50%. Não traz recomendação: a escolha da região é do André.

Todas as páginas, arquivos e respostas de API citados foram abertos em **12/11/2026**. A tabela completa (`municipios.csv`), os scripts (`baixar.sh` e `calcular_mediana.py`) e a saída da conta (`saida_calculo.txt` e `resultados.json`) ficam na pasta de rascunho da tarefa, fora do repositório. O `municipios.csv` tem uma linha por município em cada combinação de renda e peso (11 combinações, 61.254 linhas); as colunas `fonte_renda`, `fonte_pop` e `ano_pop` separam as combinações.

#### Fontes de renda por pessoa por município

| Fonte | O que mede | Ano | Média ou mediana | Municípios | Tipo de dado |
|---|---|---|---|---|---|
| IBGE, Censo 2022, tabela 10295 do SIDRA ([tabela](https://sidra.ibge.gov.br/tabela/10295), [consulta na API](https://apisidra.ibge.gov.br/values/t/10295/n6/all/v/13604,13431,13534/p/2022/c2/6794/c86/95251/c58/95253)) | Rendimento nominal mensal domiciliar per capita: a soma dos rendimentos de todas as fontes dos moradores do domicílio, dividida pelo número de moradores, sem contar pensionistas, empregados domésticos e seus parentes. Só domicílios particulares permanentes ocupados | Julho de 2022 (data de referência 31/07/2022); tabela atualizada em 09/10/2025 | As duas: a média do município (variável 13431) e a mediana do município (variável 13534) | 5.570 | Observado oficial (questionário da amostra, resultados preliminares) |
| IBGE, Censo 2010, tabela 3578 do SIDRA ([consulta na API](https://apisidra.ibge.gov.br/values/t/3578/n6/all/v/2035,2012,2013/p/2010/c1/6795/c386/9680)) | Mesmo conceito, com as mesmas exclusões | 2010 | As duas (variáveis 2012 e 2013) | 5.565 | Observado oficial |
| Atlas do Desenvolvimento Humano no Brasil (PNUD, Ipea e Fundação João Pinheiro), série ADH_RDPC republicada pelo Ipeadata ([valores na API](http://www.ipeadata.gov.br/api/odata4/ValoresSerie(SERCODIGO='ADH_RDPC')), [metadados](http://www.ipeadata.gov.br/api/odata4/Metadados)) | "Razão entre o somatório da renda de todos os indivíduos residentes em domicílios particulares permanentes e o número total desses indivíduos", calculada sobre os microdados do Censo | 2010, em reais de 1º de agosto de 2010 | Só média | 5.564 (falta Nazária, PI) | Estimativa de terceiros (parceria do PNUD com dois órgãos públicos, Ipea e FJP; não é o órgão de estatística) |

O conceito do IBGE está na publicação *Censo Demográfico 2022: Trabalho e rendimento: resultados preliminares da amostra* ([PDF](https://biblioteca.ibge.gov.br/visualizacao/livros/liv102211.pdf)): definição na p. 32 do PDF; fontes do rendimento na p. 63 do PDF: "soma do valor do rendimento mensal de todas as fontes (trabalho, aposentadorias e pensões, benefícios de programas sociais etc.)". O Questionário da Amostra foi aplicado 7.793.421 vezes, 10,6% do total de questionários (p. 12 do PDF). As páginas citadas aqui são as do arquivo PDF, não as da numeração impressa.

Não há Atlas municipal com o Censo 2022. A nota da série ADH_RDPC no Ipeadata diz "Fonte primária aguarda microdados do Censo 2022", e a página [Sobre o Atlas](https://www.atlasbrasil.org.br/acervo/atlas) só cita os censos de 1991, 2000 e 2010 para os municípios. Conferência: o Atlas dá a São Paulo R$ 1.516,21 em 2010 ([perfil do município](https://www.atlasbrasil.org.br/perfil/municipio/355030), seção Renda), o mesmo valor da API do Ipeadata.

#### População usada como peso

| Peso | Fonte | Ano | Tipo de dado | Uso |
|---|---|---|---|---|
| População residente | IBGE, Censo 2022, tabela 4709, variável 93 ([consulta na API](https://apisidra.ibge.gov.br/values/t/4709/n6/all/v/93/p/2022)) | 2022 | Observado oficial | Peso principal das contas de 2022 (203.080.756 pessoas) |
| Moradores na base do rendimento | Mesma tabela 10295, variável 13604 | 2022 | Observado oficial (amostra) | Teste: é a população sobre a qual o rendimento foi calculado (202.044.533 pessoas, 1.036.223 a menos) |
| População residente estimada em 1º de julho | IBGE, Estimativas de População, tabela 6579, variável 9324 ([consulta na API](https://apisidra.ibge.gov.br/values/t/6579/n6/all/v/9324/p/2024,2025,2026)); períodos de 2025 e 2026 atualizados em 28/08/2026 | 2025 e 2026 | Estimativa oficial | Teste de outro ano de população |
| População residente | IBGE, Censo 2010, tabela 202 ([consulta na API](https://apisidra.ibge.gov.br/values/t/202/n6/all/v/93/p/2010/c2/0/c1/0)) | 2010 | Observado oficial | Contas do Censo 2010 |
| População total | Atlas, série ADH_PESOTOT no Ipeadata ([valores](http://www.ipeadata.gov.br/api/odata4/ValoresSerie(SERCODIGO='ADH_PESOTOT'))) | 2010 | Observado oficial, republicado pelo Atlas | Conta do Atlas |

#### Critérios e regiões

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| Mediana ponderada pela população da **renda média** por pessoa do município, Censo 2022, peso: população residente de 2022 | Censo 2022, tabelas 10295 e 4709 (links acima) | 12/11/2026 | Observado oficial (renda da amostra, população do Censo); mediana ponderada por conta própria | Capivari, SP (código 3510401; 50.068 hab.) | Região imediata de Piracicaba, intermediária de Campinas, interior de São Paulo | R$ 1.570,15 por mês. Posição 4.345 de 5.570. A população acumulada passa de 49,990% para 50,015% dentro de Capivari: o ponto está no fio da navalha. Referências nacionais: média de R$ 1.638,06 e mediana de R$ 1.000,00 por pessoa |
| Mesma conta, peso: moradores na base do rendimento | Tabela 10295 | 12/11/2026 | Idem | Muriaé, MG (103.317 moradores na base) | Zona da Mata, região intermediária de Juiz de Fora | R$ 1.569,08; acumulado de 49,954% a 50,005% |
| Mesma conta, peso: estimativa de 2025 (e de 2026) | Tabelas 10295 e 6579 | 12/11/2026 | Observado oficial (renda) e estimativa oficial (população); conta própria | Paranaguá, PR (150.104 hab. em 2025; 150.436 em 2026) | Região imediata de Paranaguá, intermediária de Curitiba | R$ 1.570,84; acumulado de 49,963% a 50,034% (2025) e de 49,946% a 50,016% (2026) |
| Mediana ponderada pela população da **renda mediana** por pessoa do município, Censo 2022, peso: população residente de 2022 | Tabelas 10295 e 4709 | 12/11/2026 | Observado oficial; conta própria | Ponte Nova, MG (código 3152105; 57.776 hab.), num empate de 15 municípios em R$ 1.075,00 | Zona da Mata, região intermediária de Juiz de Fora | R$ 1.075,00; acumulado de 49,992% a 50,021%. Os 15 municípios com R$ 1.075,00 ocupam de 49,977% a 50,292% da população; a ordem entre eles segue só o código do IBGE, então qualquer um deles poderia ser o mediano. Entre eles está Várzea Grande, MT (300.078 hab.) |
| Mesma conta, peso: moradores na base do rendimento, ou estimativa de 2025 | Tabelas 10295 e 6579 | 12/11/2026 | Idem | São Vicente, SP (324.223 na base; 338.326 em 2025) | Região imediata de Santos, intermediária de São Paulo | R$ 1.073,33; acumulado de 49,855% a 50,015% (base) e de 49,874% a 50,033% (2025) |
| Mesma conta, peso: estimativa de 2026 | Tabelas 10295 e 6579 | 12/11/2026 | Idem | Formoso, GO (4.643 hab.) | Norte de Goiás, região imediata de Porangatu | R$ 1.074,67, empatado com Queluzito, MG; acumulado de 50,000% a 50,002% |
| Renda média por pessoa, Censo 2010, peso: população residente de 2010 | Tabelas 3578 e 202 | 12/11/2026 | Observado oficial; conta própria | Nova Esperança do Sul, RS (4.671 hab.) | Região imediata de Santiago, intermediária de Santa Maria | R$ 714,14 (2010); acumulado de 49,999% a 50,001%. Gravataí, RS, é o terceiro vizinho acima, com R$ 714,39 |
| Renda mediana por pessoa, Censo 2010, peso: população residente de 2010 | Tabelas 3578 e 202 | 12/11/2026 | Observado oficial; conta própria | Cariacica, ES (348.738 hab.), num empate de 8 municípios em R$ 423,33 | Região imediata de Vitória | R$ 423,33 (2010); acumulado de 49,999% a 50,181% |
| Renda média por pessoa do Atlas, 2010, peso: população total do Atlas | Ipeadata, séries ADH_RDPC e ADH_PESOTOT | 12/11/2026 | Estimativa de terceiros; conta própria | Gravataí, RS (255.660 hab.) | Região imediata de Porto Alegre | R$ 737,29 (reais de agosto de 2010), empatado com Nova Granada, SP; acumulado de 49,985% a 50,119% |

Vizinhos do município mediano nas duas contas principais (Censo 2022, peso da população residente de 2022; conta própria):

| Conta | Posição | Município | Renda por pessoa (R$/mês) | População 2022 | Acumulado da população |
|---|---|---|---|---|---|
| Média | 4.342 | Três Fronteiras, SP | 1.569,16 | 6.804 | 49,977% a 49,981% |
| Média | 4.343 | Palestina, SP | 1.569,56 | 11.476 | 49,981% a 49,986% |
| Média | 4.344 | Confins, MG | 1.569,68 | 7.350 | 49,986% a 49,990% |
| Média | **4.345** | **Capivari, SP** | **1.570,15** | **50.068** | **49,990% a 50,015%** |
| Média | 4.346 | Madre de Deus de Minas, MG | 1.570,26 | 5.191 | 50,015% a 50,017% |
| Média | 4.347 | Marcelândia, MT | 1.570,67 | 11.396 | 50,017% a 50,023% |
| Média | 4.348 | Paranaguá, PR | 1.570,84 | 145.829 | 50,023% a 50,095% |
| Mediana | 3.592 | Formoso, GO | 1.074,67 | 4.660 | 49,975% a 49,977% |
| Mediana | 3.593 | Canápolis, MG | 1.075,00 | 10.608 | 49,977% a 49,982% |
| Mediana | 3.594 | Caxambu, MG | 1.075,00 | 21.056 | 49,982% a 49,992% |
| Mediana | **3.595** | **Ponte Nova, MG** | **1.075,00** | **57.776** | **49,992% a 50,021%** |
| Mediana | 3.596 | Santa Maria de Jetibá, ES | 1.075,00 | 41.636 | 50,021% a 50,041% |
| Mediana | 3.597 | Conchal, SP | 1.075,00 | 28.101 | 50,041% a 50,055% |
| Mediana | 3.598 | Luiziânia, SP | 1.075,00 | 4.701 | 50,055% a 50,058% |

Onde ficam São Paulo e Fortaleza (faixa da população que cada uma ocupa na fila, da renda mais baixa para a mais alta; conta própria):

| Conta | São Paulo | Fortaleza |
|---|---|---|
| Censo 2022, média, peso 2022 | R$ 2.713,36; percentil 88,8 a 94,4 (posição 5.529 de 5.570) | R$ 1.668,98; percentil 57,0 a 58,2 (posição 4.656) |
| Censo 2022, mediana, peso 2022 | R$ 1.340,00; percentil 76,8 a 82,5 (posição 5.076) | R$ 900,00; percentil 36,8 a 38,0 (posição 2.753) |
| Censo 2022, peso: moradores na base do rendimento | Média: 88,8 a 94,4. Mediana: 76,9 a 82,5 | Média: 57,0 a 58,2. Mediana: 36,9 a 38,1 |
| Censo 2022, peso: estimativa de 2025 | Média: 88,8 a 94,4. Mediana: 76,9 a 82,5 | Média: 56,9 a 58,1. Mediana: 36,9 a 38,1 |
| Censo 2022, peso: estimativa de 2026 | Média: 88,9 a 94,4. Mediana: 76,9 a 82,4 | Média: 56,8 a 58,1. Mediana: 36,9 a 38,1 |
| Censo 2010, média | R$ 1.416,13; percentil 85,3 a 91,2 | R$ 812,61; percentil 61,5 a 62,8 |
| Censo 2010, mediana | R$ 616,67; percentil 80,7 a 86,6 | R$ 366,80; percentil 38,0 a 39,3 |
| Atlas 2010, média | R$ 1.516,21; percentil 89,9 a 95,8 | R$ 846,36; percentil 61,5 a 62,8 |

Municípios com 500 mil habitantes ou mais mais próximos do ponto (Censo 2022, peso 2022; conta própria):

- Pela média: Teresina, PI (R$ 1.559,89; percentil 49,2 a 49,6) e São Luís, MA (R$ 1.595,48; 51,1 a 51,6) ficam dos dois lados do ponto. Depois vêm Serra, ES (48,3 a 48,6) e Maceió, AL (52,3 a 52,8).
- Pela mediana: Aracaju, SE (R$ 1.070,67; 48,9 a 49,2) e Serra, ES (R$ 1.100,00; 50,9 a 51,1). Entre eles, com 300 mil ou mais: Betim, MG (49,2 a 49,4), São Vicente, SP (49,8 a 50,0) e Várzea Grande, MT (50,1 a 50,3).

**No fio da navalha.** Em todas as contas, o ponto de 50% cai num município pequeno perto da borda, e o município muda com qualquer troca de peso. Já o valor da renda mediana quase não muda: pela média, fica entre R$ 1.569,08 e R$ 1.570,84 nos quatro pesos; pela mediana, entre R$ 1.073,33 e R$ 1.075,00. Entre 49% e 51% da população há 128 municípios, com renda média de R$ 1.556,49 a R$ 1.590,76; pela mediana, 112 municípios, de R$ 1.070,67 a R$ 1.100,00. Nenhum município das contas de 2022 é capital: eles têm de 4.643 a 338.326 habitantes. De 2010 para 2022, o município mediano também muda (Nova Esperança do Sul e Gravataí para Capivari).

#### Ressalvas

- **Resultados preliminares da amostra.** A nota 1 da tabela 10295 diz: "Dados dos resultados preliminares da amostra, estimados a partir de áreas de ponderação preliminares". A publicação diz que os resultados não preliminares sairão "em momento futuro" (p. 40 do PDF). A tabela não traz coeficiente de variação. Por isso, não dá para dizer se R$ 1 de diferença entre Capivari e seus vizinhos supera o erro da amostra; nos municípios pequenos, provavelmente não.
- **Média e mediana do município mudam o lado de Fortaleza.** Pela média, Fortaleza fica acima do ponto (percentil 57 a 58); pela mediana, abaixo (37 a 38). A renda média de Fortaleza (R$ 1.668,98) é 1,85 vez a mediana (R$ 900,00). Em São Paulo, a razão é 2,02 (R$ 2.713,36 contra R$ 1.340,00).
- **Empates na mediana.** As medianas municipais se concentram em valores redondos: 15 municípios têm exatamente R$ 1.075,00. O desempate pelo código é arbitrário, e qualquer outro desempate muda o município.
- **A fila é de municípios, não de pessoas.** A conta do E24 põe cada pessoa na posição da renda do seu município, não da própria renda. Pela própria renda, a pessoa do meio do país tem R$ 1.000,00 por mês (mediana nacional do Censo 2022). Na fila de municípios, a pessoa do meio mora num município com renda média de R$ 1.570,15 ou mediana de R$ 1.075,00. São Paulo entra como um bloco de 11,45 milhões de pessoas (5,6% da população).
- **Renda nominal de julho de 2022, sem deflator.** O salário mínimo da época era R$ 1.212,00 (publicação, p. 32 do PDF). A conta mede renda, não custo de vida, como decidiu o E23.
- **Exclusões.** O rendimento só cobre moradores de domicílios particulares permanentes ocupados, sem pensionistas, empregados domésticos e seus parentes. A troca do peso pela população dessa base troca o município mediano (Capivari para Muriaé; Ponte Nova para São Vicente).
- **Município novo.** Boa Esperança do Norte, MT, aparece nas estimativas de 2025 e 2026 (5.877 e 5.983 hab.) sem renda do Censo 2022 e ficou fora dessas contas.
- **Atlas e IBGE em 2010.** Os valores diferem (São Paulo: R$ 1.516,21 no Atlas e R$ 1.416,13 no IBGE). A definição do Atlas fala em todos os moradores de domicílios particulares permanentes; a do IBGE exclui pensionistas, empregados domésticos e parentes. Os textos lidos não explicam o resto da diferença. Os dois põem o ponto perto de Gravataí, RS.

**O que não abriu:**

- `apisidra.ibge.gov.br/desctabapi.aspx` (descrição da tabela) respondeu 403 com desafio do Cloudflare ("Just a moment...") e não foi contornado. As notas da tabela 10295 foram lidas no Chrome, em sidra.ibge.gov.br.
- A notícia da Agência IBGE de 09/10/2025 sobre os resultados de trabalho e rendimento (número 44711) deu página 404 nos três endereços tentados. A publicação em PDF substituiu a notícia.
- A notícia do PNUD sobre o IDHM de 2024 (undp.org) deu 403 na ferramenta de leitura de páginas e não foi aberta no Chrome. Pela página do Atlas e pela nota do Ipeadata, o Atlas municipal ainda não usa o Censo 2022.
- A página de biblioteca do Atlas monta os links de download por uma chamada interna e não foi explorada. Os dados do Atlas vieram da API do Ipeadata.
- Não foram procurados os microdados da amostra do Censo 2022, que permitiriam medir o erro da renda por município.
- Nada ficou pendente de download pelo navegador. Todos os arquivos vieram pelo terminal, de fontes abertas: API do SIDRA, API de agregados do IBGE, API de localidades do IBGE, API do Ipeadata e o PDF da biblioteca do IBGE.

### Estados Unidos

Recorte US-MED, com o critério das emendas E23 e E24: renda por pessoa dos moradores, mediana ponderada pela população entre todos os condados. Conta: os condados vão da renda mais baixa para a mais alta, a população é acumulada, e o condado mediano é aquele em que o acumulado passa de 50%. A conta foi feita com duas medidas de renda, que medem coisas diferentes. Não traz recomendação: a escolha é do André.

Todas as páginas e arquivos citados foram abertos em **12/11/2026**. Tabela completa: `condados.csv`; conta: `calcula.py`; saída da conta: `resultado.txt` (pasta de rascunho `1.1.4/us`).

#### Condado mediano

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| (a) Renda pessoal por pessoa da BEA, 2024, mediana ponderada pela população da BEA de 2024, entre as 3.115 unidades de condado da BEA | BEA, CAINC1, linhas 2 e 3 ([arquivo CAINC1.zip](https://apps.bea.gov/regional/zip/CAINC1.zip); o arquivo diz "Last updated: February 5, 2026-- new statistics for 2024") | 12/11/2026 | Estimativa oficial (BEA, contas regionais montadas sobretudo com registros administrativos); mediana por conta própria | Lancaster County, Nebraska (FIPS 31109) | Lincoln, capital de Nebraska. Região metropolitana de Lincoln (CBSA 30700: Lancaster e Seward) | US$ 68.273 por pessoa; 332.857 hab. A população acumulada passa de 49,935% para 50,033% dentro de Lancaster. A região metropolitana de Lincoln inteira: média ponderada US$ 68.304, 350.626 hab., percentil 50,1. Média dos EUA: US$ 73.204 |
| (b) Renda por pessoa da ACS 5 anos 2020-2024 (tabela B19301), mediana ponderada pela população da B01003, entre os 3.144 condados dos 50 estados e do DC | Census, arquivo-resumo por tabela da ACS 2020-2024: [B19301](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b19301.dat), [B01003](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b01003.dat), [B19313](https://www2.census.gov/programs-surveys/acs/summary_file/2024/table-based-SF/data/5YRData/acsdt5y2024-b19313.dat) (arquivos de 29/01/2026 no servidor). É a edição de 5 anos mais recente: a de 2021-2025 ainda não saiu | 12/11/2026 | Observado oficial (pesquisa domiciliar, com margem de erro); mediana por conta própria | Tarrant County, Texas (FIPS 48439) | Fort Worth. Região metropolitana de Dallas–Fort Worth–Arlington (CBSA 19100), divisão metropolitana de Fort Worth–Arlington–Grapevine (23104) | US$ 42.755 por pessoa (margem de erro de 90%: ± 428), em dólares de 2024; 2.167.390 hab. O acumulado passa de 49,759% para 50,406% dentro de Tarrant. Divisão de Fort Worth inteira: média US$ 42.384, 2.603.160 hab., percentil 47,9. Região de Dallas–Fort Worth inteira: média US$ 45.949, 7.985.590 hab., percentil 63,8. Média dos EUA: US$ 44.673 |
| (b') Mesma ACS no universo da BEA: as cidades independentes da Virgínia somadas às unidades combinadas da BEA e Kalawao somado a Maui, pela renda agregada (B19313) | Mesmos arquivos | 12/11/2026 | Observado oficial; agregação e mediana por conta própria | Tarrant County, Texas | Igual a (b) | Mesmo condado e mesmo valor; acumulado de 49,739% a 50,386%. A diferença de universo não muda o resultado da ACS |
| Só referência: mediana sem peso (a E24 decidiu a ponderada) | Mesmos arquivos | 12/11/2026 | Conta própria | BEA: Marion County, Illinois. ACS: entre Monroe County, Iowa, e Livingston Parish, Louisiana | | BEA US$ 56.066; ACS US$ 35.132 e 35.135 |

Vizinhos do condado mediano, do mais pobre para o mais rico (conta própria).

(a) BEA 2024:

| Posição | Condado | Renda por pessoa (US$) | População | Acumulado | Região |
|---|---|---|---|---|---|
| −3 | Hancock County, Iowa | 68.162 | 10.616 | 49,919% a 49,922% | Fora de região metropolitana ou micropolitana |
| −2 | Madison County, Nebraska | 68.225 | 35.579 | 49,922% a 49,932% | Norfolk, NE (micropolitana) |
| −1 | Nome Census Area, Alasca | 68.245 | 9.836 | 49,932% a 49,935% | Fora de região |
| **0** | **Lancaster County, Nebraska** | **68.273** | **332.857** | **49,935% a 50,033%** | **Lincoln, NE (metropolitana)** |
| +1 | Lac qui Parle County, Minnesota | 68.276 | 6.636 | 50,033% a 50,035% | Fora de região |
| +2 | Jefferson County, Montana | 68.296 | 13.304 | 50,035% a 50,039% | Helena, MT (metropolitana) |
| +3 | Cass County, Nebraska | 68.296 | 27.492 | 50,039% a 50,047% | Omaha, NE-IA (metropolitana) |

(b) ACS 2020-2024:

| Posição | Condado | Renda por pessoa (US$) | Margem de erro (90%) | População | Acumulado | Região |
|---|---|---|---|---|---|---|
| −3 | Eau Claire County, Wisconsin | 42.733 | ± 1.521 | 107.116 | 49,337% a 49,369% | Eau Claire, WI (metropolitana) |
| −2 | Cuyahoga County, Ohio | 42.747 | ± 403 | 1.245.873 | 49,369% a 49,741% | Cleveland, OH (metropolitana) |
| −1 | Pike County, Pensilvânia | 42.753 | ± 1.777 | 60.621 | 49,741% a 49,759% | Hemlock Farms, PA (micropolitana) |
| **0** | **Tarrant County, Texas** | **42.755** | **± 428** | **2.167.390** | **49,759% a 50,406%** | **Dallas–Fort Worth–Arlington, TX (metropolitana)** |
| +1 | Kenosha County, Wisconsin | 42.757 | ± 1.007 | 168.438 | 50,406% a 50,457% | Kenosha, WI (metropolitana) |
| +2 | Santa Rosa County, Flórida | 42.760 | ± 1.212 | 198.472 | 50,457% a 50,516% | Pensacola, FL (metropolitana) |
| +3 | Erie County, Nova York | 42.777 | ± 529 | 950.622 | 50,516% a 50,800% | Buffalo, NY (metropolitana) |

As duas medidas não escolhem o mesmo condado. Na ACS, Lancaster (o mediano da BEA) fica entre 43,9% e 44,0% da população, com US$ 41.036. Na BEA, Tarrant (o mediano da ACS) fica entre 54,7% e 55,4%, com US$ 69.936. A correlação de postos entre as duas rendas, sem peso, é 0,80 nas 3.115 unidades da BEA. A renda da BEA é, na mediana dos condados, 1,61 vez a da ACS (de 0,72 a 5,95).

Regiões: a delimitação de julho de 2023 (OMB), como aparece no arquivo de população por região do Census, safra 2025 ([CSV](https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv)). Nomes dos condados: [co-est2025-alldata.csv](https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/totals/co-est2025-alldata.csv).

#### Onde Nova York fica

Percentil = parte da população dos EUA que mora em condados com renda por pessoa abaixo do valor (conta própria).

| | BEA 2024 | ACS 2020-2024 |
|---|---|---|
| Condado de Nova York (Manhattan) | US$ 217.075; 1.660.664 hab.; 5º mais rico de 3.115 (atrás de Teton, WY; Summit, UT; Pitkin, CO; Loving, TX). Ocupa de 99,49% a 99,98% da população. 3,18 vezes o mediano | US$ 95.980; 1.629.477 hab.; 2º de 3.144 (atrás de Pitkin, CO). Ocupa de 99,51% a 99,99%. 2,24 vezes o mediano |
| Região metropolitana de Nova York (CBSA 35620, 22 condados), média ponderada dos condados | US$ 94.460; 19.940.274 hab.; percentil 87,7. 1,38 vez o mediano | US$ 55.691; 19.798.537 hab.; percentil 85,8. 1,30 vez o mediano |
| Dentro da região | Do Bronx (US$ 46.787) a Manhattan. 24,5% dos moradores da região vivem em condados abaixo do mediano nacional | Do Bronx (US$ 27.421) a Manhattan. 21,5% abaixo do mediano nacional |

#### No fio da navalha?

- **(a) BEA: sim, quanto ao nome do condado; não, quanto ao valor.** O ponto de 50% fica a 0,033 ponto percentual (cerca de 112 mil pessoas) da borda de cima de Lancaster. Com a população de 1/7/2025 do Census (safra 2025), Lancaster continua mediano, mas o ponto fica a 0,010 ponto da borda de baixo. Se as 24 unidades combinadas da BEA forem separadas nos 53 componentes pela proporção da ACS (aproximação, conta própria), o mediano passa para Lac qui Parle County, Minnesota (6.636 hab., US$ 68.276). O valor quase não se mexe: as 45 unidades entre 49% e 51% da população vão de US$ 67.712 a 68.753 (1,5% de diferença).
- **(b) ACS: o nome do condado não é determinado pela amostra.** O ponto de 50% fica 0,24 ponto dentro de Tarrant (cerca de 806 mil pessoas), e trocar o peso pela população de 1/7/2024 não muda o mediano. Mas a renda dos vizinhos difere da de Tarrant por US$ 2 a 22, e as margens de erro vão de ± 403 a ± 1.777. As 32 unidades entre 49% e 51% da população vão de US$ 42.559 (Dallas County) a 42.918 (0,8%), todas dentro da margem de Tarrant. O valor do meio é firme; o nome do condado não.

#### Condados que não casam entre as fontes

- **Nenhum condado ficou de fora de nenhuma das duas medianas.** (a) usa as 3.115 unidades da BEA com dado de 2024; (b) usa os 3.144 condados da ACS.
- **Connecticut casa.** As duas fontes usam as 9 planning regions (FIPS 09110 a 09190). A BEA passou a usá-las em 2024 ("Estimates for 2024 forward reflect Connecticut county-level statistics using the state's nine planning regions", nota do arquivo). Os 8 condados antigos aparecem na BEA só como linhas históricas, sem dado de 2024. É por isso que a seção dos EUA de `docs/regioes.md` registra 61 condados sem par: lá a outra fonte era o EPI, que usa os condados antigos.
- **Unidades combinadas da BEA:** 23 na Virgínia (23 condados com 28 cidades independentes) e Maui + Kalawao no Havaí. São 24 unidades da BEA (3.776.113 hab. na BEA) que equivalem a 53 condados e cidades da ACS (3.734.915 hab. na ACS, 1,12% da população). Na conta (a), elas entram como uma unidade cada. Na conta (b'), a ACS foi somada a elas. Bedford, VA, já vem somada ao condado nas duas fontes.
- **Linhas da BEA sem dado de 2024:** 34 geografias antigas, sem população em 2024 (25 do Alasca, os 8 condados antigos de Connecticut e Shawano com Menominee, WI).
- **Porto Rico:** fora das duas contas. A BEA não o cobre, e os 78 municípios da ACS foram tirados.
- **Tabela `condados.csv`:** 3.168 linhas, cada fonte como publicada. São 3.091 com as duas fontes, 24 só com a BEA (as combinações) e 53 só com a ACS (os componentes). Somar `pop_acs` ou `pop_bea` na tabela não conta ninguém duas vezes.

#### Qual medida está mais perto do conceito do Brasil e da China

| Item | (a) BEA, renda pessoal | (b) ACS, renda por pessoa | Brasil, renda domiciliar per capita (PNAD Contínua) | China, 城镇居民人均可支配收入 |
|---|---|---|---|---|
| De onde vem | Contas regionais, montadas sobretudo com registros administrativos | Pesquisa domiciliar | Pesquisa domiciliar | Pesquisa domiciliar (住户收支与生活状况调查, cerca de 160 mil domicílios) |
| O que soma | Salários e encargos pagos pelo empregador, renda de autônomos, aluguéis, juros, dividendos e transferências | Renda em dinheiro: salários, renda de autônomos, juros, dividendos, aluguéis, previdência, assistência, pensões e outras | Trabalho (habitual) e outras fontes: aposentadoria e pensão; aluguel e arrendamento; pensão alimentícia, doação e mesada de não morador; programas sociais do governo; outros rendimentos | Salários, renda líquida de negócios, renda líquida de propriedade e transferências líquidas; dinheiro e renda em espécie |
| Aluguel imputado da casa própria | Sim ("imputed net rental income of owner occupants") | Não | Não aparece entre os tipos de rendimento | Sim (自有住房折算净租金) |
| Benefícios em espécie (saúde, comida) | Sim: benefícios médicos do governo (glossário da BEA), Medicare e renda em espécie (definições da ACS, p. 100) | Não (exclui vale-alimentação, moradia subsidiada, saúde) | Não aparece entre os tipos | Inclui renda em espécie e reembolso de despesas médicas (报销医疗费) |
| Impostos | Desconta contribuições sociais, não o imposto de renda | Antes de impostos e contribuições | Não confirmado nas páginas abertas | Desconta impostos e contribuições sociais (转移性支出 inclui 缴纳的税款、各项社会保障支出) |
| Divide por | População residente | População total, inclusive moradores de alojamentos coletivos | Moradores de domicílios particulares permanentes, sem pensionistas e empregados domésticos | População residente urbana, inclusive migrantes rurais que moram na cidade |

Leitura (conta própria sobre as definições abertas):

- **Brasil:** a ACS está mais perto. As duas são pesquisas domiciliares de renda em dinheiro, com as mesmas grandes fontes (trabalho, aposentadoria, aluguel, transferências). Nenhuma das duas tem aluguel imputado nem benefícios em espécie entre os tipos de rendimento.
- **China:** nenhuma das duas casa. A ACS está mais perto pela fonte (pesquisa domiciliar) e pelo núcleo em dinheiro. A BEA está mais perto num ponto: as duas incluem o aluguel imputado da casa própria e a renda em espécie. A China desconta o imposto de renda, e nenhuma das duas medidas dos EUA desconta.
- O próprio Census avisa que a renda da BEA costuma ficar acima da renda da ACS. A BEA vem de registros administrativos e inclui "income 'in kind'", renda de instituições sem fins lucrativos, serviços bancários imputados e Medicare (definições da ACS de 2024, p. 100).

Fontes das definições:

- BEA: [definição das linhas da CAINC1](https://apps.bea.gov/regional/zip/CAINC1.zip) (arquivo CAINC1__definition.xml); glossário regional da BEA ([página](https://apps.bea.gov/regional/definitions/); verbetes "Personal income", "Rental income of persons with capital consumption adjustment" e "Imputed rent").
- ACS: [definições de 2024](https://www2.census.gov/programs-surveys/acs/tech_docs/subject_definitions/2024_ACSSubjectDefinitions.pdf): p. 93 (renda e o que não entra), p. 98 (renda por pessoa = renda agregada dividida pela população total, inclusive alojamentos coletivos; correção pela inflação para o ano de 2024) e pp. 100 e 101 (comparação com a BEA).
- Brasil: IBGE, SIDRA, PNAD Contínua anual, [tabela 7429](https://sidra.ibge.gov.br/tabela/7429) (tipos de rendimento que compõem o rendimento domiciliar per capita e notas) e [tabela 7531](https://sidra.ibge.gov.br/tabela/7531) (notas), lidas no Chrome.
- China: NBS, 中国统计年鉴2025, capítulo 6, [主要统计指标解释 (PDF)](https://www.stats.gov.cn/sj/ndsj/2025/html/zb06.pdf); [comunicado de 19/01/2026](https://www.stats.gov.cn/xxgk/sjfb/zxfb2020/202601/t20260119_1962321.html), 附注.

#### Ressalvas

- **Anos diferentes.** BEA: 2024, população de 1/7/2024. ACS: renda média de 2020 a 2024, corrigida para dólares de 2024, e população média do período (B01003), não a de uma data. A população somada é de 340,1 milhões na BEA e 334,9 milhões na ACS.
- **Margem de erro.** A BEA não publica margem de erro. Na ACS, ela é maior que a distância entre os vizinhos do meio (ver acima).
- **Combinações da Virgínia.** A conta (a) não consegue separar as cidades independentes. A separação pela proporção da ACS é uma aproximação, feita só para medir a sensibilidade.
- **Média da região metropolitana.** É a média dos condados ponderada pela população de cada fonte. Não é um dado publicado da região: a BEA publica renda por região metropolitana (MAINC1), mas o arquivo não abriu (ver `docs/regioes.md`).
- **Percentil.** É a parte da população em condados com renda abaixo do valor, não a posição de pessoas. A desigualdade dentro de cada condado não entra.
- **Conceito.** As duas medidas são renda antes do imposto de renda; o conceito chinês é depois dele.

#### O que não abriu

- **API do Census:** passou a exigir chave. A resposta redireciona para uma página que diz "A valid key must be included with each data API request". Não foi pedida chave. Os mesmos dados vieram do arquivo-resumo por tabela em www2.census.gov.
- **ACS 5 anos 2021-2025:** não publicada. Em api.census.gov, `/data/2025/acs/acs5` dá 404, e a pasta `summary_file/2025` só tem dados de 1 ano.
- **IBGE:** recusa o terminal (403 em www.ibge.gov.br e biblioteca.ibge.gov.br). As tabelas do SIDRA e a página "Conceitos e métodos" da PNAD Contínua foram lidas no Chrome. Elas não dizem se o rendimento é bruto ou líquido de impostos.
- **BEA:** a página do glossário em www.bea.gov ("rental-income-persons") deu 404, e o verbete foi lido no glossário de apps.bea.gov. SAINC50.zip e CAINC50.zip (renda disponível) devolveram HTML em vez do arquivo; não foi achada renda disponível por condado.
- **Precisaria de download autorizado no navegador:** a publicação "Rendimento de todas as fontes 2025" do IBGE (PDF na biblioteca do IBGE) ou as notas técnicas da PNAD Contínua, para confirmar se o rendimento domiciliar é bruto ou líquido. Tamanho não verificado.

### China


Critério das emendas E23 e E24: renda por pessoa dos moradores urbanos (城镇居民人均可支配收入), com peso pela população urbana residente, entre as cidades de nível de prefeitura e acima (地级及以上城市: 293 cidades de prefeitura e os 4 municípios diretamente subordinados, 297 no total). Ordenam-se as cidades da renda mais baixa para a mais alta e acumula-se a população urbana. A região mediana é a cidade em que o acumulado passa de 50%.

O PRD propunha Zhengzhou (郑州), capital de Henan, para o recorte CN-MED; a escolha final é do André.

#### Resultado

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| Mediana do 城镇居民人均可支配收入 ponderada pela população urbana, só as cidades com dado | 统计公报 municipais de 2025 (102 cidades) e anuários provinciais da edição 2025, com dado de 2024 (54 cidades). Link de cada linha em `cidades.csv` | 12/11/2026 | Observado oficial; ordem, acumulado e mediana por conta própria | 郑州, com 156 de 297 cidades e 61,5% da população urbana do país | Zhengzhou, Henan | 52.413 元; 1.071,04 万 moradores urbanos ([统计公报](https://tjj.zhengzhou.gov.cn/tjgb/10017864.jhtml)). O acumulado vai de 49,84% a 51,66%: 郑州 passa a cidade mediana por 0,16 ponto percentual |
| Mesma conta, com toda a população urbana que falta posta abaixo das 156 cidades | Idem, mais o total urbano do país: 城镇常住人口 95.380 万 no fim de 2025 ([统计公报 nacional](https://www.stats.gov.cn/sj/zxfbhjd/202602/t20260228_1962662.html)) | 12/11/2026 | Conta própria | 宿州 | Suzhou, Anhui (não confundir com 苏州, Jiangsu) | 44.359 元. Faltam 36.739 万 (38,5% do total urbano) |
| Mesma conta, com toda a população que falta posta acima | Idem | 12/11/2026 | Conta própria | 无锡 | Wuxi, Jiangsu | 80.003 元 (dado de 2024) |
| Só as 102 cidades com renda de 2025 | Boletins municipais | 12/11/2026 | Observado oficial; conta própria | 石家庄 | Shijiazhuang, capital de Hebei | 52.559 元; acumulado 48,07% → 50,10% |
| Renda de 2024 corrigida por 1,043 (alta da renda urbana nacional em 2025) | Boletins, anuários e a [nota do NBS sobre renda de 2025](https://www.stats.gov.cn/xxgk/sjfb/zxfb2020/202601/t20260119_1962321.html) | 12/11/2026 | Conta própria; a correção é uma suposição | 郑州 | Zhengzhou | Acumulado 48,21% → 50,03%: margem de 0,03 ponto |
| Teste: o que falta estimado em blocos, um por província | Anuário Estatístico da China 2025: [tabela 2-7](https://www.stats.gov.cn/sj/ndsj/2025/html/C02-07.jpg) (população urbana de 2024 por província) e [tabela 6-24](https://www.stats.gov.cn/sj/ndsj/2025/html/C06-24.jpg) (renda urbana de 2024 por província) | 12/11/2026 | Estimativa por conta própria | 重庆 | Chongqing, município diretamente subordinado | 51.854 元; 2.327,34 万 urbanos; acumulado 49,45% → 51,92%. 郑州 vem logo depois (51,9% a 53,1%) |
| Referência: mediana sem peso das 156 cidades | Idem | 12/11/2026 | Conta própria | 宝鸡 | Baoji, Shaanxi | 46.553 元. Mostra o efeito do peso: sem ele, a mediana cai uns 6 mil 元 |

Vizinhas da cidade mediana, na conta principal (renda; população urbana; acumulado):

| Posição | Cidade | Renda urbana (元) | Pop. urbana (万) | Acumulado | Ano |
|---|---|---|---|---|---|
| −3 | 银川 Yinchuan, Ningxia | 51.469 | 247,70 | 45,30% → 45,72% | 2025 |
| −2 | 攀枝花 Panzhihua, Sichuan | 51.804 | 88,70 | 45,72% → 45,87% | 2025 |
| −1 | 重庆 Chongqing | 51.854 | 2.327,34 | 45,87% → 49,84% | 2025 |
| **0** | **郑州 Zhengzhou** | **52.413** | **1.071,04** | **49,84% → 51,66%** | 2025 |
| +1 | 石家庄 Shijiazhuang | 52.559 | 827,44 | 51,66% → 53,08% | 2025 |
| +2 | 贵阳 Guiyang, Guizhou | 52.778 | 542,84 | 53,08% → 54,00% | 2025 |
| +3 | 湘潭 Xiangtan, Hunan | 53.297 | 181,26 | 54,00% → 54,31% | 2025 |

Onde ficam as duas cidades do estudo, em percentil da população urbana das 156 cidades:

- 上海 Xangai (Shanghai): 96,2% a 100%. É a cidade de renda urbana mais alta da tabela (96.842 元). Nos limites: 97,7% a 100% (o que falta abaixo) e 59,1% a 61,5% (o que falta acima).
- 郑州 Zhengzhou: 49,8% a 51,7%. Nos limites, 69,2% a 70,3% e 30,6% a 31,8%. Nos testes: 45,4% a 48,1% (só 2025), 48,2% a 50,0% (2024 corrigida) e 51,9% a 53,1% (blocos por província).

**A cobertura decide o resultado.** Com 61,5% da população urbana do país na tabela, a cidade mediana pode ir de 宿州 (44.359 元) a 无锡 (80.003 元), conforme o lado em que fique a população que falta.

O teste por blocos sugere que o ponto não sai da faixa de 51 a 53 mil 元. Ele estima que 20,6% da população está em blocos com renda média abaixo de 48 mil, 4,0% acima de 58 mil e 13,1% entre os dois. O teste tem dois limites. Põe cada bloco inteiro na sua média, e assim apaga a distância entre a capital e o interior de cada província: no resto de Anhui, por exemplo, entram juntos 合肥 (Hefei) e 阜阳 (Fuyang). E inclui áreas que não são cidades de prefeitura, como as prefeituras autônomas (自治州).

**Está no fio da navalha quanto à cidade, não quanto ao nível de renda.** Três cidades se alternam conforme a variante: 郑州 (margem de 0,16 e de 0,03 ponto), 石家庄 (0,10 ponto) e 重庆. As três ficam entre 51.854 e 52.559 元, uma diferença de 1,4%. 重庆 sozinho pesa 4% da população das 156 cidades, e o ponto de 50% cai na borda do seu bloco.

#### Ressalvas

- **Nome do indicador.** 85 cidades usam 城镇居民人均可支配收入 e 16 usam 城镇常住居民人均可支配收入. Nos anuários, o nome muda conforme a província: 分市城镇居民人均可支配收入 (河北), 各市(州)城镇居民家庭人均收支 (四川), 各市城镇和农村居民人均可支配收入 (广西), 分地区城镇常住居民家庭基本情况 (江苏), 各地区城乡居民人均可支配收入和消费支出 (江西), 设区市城镇居民人均可支配收入 (福建) e 各地区城镇居民人均可支配收入 (辽宁). Nenhuma nota metodológica lida confirma a equivalência entre os nomes.
- **深圳 (Shenzhen)** só publica a renda da cidade inteira (居民人均可支配收入, 84.945 元). Entrou com esse valor porque 99,79% dos moradores são urbanos. Fica acima da mediana em qualquer caso.
- **Ano misto.** 102 cidades têm renda de 2025 e 54 de 2024, vindas dos anuários de 河北, 江苏, 江西, 广西 e 四川. Em 21 cidades com os dois anos, a alta de 2024 para 2025 foi de 3,7% a 5,1%; a correção por 1,043 fica dentro dessa faixa. 遂宁, 内江 e 眉山 entraram com 2024 porque o boletim de 2025 traz só a taxa de crescimento.
- **Peso.** Para 102 cidades, a população é de 2025, tirada do boletim: 83 publicam a população urbana (城镇常住人口) e 19 só a população residente e a taxa de urbanização (常住人口 × 城镇化率). Para 54, a população é de 2024, tirada do anuário: 39 com população urbana e 14 com população residente vezes taxa. 上海 entrou com a população urbana de 2024 da tabela 2-7 do anuário nacional (2.228 万), porque o boletim de 2025 não traz a parte urbana.
- **Recorte das cidades.** A população de 石家庄 inclui 辛集 (Xinji); a de 保定 (Baoding, 2024) inclui 定州 (Dingzhou) e 雄安 (Xiong'an). 重庆 é um município diretamente subordinado do tamanho de uma província e entra como uma cidade só.
- **Cidades sem dado: 141 das 297.** Em 114 não se achou dado aberto. Em 27 há renda, mas falta peso: 朔州, os 13 de Liaoning fora 沈阳, 通化, 宁波, 芜湖, 莆田, 泉州, 漳州, 南平, 龙岩, 宁德, 临沂, 毕节, 丽江 e 林芝. A falta não é aleatória: Zhejiang (2 de 11 cidades), Henan (5 de 17), Anhui (5 de 16), Shandong (7 de 16), Hubei (4 de 12), Liaoning (1 de 14), Heilongjiang (1 de 12), Shanxi (2 de 11), Gansu (2 de 12) e Hainan (0 de 4). Estão completos Hebei, Jiangsu, Jiangxi, Guangxi e Sichuan, além dos quatro municípios.
- **Valores de `docs/regioes.md` não reabertos.** 南京, 太原, 海口, 昆明 e 青岛 têm renda de 2025 na seção da China, mas nesta sessão as páginas não devolveram texto ao terminal e o navegador não as carregou. 南京 entrou com o valor de 2024 do anuário de Jiangsu (83.084 元). As outras quatro ficaram fora, também por falta de peso.
- **Teste por blocos.** Quando falta menos de 15% da população urbana da província, a conta por diferença fica instável; nesses casos, o bloco recebe a renda média da província (四川, 湖南). Somadas, as províncias do anuário dão 94.350 万 em 2024; o total nacional de 2025 é 95.380 万.

#### O que não abriu

- **Buscadores.** O Baidu pediu CAPTCHA (百度安全验证) no navegador; anotei e não continuei. O Bing não devolveu resultados. O 360 e o Sogou recusaram o terminal.
- **Navegador (Claude in Chrome).** tjj.henan.gov.cn deu 403. tjj.shandong.gov.cn, tjnj.gdstats.gov.cn:8080 (anuário de Guangdong na web) e tjj.km.gov.cn caíram em página de erro. Na página de anuários de tjj.zj.gov.cn, a lista não carregou. O grupo de abas da sessão foi fechado no meio do trabalho; criei outro.
- **Terminal.** tjj.henan.gov.cn e stats.hainan.gov.cn deram 403. tjj.shandong.gov.cn, tjj.shanxi.gov.cn, tjj.shaanxi.gov.cn e tjj.gxzf.gov.cn (só a página inicial) não conectaram. O anuário de Guangdong na web (porta 8080) estourou o tempo de espera. A lista de anuários de Zhejiang só carrega com JavaScript. O de Heilongjiang (tjjnianjian) não respondeu.
- **Boletins só em imagem, ou PDF sem texto**, que não li: 太原, 阳泉, 乌海, 梧州, 三亚, 遵义, 汉中, 海口 e 威海 (PDF em imagem). Também ficaram sem texto as páginas de 张家口, 张家界, 肇庆, 咸阳, 周口, 伊春, 日喀则, 克拉玛依 e 嘉兴.
- **Boletins sem a parte urbana.** Sem população: 锦州, 葫芦岛, 朝阳, 芜湖, 泉州, 临沂, 林芝 e 丽江 (este traz só a população registrada). 毕节 não traz a taxa de urbanização.
- **Anuário de Liaoning.** Traz a renda urbana por cidade, mas no índice não achei tabela de população urbana por cidade. Não achei boletim provincial da amostra de 1% de 2025 com tabela por cidade.
- **Boletim provincial da amostra de 1% de Guangdong** (PDF): o texto em chinês não sai do arquivo.

#### Arquivos que precisariam de download autorizado (um por um)

| Arquivo | Fonte | Tamanho | O que cobriria |
|---|---|---|---|
| 2025广东统计年鉴光盘内容.zip | [stats.gd.gov.cn](http://stats.gd.gov.cn/attachment/0/625/625617/4810393.zip) | 21,5 MB | Renda e população urbanas de 2024 das 9 cidades de Guangdong que faltam (佛山, 中山, 珠海 etc.) |
| 2025年统计年鉴 (湖北).zip | [tjj.hubei.gov.cn](http://tjj.hubei.gov.cn/tjsj/sjkscx/tjnj/qstjnj/202601/P020260114553839802144.zip) | 6,4 MB | As 8 cidades de Hubei que faltam |
| 2025云南统计年鉴.zip | [stats.yn.gov.cn](http://stats.yn.gov.cn/zwgk/zfxxgk/fdzdgknr/tjsj/tjnj/202605/P020260723540390408353.zip) | 10,7 MB | 昆明 e as outras 4 cidades de Yunnan |
| Boletim 2025 de 广元 (.doc) | [stats.cngy.gov.cn](http://stats.cngy.gov.cn/Files/UploadFile/SiteFile/20160720104022041/2026/04/01/2ec24f32d89144ef826bf1d56eeb7850.doc) | 0,35 MB | Renda de 2025 de 广元 (hoje entra com 2024) |
| Boletim 2025 de 韶关 (.doc) | [www.sg.gov.cn](https://www.sg.gov.cn/attachment/0/305/305869/2838637.doc) | 0,37 MB | 韶关 |
| Mensários estatísticos de Hubei e Guizhou (.xlsx/.xls) | [Hubei](https://tjj.hubei.gov.cn/tjsj/sjkscx/tjyb/2026yb/), [Guizhou](http://stjj.guizhou.gov.cn/tjsj/sjcx/tjyb/) | não medido | Talvez a renda urbana de 2025 por cidade; não confirmado |

#### Arquivos

Ficam na pasta de rascunho da tarefa, fora do repositório, como as do Brasil e dos EUA.

- Tabela: `cidades.csv`, 297 linhas. A população urbana está em 万 (dez mil pessoas). Quando os anos da renda e do peso diferem, a coluna `ano` diz os dois. Quando o peso é conta própria, a coluna `nome_do_indicador` diz "常住人口×城镇化率".
- Scripts:
  - `parse.py`: lê o boletim e extrai renda, população e urbanização.
  - `crawl.py`, `crawl2.py`, `crawl4.py`, `crawl_lib.py` e `guess.py`: procuram o boletim a partir do site do órgão de estatística.
  - `ybleft.py`: lista as tabelas dos anuários.
  - `merge.py`: junta as fontes e grava `cidades.csv`.
  - `mediana.py`: faz a conta, os limites e os testes; a saída está em `mediana_saida.txt`.
  - `overrides.json`: correções conferidas no texto do boletim.
- Dados de entrada: `yb2024.tsv`, com os valores lidos nas imagens dos anuários, e `lista_*.tsv`, com os boletins usados.

## Brasil: primeira rodada, critérios de custo

O contrato (`contract/recortes.csv`) diz que Fortaleza é a "região de custo mediano no estudo Cebrap e Anker Research Institute".

### Por qual critério o estudo chegou a Fortaleza

O estudo não escolheu Fortaleza. Ele estimou o salário digno pela metodologia Anker para todas as macrorregiões estaduais do país. A Região Metropolitana de Fortaleza (macrorregião CE04) é aquela cujo salário digno fica na mediana desses valores. A mediana é do salário digno, não de um índice de preços, e o texto não diz que seja ponderada pela população.

Fonte: Ian Prates, Alexandre de Freitas Barbosa, Luciano Mattar e Carmelita Veneroso, "Salário digno para uma sociedade justa e sustentável: metodologia e desafios para implementação no Brasil", em *Salário Mínimo no Brasil: 90 anos de História, Lutas e Transformações* (DIEESE e MTE, março de 2026), pp. 100 a 111. [Página do livro](https://www.dieese.org.br/livro/2026/Livro90anosSM_DIEESE_2026_web.html), [PDF](https://www.dieese.org.br/livro/2026/Livro90anosSM_DIEESE_2026_web.pdf). Valores de junho de 2025, corrigidos pelo INPC (nota 37 do capítulo).

Trechos:

- p. 101: "apresentar as estimativas de renda diga e salário digno para o Brasil para as 79 macrorregiões estaduais definidas pela metodologia Anker, aplicada no país por meio da parceria entre o ARI e o Cebrap" (a grafia "renda diga" é do original).
- p. 106: "A mediana dos valores apurados é de R$ 2.773, correspondente ao salário digno da Região Metropolitana de Fortaleza (RMF) e próximo ao limite superior do gradiente médio-inferior."
- p. 107, Tabela 3, "Valor mínimo, máximo e mediana de salário digno para o Brasil" (conferida na imagem da página):

| | Macrorregião | Salário digno (R$) | Líquido (R$) | INSS (R$) | IR (R$) | Trabalhadores em tempo integral por família |
|---|---|---|---|---|---|---|
| Mínimo | RR01 (Sul de Roraima) | 1.904 | 1.755 | 149 | 0,00 | 1,64 |
| Mediana | CE04 (Fortaleza) | 2.773 | 2.546 | 227 | 0,00 | 1,69 |
| Máximo | RS04 (Porto Alegre) | 4.793 | 4.090 | 481 | 222 | 1,75 |

Como as macrorregiões foram definidas: o relatório metodológico do Anker Research Institute (Prates e outros, 2024, [Working Paper n. 11](https://www.ankerresearchinstitute.org/working-papers/blog-post-title-one-dhgd2-7tdph), [PDF](https://www.ankerresearchinstitute.org/s/Anker_Sub_National_Methodological-Report.pdf), pp. 33 e 34) parte dos estratos da POF 2017-2018 (capital, anel metropolitano e resto do estado). Funde estratos quando o coeficiente de variação passa de 0,2 ou há menos de 200 observações, o que dá 59 zonas. Depois desagrega o resto do estado em mesorregiões e funde as mesorregiões contíguas do mesmo estado com diferença de renda digna abaixo de 7%. O relatório chega a 85 regiões; o capítulo de 2026 fala em 79. A diferença não é explicada nos textos lidos.

Ressalvas da fonte:

- O salário digno embute o número de trabalhadores por família (1,64 a 1,75 na tabela), então a mediana não mede só preço.
- O Jornal da USP (27/05/2026, [matéria](https://jornal.usp.br/diversidade/quanto-custa-uma-vida-digna-projeto-estima-os-salarios-necessarios-para-cobrir-despesas/)) descreve Fortaleza como o lugar "onde o custo de vida está na mediana das regiões brasileiras". O capítulo não usa essa frase.
- A página de relatórios por estado do ARI ([sub-national-brazil](https://www.ankerresearchinstitute.org/sub-national-brazil)) não tem relatório próprio da RM de Fortaleza. O relatório do Ceará de 2024 cobre Norte, Noroeste e Sertões.

### Critérios candidatos

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| Mediana do salário digno Anker entre as 79 macrorregiões estaduais, sem peso | Capítulo ARI-Cebrap no livro do DIEESE ([PDF](https://www.dieese.org.br/livro/2026/Livro90anosSM_DIEESE_2026_web.pdf), pp. 106 e 107) | 12/11/2026 | Estimativa de terceiros (ARI e Cebrap); a mediana é do próprio estudo | Fortaleza (CE04) | Região Metropolitana de Fortaleza, Ceará | Mediana R$ 2.773 por mês (jun/2025). Mínimo R$ 1.904 (Sul de Roraima), máximo R$ 4.793 (Porto Alegre) |
| Mediana do custo da cesta básica de alimentos entre as 27 capitais, sem peso | DIEESE e Conab, Pesquisa Nacional da Cesta Básica, resultados de outubro de 2026 ([PDF](https://www.dieese.org.br/analisecestabasica/2026/202610cestabasica.pdf), Tabela 1) | 12/11/2026 | Observado (pesquisa de preços do DIEESE com a Conab); mediana por conta própria | Belém, 14ª de 27 | Capital do Pará | Mediana R$ 756,42. Fortaleza R$ 822,70, 10ª mais cara (18ª do menor para o maior). São Paulo R$ 951,37, a mais cara. Aracaju R$ 618,61, a mais barata |

Ressalvas do segundo critério:

- A cesta só cobre alimentos.
- As quantidades da cesta mudam por região. No Norte e no Nordeste, a quantidade de carne é menor, a farinha é de mandioca e não entra batata (nota 1 do PDF). O valor não é, portanto, um nível de preço puro.
- É um único mês, e um mês volátil: Fortaleza teve a maior alta em 12 meses (19,79%).

**O que não abriu:** os sites do IBGE recusam acesso automatizado, e por isso não foram tentados de novo. Ficou de fora o gasto de consumo por pessoa da POF por região metropolitana, que seria o análogo do critério chinês.

## Estados Unidos: primeira rodada, critérios de custo

O PRD diz "a definir pelos condados".

### Critérios candidatos

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| Paridade regional de preços (RPP) 2024, todos os itens, mediana sem peso entre as 387 regiões metropolitanas (MSA) | BEA, RPP por MSA ([arquivo MARPP.zip](https://apps.bea.gov/regional/zip/MARPP.zip); [página da BEA](https://www.bea.gov/data/prices-inflation/regional-price-parities-state-and-metro-area): divulgação de 19/02/2026, próxima em 10/12/2026) | 12/11/2026 | Estimativa oficial (BEA); mediana por conta própria | Bloomington, IL (CBSA 14010; 171.512 hab.) | Condado de McLean, Illinois | Mediana 93,537 (EUA = 100). Vizinhas: Billings, MT 93,526; Scranton–Wilkes-Barre, PA 93,556 (573.173 hab.); Monroe, MI 93,492; Roanoke, VA 93,618. Com mais de 1 milhão de habitantes entre 92,5 e 94,5: Kansas City 92,543; Louisville 93,074; Cleveland 93,923 |
| RPP 2024, mediana ponderada pela população de 2024 | BEA (acima) e Census, estimativas de população por CBSA, safra 2025 ([CSV](https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/metro/totals/cbsa-est2025-alldata.csv)) | 12/11/2026 | Estimativa oficial (BEA e Census); ponderação por conta própria | Redding, CA (CBSA 39820; 181.392 hab.) | Condado de Shasta, norte da Califórnia | 100,684. A população acumulada passa de 49,98% para 50,05% dentro de Redding: o ponto está no fio da navalha. Com a população de 2025, a mediana cai em Norwich–New London, CT, 100,445. Mais perto de 100,684: Colorado Springs, CO 100,707 (777.099 hab.); Kingston, NY 100,709. Com mais de 1 milhão de habitantes entre 99,5 e 101,7: Atlanta 100,058; Las Vegas 100,215; Detroit 100,298; Salt Lake City 100,868; Tampa 100,890; Orlando 101,418 |
| Orçamento familiar do EPI, família de 2 adultos e 2 crianças, custo total anual, mediana sem peso entre as áreas metropolitanas | EPI Family Budget Calculator, edição de 2026, em dólares de 2025 ([planilha completa](https://files.epi.org/uploads/fbc_data_2026.xlsx), aba Metro) | 12/11/2026 | Estimativa de terceiros (EPI); mediana por conta própria | Morgan County, GA (área de aluguel justo do HUD) | Geórgia | Mediana US$ 103.877 por ano, em 673 linhas (628 áreas; as que cruzam divisas aparecem uma vez por estado). Vizinhas: Peoria, IL 103.878; Green County, WI 103.904; Savannah, GA 103.783. Entre as 100 maiores, as mais próximas: Tucson 103.680; Tulsa 103.642; Birmingham 104.454; Houston 102.944 |
| Mesmo orçamento do EPI, 1 adulto sem filhos | Mesma planilha | 12/11/2026 | Estimativa de terceiros; mediana por conta própria | Columbus, GA-AL (parte da Geórgia) | Geórgia, divisa com Alabama | Mediana US$ 47.402 por ano. Vizinhas: Augusta, GA-SC 47.405; Auburn-Opelika, AL 47.396 |
| Orçamento do EPI por condado, 2 adultos e 2 crianças, mediana sem peso | Mesma planilha, aba County | 12/11/2026 | Estimativa de terceiros; mediana por conta própria | Richardson County, NE e McIntosh County, ND (empatados) | Nebraska e Dakota do Norte | Mediana US$ 97.428 entre 3.143 condados |
| Orçamento do EPI por condado, 2 adultos e 2 crianças, mediana ponderada pela população de 2024 | Mesma planilha; população por condado da BEA, CAINC1 linha 2 ([arquivo](https://apps.bea.gov/regional/zip/CAINC1.zip)) | 12/11/2026 | Estimativa de terceiros (EPI) e estimativa oficial (BEA); ponderação por conta própria | Baltimore (cidade independente), MD | Maryland | US$ 113.700. Ficam de fora 61 condados sem população casada na BEA: os 8 antigos condados de Connecticut, Maui e Kalawao no Havaí, e condados da Virgínia que a BEA soma a cidades independentes numa só unidade. Cobertura: 332,7 milhões de habitantes |
| Orçamento do EPI por condado, 1 adulto, sem peso e ponderado | Mesma planilha | 12/11/2026 | Estimativa de terceiros; conta própria | Sem peso: Las Animas County, CO. Ponderado: Stanislaus County, CA | Colorado; Califórnia | Sem peso US$ 45.204; ponderado US$ 52.770 |
| Salário digno do MIT por condado ou metrópole | MIT Living Wage Calculator ([FAQ](https://livingwage.mit.edu/pages/faqs); exemplo: [Nova York](https://livingwage.mit.edu/metros/35620)) | 12/11/2026 | Estimativa de terceiros | Nenhuma: o site não publica ranking nem mediana | | Nova York–Newark–Jersey City, 1 adulto sem filhos: US$ 31,50 por hora |

Onde a maior metrópole fica em cada critério (conta própria):

- Nova York tem RPP de 112,563 (20.080.087 hab.), o 4º maior de 387, atrás de San Francisco (115,613, o máximo), Miami (114,155) e Los Angeles (113,566). A mínima é Monroe, LA, com 83,597.
- No orçamento do EPI para 2 adultos e 2 crianças, a área de Nova York custa US$ 167.483, na posição 662 de 673 (percentil 98,4). O condado de Nova York (Manhattan) custa US$ 182.886, na posição 3.131 de 3.143.

Os critérios não apontam para as mesmas regiões. No orçamento do EPI para 2 adultos e 2 crianças:

- Bloomington, IL, a mediana sem peso do RPP, fica no percentil 80,5 (US$ 120.950).
- Redding, CA, a mediana ponderada do RPP, fica no percentil 91,4 (US$ 137.017).
- Scranton–Wilkes-Barre, PA, vizinha da mediana do RPP, fica no percentil 44,6.

Notas sobre as fontes:

- O RPP é um índice de nível de preços, sem composição familiar.
- O EPI soma custos de moradia, comida, transporte, saúde, creche, outras necessidades e impostos. Para 2 adultos e 2 crianças, ele supõe crianças de 4 e 8 anos ([documentação técnica de 2024](https://files.epi.org/uploads/142508.pdf), p. 3 do PDF). A família de referência do DWWF tem crianças de 2 e 8 anos.
- As "áreas metropolitanas" do EPI são áreas de aluguel justo do HUD, não as MSAs da BEA. A planilha não traz população por área, então não há mediana ponderada por área metropolitana. A ponderada só foi possível por condado.
- O MIT diz na FAQ: "If you want to use data for more than 10 locations at once, please do not scrape, extract, or export the data available on the site . Instead, please submit a request to license the data". Achar o condado ou a metrópole mediana exigiria a tabela completa, que é licenciada. O site abre para acesso automatizado (o robots.txt só bloqueia /v1/ e /up), mas só três localidades foram abertas.

**O que não abriu:**

- www.epi.org (calculadora e página do mapa) respondeu 403 do Cloudflare ("Sorry, you have been blocked") e não foi contornado. A planilha veio de files.epi.org, o servidor de arquivos que também serve a documentação técnica. O nome do arquivo foi testado diretamente porque a página que o lista estava bloqueada. Resposta: 200, última modificação em 10/02/2026.
- Os termos de uso da planilha apareceram só num resumo de busca ("livre para uso não comercial"), não numa página aberta.
- Na BEA, MAINC1.zip, MARPI.zip e MAINC.zip devolvem HTML em vez do arquivo.

## China: primeira rodada, critérios de custo

O PRD propõe Zhengzhou (郑州), "a confirmar", sem critério registrado. Zhengzhou é a capital da província de Henan, no centro do país.

### (a) Índice oficial de nível de preços por cidade

Não foi achado. O que as fontes oficiais abertas mostram:

- **Resposta do NBS a um internauta** ([página](https://www.stats.gov.cn/hd/lyzx/zxgk/202410/t20241016_1957028.html), respondida em 30/09/2024 pelo 国家统计局城市社会经济调查司). A pergunta diz que os índices regionais de preços ao consumidor partem de bases próprias e não permitem comparar o nível de preços entre regiões. A resposta: "不同地区的物价水平比较是一个复杂的过程……通过比较不同地区居民消费价格指数（CPI）的同比和环比变化，可以大致了解该地区物价水平的相对高低和变化趋势……可以比较一些具有代表性的商品和服务价格". O NBS não cita nenhum índice de nível entre regiões, e o índice que ele sugere comparar mede variação no tempo.
- **Perguntas frequentes do NBS sobre preços** ([página](https://www.stats.gov.cn/hd/cjwtjd/202302/t20230207_1902269.html)): os índices são publicados como variação sobre o mês ou o ano anterior, e "70 个大中城市住宅销售价格指数没有年度数据".
- **中国统计年鉴2025** ([índice](https://www.stats.gov.cn/sj/ndsj/2025/left.htm)): no capítulo 5 só há índices de variação por província (5-4 分地区居民消费价格指数); no capítulo 6, consumo por província, não por cidade.
- Uma busca por preços médios de itens por cidade publicados pelo centro de monitoramento de preços da NDRC não achou página oficial aberta.

### (b) Indicadores oficiais que aproximam

| Critério | Fonte (link aberto) | Consulta | Tipo de dado | Região que escolhe | Onde fica | Números |
|---|---|---|---|---|---|---|
| Mediana do 城镇居民人均消费支出 2025 entre as 36 grandes e médias cidades, sem peso | 统计公报 municipais e comunicados dos 统计局 (tabela por cidade abaixo) | 12/11/2026 | Observado oficial (pesquisa domiciliar); mediana e posição por conta própria | Entre 武汉 e 福州, com 22 de 36 cidades | Wuhan, capital de Hubei; Fuzhou, capital de Fujian | Mediana 43.255,5 元 (武汉 43.233; 福州 43.278). 郑州 35.131 fica em 6º de 22, do menor para o maior. Com as 14 que faltam, 郑州 ficaria entre 6º e 20º de 36; a posição mediana é 18,5. Os dados abertos não decidem se 郑州 é mediana |
| Mesma medida, só as 31 capitais e municípios diretamente subordinados | Idem | 12/11/2026 | Observado oficial; conta própria | 武汉, com 19 de 31 cidades | Wuhan | Mediana 43.233 元. 郑州 em 6º de 19. Com as 12 que faltam, entre 6º e 18º de 31; a posição mediana é 16 |
| Mediana do 城镇居民人均可支配收入 2025 entre as 36 cidades | Idem | 12/11/2026 | Observado oficial; conta própria | 天津, com 27 de 36 cidades | Tianjin | Mediana 60.099 元. 郑州 52.413 em 7º de 27. Com as 9 que faltam, entre 7º e 16º de 36, sempre abaixo da posição mediana (18,5). Mede renda, não custo |
| Mesma renda, 31 capitais e municípios | Idem | 12/11/2026 | Observado oficial; conta própria | Entre 沈阳 e 昆明, com 24 de 31 | Shenyang, Liaoning; Kunming, Yunnan | Mediana 58.617,5 元. 郑州 em 7º de 24; com as 7 que faltam, entre 7º e 14º de 31, sempre abaixo da posição mediana (16) |
| Média nacional urbana (referência, não escolhe cidade) | NBS, renda e consumo dos residentes em 2025 ([página](https://www.stats.gov.cn/xxgk/sjfb/zxfb2020/202601/t20260119_1962321.html), 19/01/2026) | 12/11/2026 | Observado oficial | Nenhuma | | Consumo urbano por pessoa 35.869 元; renda urbana 56.502 元. 郑州 = 97,9% e 92,8% da média nacional (conta própria). A média nacional inclui as cidades pequenas; não é uma mediana entre cidades |
| Preços de moradia das 70 cidades | NBS, setembro de 2026 ([comunicado](https://www.stats.gov.cn/sj/zxfb/202610/t20261019_1965609.html), 19/10/2026) | 12/11/2026 | Observado oficial | Nenhuma: só traz índices | | Só índices: sobre o mês anterior, o mesmo mês de 2025 e a média de janeiro a setembro. Nenhum nível em 元 por m². 郑州, imóvel novo: 99,5 sobre o mês anterior e 95,2 sobre setembro de 2025; usado: 99,6 e 95,3. Não dá para ordenar cidades por nível |

Ressalvas dos critérios de consumo e renda:

- O nome do indicador varia entre os boletins: 消费支出, 生活消费支出, 消费性支出 (银川) e 居民家庭人均消费支出 (广州). A equivalência não foi confirmada numa nota metodológica.
- O valor de 宁波 vem do texto de conjuntura do 统计局, não do boletim.
- 深圳 só publica o total da cidade (consumo 53.548 元; renda 84.945 元), sem separar o urbano, e ficou fora das contas.
- As cidades que faltam não são um sorteio: são capitais do Norte, do Nordeste e do Oeste, além de 合肥, 成都 e 大连. Por isso a mediana com 22 cidades pode estar deslocada.

Dados por cidade (2025, 元 por pessoa por ano, observado oficial). Grupo: M = município diretamente subordinado; C = capital de província; P = cidade com plano separado (计划单列市).

| Cidade | Grupo | Consumo urbano | Renda urbana | Fonte aberta | Observação |
|---|---|---|---|---|---|
| 北京 | M | 54.122 | 96.292 | [统计公报](https://tjj.beijing.gov.cn/tjsj_31433/tjgb_31445/ndgb_31446/202603/t20260326_4566469.html) | |
| 天津 | M | 39.693 | 60.099 | Consumo: [国家统计局天津调查总队, 解读：2025年天津居民收支数据](http://tjzd.stats.gov.cn/system/2026/02/25/030255419.shtml), publicado em 25/02/2026. Renda: [统计公报](https://www.tj.gov.cn/sq/tjgb/202603/t20260327_7271193.html) | O boletim não traz consumo. stats.tj.gov.cn deu 403 |
| 上海 | M | 57.076 | 96.842 | [统计公报](https://tjj.sh.gov.cn/tjgb/20260330/e0772941e8e041eaaad2df850b44ef98.html) | "城镇常住居民" |
| 重庆 | M | 32.764 | 51.854 | [统计公报](https://tjj.cq.gov.cn/zwgk_233/fdzdgknr/tjxx/sjzl_55471/tjgb_55472/202603/t20260326_15568538.html) | |
| 石家庄 | C | sem dado | 52.559 | [统计公报](https://tjj.sjz.gov.cn/columns/940d701f-5e56-4f5d-9ece-7968f6354993/202605/26/f062dca8-ce95-46f8-b1c9-33f507db5a29.html) | O boletim não traz consumo |
| 太原 | C | 30.603 | 49.772 | [统计公报](https://stats.taiyuan.gov.cn/tjgb/20260508/30297226.html) | Publicado como imagens; lido na imagem 12 de 16 |
| 呼和浩特 | C | sem dado | sem dado | | Bloqueio (ver abaixo) |
| 沈阳 | C | 44.505 | 58.297 | [PDF oficial](https://tjj.shenyang.gov.cn/sjfb/tjgb/202605/P020260519396879810015.pdf); trecho na [republicação do 沈阳日报](https://www.cnfin.com/cmjj-lb/detail/20260519/4414328_1.html) | "人均生活消费支出". O PDF não tem texto chinês extraível; os números batem |
| 长春 | C | sem dado | 44.250 | [统计公报](http://tjj.changchun.gov.cn/tjgb/202605/t20260509_3486019.html) | O boletim não traz consumo |
| 哈尔滨 | C | 33.480 | 46.915 | [统计公报, PDF](https://www.harbin.gov.cn/haerbin/c104569/202606/1129059/files/2025%E5%B9%B4%E5%93%88%E5%B0%94%E6%BB%A8%E5%B8%82%E5%9B%BD%E6%B0%91%E7%BB%8F%E6%B5%8E%E5%92%8C%E7%A4%BE%E4%BC%9A%E5%8F%91%E5%B1%95%E7%BB%9F%E8%AE%A1%E5%85%AC%E6%8A%A5-20260603093614665.pdf) | Lido na imagem da p. 13 do PDF |
| 南京 | C | 49.506 | 86.320 | [Página](https://tjj.nanjing.gov.cn/bmfw/njsj/202604/t20260403_5818444.html) e [anexo](https://tjj.nanjing.gov.cn/bmfw/njsj/202604/P020260403596571125416.docx) | |
| 杭州 | C | 59.484 | 86.640 | [统计公报 no portal municipal](https://www.hangzhou.gov.cn/col/col1229063404/art/2026/art_678cb9baf0c649dd8ac2c58f124c4df3.html) | |
| 合肥 | C | sem dado | sem dado | | Bloqueio |
| 福州 | C | 43.278 | 63.435 | [统计公报](https://tjj.fuzhou.gov.cn/zwgk/tjzl/ndbg/202604/t20260414_5308173.htm) | "生活消费支出" |
| 南昌 | C | sem dado | sem dado | | Domínio não resolve |
| 济南 | C | sem dado | 68.128 | [统计公报](https://jntj.jinan.gov.cn/col/col18254/art/2026/art_7dc3135bb2209f961b3c65baa8ab3d2d.html) | O boletim não traz consumo |
| 郑州 | C | 35.131 | 52.413 | [统计公报](https://tjj.zhengzhou.gov.cn/tjgb/10017864.jhtml) | "城镇居民人均生活消费支出 35131 元，增长 4.4 %" |
| 武汉 | C | 43.233 | 67.248 | [统计公报](https://tjj.wuhan.gov.cn/tjfw/tjgb/202604/t20260408_2750693.shtml) | |
| 长沙 | C | 48.547 | 72.117 | [Republicado pelo 湖南省统计局](https://tjj.hunan.gov.cn/hntj/tjfx/tjgb/szgb/zss_1/202605/t20260512_33975356.html) | O site municipal não resolve |
| 广州 | C | 51.860 | 86.069 | [统计公报 no portal municipal](https://www.gz.gov.cn/zwgk/sjfb/tjgb/content/post_10804075.html) | "居民家庭人均消费支出" |
| 南宁 | C | sem dado | sem dado | | Domínio não resolve; o 广西统计局 só republica o boletim de 2024, que não traz o dado urbano |
| 海口 | C | 35.884 | 49.741 | [统计公报](https://tjj.haikou.gov.cn/hkstjj/ndgb/202604/141fbc6d4a2844199e971caa28173fe3.shtml) | Imagem 8; "生活消费支出" |
| 成都 | C | sem dado | sem dado | | Bloqueio |
| 贵阳 | C | 38.942 | 52.778 | [统计公报](http://tjj.guiyang.gov.cn/2020_zwgk/2020_zdlygk/2020_sjfb/tjgb/202605/t20260509_90153688.html) | |
| 昆明 | C | 45.819 | 58.938 | [Página](https://tjj.km.gov.cn/c/2026-05-21/5083313.shtml) e [PDF](https://tjj.km.gov.cn/upload/resources/file/2026/05/21/4248107.pdf), pp. 17 e 18 | "城镇常住居民" |
| 拉萨 | C | sem dado | 61.802 | [统计公报](https://tjj.lasa.gov.cn/tjj/tjgb/202605/f7890507561b4eecb1d299c01cc74cab.shtml) | Os boletins de 2025 e 2024 não trazem consumo |
| 西安 | C | 33.665,3 | 56.324 | [Página](https://tjj.xa.gov.cn/tjsj/tjgb/tjgb/2055106184529166338.html) e [PDF](https://tjj.xa.gov.cn/web_files/tjj/file/2026/05/15/202605151000219859531.pdf), pp. 9 e 10 | "生活消费支出" |
| 兰州 | C | sem dado | sem dado | | Bloqueio |
| 西宁 | C | sem dado | sem dado | | Bloqueio |
| 银川 | C | 33.073 | 51.469 | [统计公报](https://www.yinchuan.gov.cn/xxgk/bmxxgkml/stjj/xxgkml_2517/tjxx_7670/tjgb_7671/202604/t20260427_5226142.html) | "消费性支出" |
| 乌鲁木齐 | C | sem dado | 54.575 | [统计公报](https://www.wlmq.gov.cn/wlmqs/c119359/202604/6070ed21632343cca95db20395862469.shtml) | Os boletins de 2025 e 2024 não trazem consumo |
| 大连 | P | sem dado | sem dado | | Domínio não resolve |
| 青岛 | P | 42.391 | 71.703 | [Página](http://qdtj.qingdao.gov.cn/tongjisj/tjsj_tjgb/202604/t20260408_10556209.shtml) e [anexo](http://qdtj.qingdao.gov.cn/tongjisj/tjsj_tjgb/202604/P020260408528863897751.docx) | |
| 宁波 | P | 55.546 | 86.088 | ["2025年宁波经济运行情况"](http://tjj.ningbo.gov.cn/col/col1229042910/art/2026/art_f8238f3331bf4365a13a002404587619.html) | Não é o boletim, que não foi localizado |
| 厦门 | P | 52.326 | 79.719 | [统计公报](https://tjj.xm.gov.cn/tjzl/ndgb/202603/t20260325_2991064.htm) | "生活消费支出" |
| 深圳 | P | só total da cidade: 53.548 | só total da cidade: 84.945 | [统计公报 no portal municipal](https://www.sz.gov.cn/cn/xxgk/zfxxgj/tjsj/tjgb/content/mpost_12805133.html) | Fora das contas |

Ordem do consumo urbano (22 cidades): 太原 30.603 < 重庆 32.764 < 银川 33.073 < 哈尔滨 33.480 < 西安 33.665 < **郑州 35.131** < 海口 35.884 < 贵阳 38.942 < 天津 39.693 < 青岛 42.391 < 武汉 43.233 < 福州 43.278 < 沈阳 44.505 < 昆明 45.819 < 长沙 48.547 < 南京 49.506 < 广州 51.860 < 厦门 52.326 < 北京 54.122 < 宁波 55.546 < 上海 57.076 < 杭州 59.484.

### (c) Anker Research Institute e Global Living Wage Coalition na China

Referência internacional, rotulada como tal. As duas instituições listam os mesmos 8 estudos de cidade ([GLWC, página da China](https://globallivingwage.org/countries/china/); [ARI, página da China](https://www.ankerresearchinstitute.org/china)). As cidades não formam amostra nacional. A GLWC as marca como "Industry: Manufacturing", e nenhum texto lido diz que tenham sido escolhidas por custo.

| Cidade | Salário digno (元/mês) | Ano da estimativa | Família e trabalhadores | Custo de vida básico e decente da família (元/mês) | Página aberta |
|---|---|---|---|---|---|
| 成都 Chengdu | 3.684 | 2025 | 3,5 pessoas; 1,78 trabalhador | 5.320 | [GLWC](https://www.globallivingwage.org/living-wage-benchmarks/urban-chengdu-china/) |
| 东莞 Dongguan | 3.785 | 2025 | 3,5; 1,74 | 5.877 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/benchmark-report-2024-living-wage-report-for-dongguan-china/) |
| 郑州 Zhengzhou | 4.015 | 2025 | 3,5; 1,78 | 6.071 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/living-wage-for-zhengzhou-china/) |
| 宁波 Ningbo | 4.198 | 2024 | 3,5; 1,74 | 6.426 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/benchmark-report-2024-living-wage-report-for-ningbo-china/) |
| 深圳 Shenzhen | 4.401 | 2024 | 3,5; 1,74 | 6.968 | [GLWC](https://www.globallivingwage.org/living-wage-benchmarks/urban-shenzhen-china/) |
| 苏州 Suzhou | 4.669 | 2025 | 3,5; 1,78 | 6.966 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/urban-suzhou-china/) |
| 杭州 Hangzhou | 4.824 | 2024 | 3,5; 1,74 | 7.515 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/urban-hangzhou-china/) |
| 上海 Shanghai | 5.731 | 2025 | 3,5; 1,78 | 8.142 | [GLWC](https://globallivingwage.org/living-wage-benchmarks/urban-shanghai-china/) |

Tipo de dado: estimativa de terceiros. O estudo original de 郑州 é de agosto de 2015 (Xu, Li, Xiong e Zhan). A atualização de 2025 saiu em 14/12/2025 e, segundo a página do ARI, revê o padrão normativo de vida básica e decente, levando em conta "a near doubling of average household consumption per capita". Entre as 8, 郑州 é a 3ª mais barata (conta própria, misturando estimativas de 2024 e 2025).

**O que não abriu:**

- data.stats.gov.cn já recusava acesso automatizado e não foi tentado.
- 呼和浩特: HTTP 420 com página de lista negra; tj.nmg.gov.cn deu 403.
- 合肥: 403 do bloqueio 知道创宇; tjj.ah.gov.cn também deu 403.
- 成都 e 兰州: HTTP 412 com desafio anti-robô em JavaScript; tjj.gansu.gov.cn também deu 412.
- 西宁: 403; tjj.qinghai.gov.cn falhou na conexão.
- 大连, 南昌 e 南宁: o domínio não resolve, testado de novo em 12/11/2026.
- xjzd.stats.gov.cn não respondeu.
- A busca na web não alcançou republicações desses boletins.

## Comparabilidade dos critérios entre os três países

| Família de critério | O que mede | Brasil | China | EUA |
|---|---|---|---|---|
| Mediana do salário digno pela metodologia Anker | Salário que paga a vida básica e decente de uma família típica, dado o número de trabalhadores por família. Inclui preço, composição da família e impostos | Existe para as 79 macrorregiões; mediana sem peso = Fortaleza (ARI-Cebrap, jun/2025) | Só 8 cidades, sem amostra nacional; não dá mediana do país | Não pesquisado no ARI. O análogo mais próximo, o MIT, é licenciado e não publica mediana |
| Mediana do custo de uma cesta de vida digna (orçamento familiar) | Custo anual de uma família-tipo, sem dividir pelos trabalhadores | Não extraído (o capítulo traz o salário, não o custo da família por macrorregião) | Custo da família nos 8 estudos Anker (tabela acima) | EPI 2026, por condado e por área metropolitana, para cada tipo de família; mediana sem peso e ponderada por condado |
| Mediana de um índice de nível de preços entre regiões | Preço de uma mesma cesta, com quantidades fixas | Índice oficial não achado (IBGE não abriu). A cesta do DIEESE só cobre alimentos e muda as quantidades por região | Não há índice oficial, segundo a resposta do NBS | BEA RPP 2024 por MSA, sem peso (Bloomington, IL) e ponderado (Redding, CA) |
| Mediana do gasto de consumo por pessoa (pesquisa domiciliar) | Quanto se gasta, o que mistura preço e renda | POF por região metropolitana não abriu (IBGE) | 城镇居民人均消费支出, 22 de 36 cidades; 郑州 em 6º de 22 | Não pesquisado |
| Mediana da renda por pessoa (critério das emendas E23 e E24) | Renda dos moradores, não custo | Censo 2022, ponderada: Capivari, SP, pela renda média do município (R$ 1.570,15); Ponte Nova, MG, pela mediana (R$ 1.075,00). Fortaleza no percentil 57 a 58 pela média | 城镇居民人均可支配收入 de 2025 (2024 onde faltou), ponderada: 郑州 Zhengzhou (52.413 元), com 156 de 297 cidades e 61,5% da população urbana; no fio da navalha com 重庆 Chongqing e 石家庄 Shijiazhuang (51,9 a 52,6 mil 元). Xangai no percentil 96 a 100 | BEA 2024, ponderada: Lancaster County, NE (US$ 68.273). ACS 2020-2024, ponderada: Tarrant County, TX (US$ 42.755). Nova York (Manhattan) no percentil 99,5 nas duas |

Diferenças que valem para qualquer escolha:

- **Unidade geográfica.** Brasil: macrorregiões estaduais (capital, anel metropolitano, mesorregiões fundidas). China: a cidade inteira, com a parte urbana separada pela pesquisa domiciliar. EUA: MSA, área de aluguel justo do HUD ou condado.
- **Peso.** A mediana brasileira do ARI é sem peso. Nos EUA, sem peso e ponderada pela população dão resultados distantes: 93,5 contra 100,7 no RPP, e US$ 97 mil contra US$ 114 mil no EPI por condado. Na China só foi feita a mediana sem peso.
- **Família.** ARI no Brasil: família de 4 pessoas, com 1,64 a 1,75 trabalhador. Anker na China: 3,5 pessoas, com 1,74 a 1,78. EPI: 2 adultos e 2 crianças de 4 e 8 anos. DWWF: 2 adultos e 2 crianças de 2 e 8 anos.
- **Ano.** BR: junho de 2025. CN: 2025, nominal. EUA: RPP de 2024, EPI em dólares de 2025, população de 2024.
- **Onde a maior metrópole fica.** São Paulo tem a cesta mais cara das 27 capitais. Xangai tem o segundo maior consumo urbano das 22 cidades com dado (57.076 元) e o maior salário digno Anker das 8 cidades. Nova York tem o 4º maior RPP das 387 metrópoles (112,563, atrás de San Francisco, Miami e Los Angeles) e fica no percentil 98,4 do EPI.
