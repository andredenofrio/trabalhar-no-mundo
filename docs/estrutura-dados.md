# Estrutura de dados

Tarefa 1.1.5 (emendas E22, E25 e E27). Aprovada pelo André em 12/11/2026, parte a parte e depois inteira, com as mudanças que ele pediu (ver Revisão do André, no fim). A base está na seção "Organização dos dados: referências e aprendizados" de `docs/metodologia.md`: o modelo de metadados dos indicadores dos ODS para a ficha de cada indicador, e o SDMX e o tidy data para os valores.

## Visão geral

Duas camadas:

- **O que o dado é:** `indicadores`, a ficha de cada indicador, e `indicador_pais`, como cada país mede aquele indicador.
- **O dado em si:** `observacoes`, os valores em formato longo, com `lugares` e `fontes` como tabelas de apoio e `buscas` como registro de cada tentativa de achar um dado.

| Tabela | Uma linha é | Onde fica | Substitui |
|---|---|---|---|
| `indicadores` | um indicador (20 hoje) | `contract/indicadores.csv` | `contract/required.csv` |
| `indicador_pais` | um indicador num país (60 hoje) | `data/indicador_pais.csv` | nova |
| `lugares` | um lugar analisado (6 hoje; 12 se forem 4 por país) | `contract/lugares.csv` | `contract/recortes.csv` (E32) |
| `fontes` | uma fonte aberta | `data/fontes.csv` | as colunas de fonte do inventário |
| `observacoes` | um valor | `data/observacoes.csv` | `data/inventory.csv` |
| `buscas` | uma tentativa de achar um dado | `data/buscas.csv` | a coluna `buscas` do inventário |

A história do dado, na ordem do trabalho:

- **Planejar.** O que vamos medir (`indicadores`), como cada país mede (`indicador_pais`) e onde vamos medir (`lugares`).
- **Coletar.** Onde procuramos (`buscas`), de onde veio (`fontes`) e qual é o número (`observacoes`).
- **Mostrar.** A grade país × lugar de cada indicador, tirada de `observacoes`.

Toda tabela tem uma coluna `por_que`, a justificativa de cada linha: por que este indicador, por que esta forma de medir, por que este lugar, por que procurar aqui, por que esta fonte, por que este valor. Pedido do André na revisão da parte 1 (emenda E25).

Filtrar `observacoes` por um indicador e cruzar país com lugar dá a grade da página: países nas linhas, tipos de lugar nas colunas. Um indicador nacional, como férias por lei, tem `lugar = nacional` e ocupa uma coluna só.

## `indicadores`: a ficha de cada indicador

Uma linha por indicador. Os campos seguem o modelo de metadados dos ODS, cujo número vai na última coluna.

| Coluna | O que guarda | Campo do modelo dos ODS |
|---|---|---|
| `indicador` | código curto, sem espaço (o mesmo usado em `observacoes`) | 0.c |
| `nome` | nome em português | 0.c |
| `parte` | `LHM` (horas para uma vida digna) ou `WIM` (painel) | |
| `item_cesta` | item da cesta, quando o indicador é custo (comida, moradia, saúde etc.) | |
| `definicao` | definição precisa e os conceitos usados | 2.a |
| `unidade` | unidade de medida | 2.b |
| `escopo` | `lugar` ou `nacional` | 5 |
| `desagregacao` | família (`ref4`, `adulto1`), cenário (com e sem creche), modo de transporte | 5 |
| `por_que` | por que este indicador: o que ele mostra na conta ou no painel, e a emenda que o trouxe | 4.a |
| `metodo_calculo` | fórmula ou regra de cálculo | 4.c |
| `norma` | requisito material e a emenda que o decidiu (E1 a E15) | |
| `limitacoes` | limites conhecidos e o efeito provável no resultado | 4.b |
| `validacao` | como o valor é conferido (verificação do `check.mjs`, comparação com Anker ou MIT) | 4.d |
| `referencias` | documentos de método | 7 |

## `indicador_pais`: como cada país mede

Uma linha por indicador e país. É aqui que fica a pergunta "a medida é a mesma nos três países?".

| Coluna | O que guarda | Campo do modelo dos ODS |
|---|---|---|
| `indicador` | código da ficha | |
| `pais` | `BR`, `CN` ou `US` | |
| `fonte_preferida` | `fonte_id` da fonte primária preferida | 3.e |
| `alternativas` | outros `fonte_id`, separados por `;` | 3.a |
| `tipo_dado` | observado, estimativa oficial, estimativa de terceiros, conta própria ou hipótese | |
| `comparabilidade` | `mesma`, `parecida` ou `diferente` | 6 |
| `o_que_muda` | a diferença de medida em relação aos outros países | 6 |
| `por_que` | por que esta fonte e esta forma de medir neste país (por exemplo, a única fonte oficial com o recorte urbano) | |
| `calendario` | quando sai o próximo dado | 3.c, 3.d |
| `situacao` | `a_buscar`, `encontrado`, `nao_localizado` ou `indisponivel` | |

## `lugares`: os lugares analisados

Uma linha por lugar. É a lista de códigos da dimensão "lugar", no sentido do SDMX. Segue as emendas E23 e E24, decididas na tarefa 1.1.4: a região mediana é a cidade onde mora a pessoa do meio, pela renda por pessoa dos moradores, com a mediana ponderada pela população entre todas as cidades do país.

`contract/lugares.csv` substituiu `contract/recortes.csv` em 12/11/2026, quando a tarefa 1.1.4 fechou as regiões (emenda E32).

| Coluna | O que guarda |
|---|---|
| `lugar` | código, como os atuais (`BR-SP`, `BR-MED`); `BR-P90`, `BR-P10` e `BR-RUR` se os 4 lugares por país forem aprovados |
| `pais` | `BR`, `CN` ou `US` |
| `tipo` | `maior_metropole`, `rico`, `mediana`, `pobre` ou `rural`: um de cada por país (E33) |
| `nome` | nome do lugar |
| `unidade_geografica` | a unidade da conta da E24: município no Brasil, cidade de nível de prefeitura (地级市, só a parte urbana) na China, condado nos EUA |
| `variavel_ordenacao` | a renda por pessoa dos moradores (E23), com a fonte e a medida usadas (por exemplo, rendimento domiciliar por pessoa do Censo 2022) |
| `valor_ordenacao` | valor do lugar nesse indicador |
| `percentil` | posição do lugar, ponderada pela população (E24) |
| `populacao` | população do lugar |
| `ano` | ano dos dados de ordenação |
| `fonte_id` | fonte da ordenação e da população |
| `por_que` | por que este lugar: o critério de escolha, com a emenda que o decidiu (E23 e E24 para a região mediana), e onde o lugar cai nele |
| `referencias` | os links abertos que sustentam a escolha, separados por `;`: a tabela da fonte, a página do critério e o trecho do levantamento em `docs/regioes.md` (pedido do André na revisão da parte 4) |

## `fontes`: as fontes abertas

Uma linha por fonte. Segue o campo 3.e do modelo dos ODS (quem fornece o dado). No GSBPM, corresponde à gestão de fornecedores de dados (Data Supplier Management).

| Coluna | O que guarda |
|---|---|
| `fonte_id` | código curto |
| `instituicao` | quem produz o dado |
| `titulo` | título da página, tabela ou arquivo |
| `link` | endereço aberto |
| `pais` | país da fonte |
| `idioma` | idioma da fonte |
| `tipo_fonte` | `oficial`, `terceiros` ou `imprensa` (imprensa só como caminho até um dado oficial, com o link original quando houver) |
| `por_que` | por que esta fonte: oficial do país, primária, a única com o recorte, ou alternativa a uma fonte bloqueada |
| `alternativas` | as outras fontes que poderiam dar o mesmo dado, por `fonte_id` ou link, separadas por `;` (pedido do André na revisão da parte 5) |
| `por_que_nao_alternativas` | por que as alternativas não foram usadas: não oficial, recorte diferente, ano mais antigo, acesso bloqueado (pedido do André na revisão da parte 5) |
| `acesso` | `terminal`, `navegador` (extensão no Chrome do André) ou `arquivo` (baixado pelo André) |
| `consultado_em` | data de consulta |
| `arquivo_local` | caminho do arquivo guardado, quando houver |
| `licenca` | termos de uso, quando restringem o uso |

### `lugar_das_fontes`: o lugar que cada fonte cobre

Uma linha por fonte de `data/fontes*.csv`, em `data/lugar_das_fontes.csv` (resto do achado F2 da revisão crítica, emendas E95 e E96; o nome não começa por `fontes`, para as páginas e o inventário não lerem a tabela como mais uma parte das fontes). Fica numa tabela própria, ligada pelo `fonte_id`, para não mexer nos geradores das fontes da cesta e dos salários. `node tools/check.mjs fontes-lugar` confere que toda fonte tem a sua linha e que uma linha de dado (observações, cesta, preços, comida e salários) que usa, para um lugar, uma fonte que não cobre esse lugar diz no próprio texto de onde o dado veio.

| Coluna | O que guarda |
|---|---|
| `fonte_id` | a fonte, como em `fontes` |
| `lugar_da_fonte` | a área que o dado cobre: `nacional` (o país inteiro), `internacional`, os lugares do projeto que a área cobre (um dado do estado de São Paulo cobre `BR-SP;BR-MED`) e `outro:<lugar>` para a área que não cobre nenhum deles (por exemplo `outro:Manaus`), separados por `;` |
| `como_se_sabe` | a evidência, tirada da própria fonte (instituição, título, link ou loja), não de onde ela é usada |

### `data/regioes/`: as filas completas dos lugares

As tabelas que montaram a fila de cada país (tarefas 1.1.4 e 1.1.6), guardadas no repositório pela emenda E95. `node tools/check.mjs percentis` refaz a fila e confere, para cada um dos 15 lugares, o valor, a população, a faixa do acumulado e a regra que o escolheu.

| Arquivo | O que guarda |
|---|---|
| `br_municipios.csv` | os 5.570 municípios: renda domiciliar por pessoa média do Censo 2022 (SIDRA 10295, variável 13431), população residente (4709, variável 93) e população rural (9923) |
| `sidra_9923_situacao_censo2022.json` | a resposta da API do SIDRA para a tabela 9923 (população total e rural de cada município), de onde sai a população rural |
| `us_condados.csv` | os 3.144 condados: renda por pessoa da ACS 2020-2024 (B19301), população (B01003), código rural do USDA de 2023 (RUCC) e região metropolitana (CBSA, delimitação de julho de 2023) |
| `cn_cidades.csv` | as 297 cidades de nível de prefeitura ou acima, com a renda urbana por pessoa e a população urbana das 156 que publicam as duas, e o link de cada uma |
| `cn_cidades_rural.csv` | as mesmas cidades, com a renda rural por pessoa e a população rural das 184 que têm as duas |
| `cn_condados_rural.csv` | os condados levantados para a fila rural, com a renda rural, a população e o link de cada um |
| `cn_linyi_condados.csv` | os 9 condados de 临沂 na segunda etapa do rural (E43), pelo 2025年临沂统计手册 (`data/brutos/linyi_tjsc_2025.pdf`) |

## `observacoes`: os valores

Uma linha por valor, em formato longo. Pelo SDMX, as colunas se dividem em três papéis.

| Papel | Colunas | O que fazem |
|---|---|---|
| Dimensões | `indicador`, `pais`, `lugar` (ou `nacional`), `periodo`, `familia`, `cenario` | identificam o valor; a combinação é única |
| Medida | `valor` | o número |
| Atributos | `unidade`, `tipo_dado`, `situacao`, `fonte_id`, `populacao` (quem o dado cobre), `limites`, `obtencao`, `transformacao`, `por_que` | qualificam o valor |

`familia` e `cenario` ficam vazios quando o indicador não se desagrega por eles. `por_que` diz por que este valor e não outro: o período, a fonte ou o ajuste escolhido.

`obtencao` diz como o valor chegou: `lido_na_pagina`, `tabela_baixada`, `api` ou `transformado`. Quando é `transformado`, `transformacao` diz a regra ou o script e de quais valores ele parte (por exemplo, "salário mensal líquido dividido pelas horas efetivas, em `src/build.mjs`"). É o registro de proveniência de cada número, pedido do André na revisão da parte 7, e é o que permite refazer as tabelas com um comando.

## `buscas`: o registro da busca

Uma linha por tentativa. No GSBPM, é dado de processo: não entra na conta, mas mostra como cada dado foi procurado. Ele prova a regra da busca esgotada (3 fontes primárias, uma busca no idioma local e uma alternativa compatível) sem depender de texto livre.

| Coluna | O que guarda |
|---|---|
| `indicador`, `pais`, `lugar` | o que se procurava |
| `link` | onde se procurou |
| `idioma` | idioma da busca |
| `por_que` | por que procurar aqui: fonte primária, busca no idioma local ou alternativa compatível, as três partes da regra da busca esgotada |
| `resultado` | `achou`, `sem_o_dado`, `recusou_acesso` ou `nao_resolve` |
| `formato` | o que se achou: `pagina`, `tabela`, `pdf` ou `api`; vazio quando nada foi achado (pedido do André na revisão da parte 7) |
| `fonte_id` | a fonte registrada em `fontes`, quando a tentativa achou o dado; vazio nos outros resultados |
| `data` | data da tentativa |

## Como as tabelas se ligam

- `observacoes.indicador` aponta para `indicadores`.
- `observacoes.indicador` e `observacoes.pais` apontam para `indicador_pais`.
- `observacoes.lugar` aponta para `lugares`.
- `observacoes.fonte_id`, `indicador_pais.fonte_preferida` e `lugares.fonte_id` apontam para `fontes`.
- `buscas` aponta para `indicadores` e `lugares` e, quando achou o dado, para `fontes`. Assim cada valor tem o caminho completo: onde se procurou, de onde veio e o número.

## O que muda no projeto depois da validação

- Os arquivos da coluna "Substitui" da visão geral mudam de nome e de forma. A interface dos CSV na seção Contract do PLAN.md muda por emenda.
- O `tools/check.mjs` ganha verificações de chave: cada combinação de dimensões é única, cada `fonte_id` existe, cada indicador obrigatório tem valor em cada lugar, cada linha de `indicador_pais` tem a comparabilidade preenchida, e toda linha de toda tabela tem `por_que` preenchido.
- `basket.csv`, `wages.csv` e `dlh.csv` continuam como tabelas derivadas, agora apontando para `observacoes` e `fontes`.

## Revisão do André

Feita em 12/11/2026, uma parte por vez. Depois das mudanças, o André aprovou a estrutura inteira (emenda E27).

| Parte | Resultado |
|---|---|
| 1. Visão geral | aprovada, com a coluna `por_que` em todas as tabelas |
| 2. `indicadores` | aprovada |
| 3. `indicador_pais` | aprovada |
| 4. `lugares` | aprovada, com a coluna `referencias` |
| 5. `fontes` | aprovada com as colunas `alternativas` e `por_que_nao_alternativas` |
| 6. `observacoes` | aprovada; depois ganhou `obtencao` e `transformacao` pela parte 7 |
| 7. `buscas` | aprovada, com `formato`; o tipo de registro do valor foi para `observacoes` |

## Em aberto

- Os lugares rico, pobre e rural de cada país (E33): a tarefa 1.1.6 escolhe. Até lá, `node tools/check.mjs lugares` confere os 6 lugares atuais, e `lugares-completos` só passa com os 15.
