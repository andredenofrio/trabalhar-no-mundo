# US-MEDALTA: Butler County, Pensilvânia (tarefa 1.6.2)

Coleta feita em 20/12/2026, com o lugar do meio dos EUA (US-MED, Tarrant County) como modelo. Butler fica na região metropolitana de Pittsburgh; a sede do condado é a cidade de Butler.

## Quanto foi preenchido

| Arquivo | Linhas | Modelo (US-MED) | Com valor | Sem valor |
|---|---|---|---|---|
| `comida_precos.csv` | 33 | 33 | 23 | 10 (os mesmos 10 sem dado do modelo) |
| `precos_cesta.csv` | 18 | 18 | 16 | 2 (lanche do passeio e liga de futebol) |
| `tarifas_agua.csv` | 4 | 5 | 4 | não há a faixa do esgoto: o esgoto de Butler é taxa fixa |
| `insumos.csv` | 7 | 5 | 7 | os 2 a mais seguem a regra de US-RURAL (1 quarto e creche) |
| `observacoes.csv` | 25 | 25 | 22 | 3 (1 quarto à venda, aplicativo e creche) |
| `fontes.csv` | 32 | — | — | 9 fontes de observações e insumos e 23 da comida |
| `buscas.csv` | 82 | — | — | uma linha por tentativa |

Os arquivos baixados e os trechos lidos estão em `brutos/`, e o script que montou os CSVs, em `brutos/gerar_us_medalta.mjs`.

## O que não foi achado, e por quê

- **Creche (observação).** A base do modelo é a NDCP 2022 do Departamento do Trabalho. A Pensilvânia informa preços de mercado, então o condado deve estar nela, mas o site recusou o terminal e o arquivo tem cerca de 92 MB. **Para o André:** no arquivo `NDCP2022.xlsx` que você baixou em 12/11/2026, falta tirar a linha do condado 42019 do ano de 2022, coluna MCTODDLER. Enquanto isso, o insumo `creche_mes` traz o valor do MIT (US$ 1.097,67 por mês), pela regra do Fountain County. Esse insumo deve ser apagado quando a observação tiver valor.
- **Imóvel de 1 quarto (observação).** A Zillow não tem a série de 1 quarto para o condado. Pela regra de US-RURAL, o insumo `moradia_preco` estima US$ 169.454,83 a partir do imóvel de 2 quartos e da média dos 5 condados vizinhos.
- **Corrida de aplicativo.** As páginas de rota da Uber recusaram o terminal (erro 406), e a busca só achou rotas do aeroporto. Ficou sem dado, como em Beaumont e no Fountain County.
- **Lanche do passeio e liga de futebol.** Nenhum cardápio de lanchonete abriu, e a liga do condado não publica taxa. Os dois itens ficam parciais e, pela regra das listas, saem da conta.
- **Comida.** Faltam aveia, pimentão, pepino, brócolis, maçã, uva, lentilha, ervilha seca, pasta de amendoim e margarina, os mesmos que faltam no modelo. A ALDI de Butler vende esses alimentos, mas não os busquei, para a regra do mais barato comparar os mesmos alimentos de US-MED.

## Escolhas que o dono precisa saber

1. **Ônibus, não carro.** A cidade de Butler e Butler Township têm ônibus público local (US$ 1,50 desde julho de 2024). Por isso vale a tarifa, como em Tarrant, e a regra do carro não entra. O resto do condado não tem ônibus local, inclusive Cranberry Township, o maior município.
2. **Comida pela região Northeast do BLS.** A Pensilvânia fica no Northeast, e o modelo usa a região South. Onde a série regional tem menos de 6 meses de 2025, usei a média nacional, que é a regra da manteiga no modelo. Assim, 8 alimentos têm preço regional e 11 têm preço nacional (arroz, farinha, macarrão, toranja, morango, ovo, leite, cheddar, feijão, alface e manteiga). US-NY, na mesma região, deixou parte deles sem dado.
3. **Gasolina e lazer pela região, como em US-POBRE.** O BLS não publica dados da região de Pittsburgh. A gasolina vem do grupo de cidades menores do Northeast (série B/C), e o lazer vem da região Northeast em 2024. A API já traz o lazer de 2025 (US$ 6.390), que salta muito sobre o de 2024 (US$ 3.440). Não conferi esse salto, então ficou 2024, como nos outros lugares.
4. **A água é cara, e o esgoto é hipótese.** A água vem da Pennsylvania American Water: US$ 18,80 fixos mais US$ 18,77 por 1.000 galões. O esgoto da BASA é uma taxa fixa de cerca de US$ 45,50, lida nos resumos da busca e não conferida na tabela da empresa. Para a família, a conta dá cerca de US$ 125 por mês, contra uns US$ 50 em Fort Worth. Os sites da empresa e do regulador estadual (PUC) não abriram.
5. **Dados lidos no resumo da busca** (o site recusou o terminal): tarifa de água e de esgoto, Planet Fitness, restaurante Valley Dairy, zoológico de Pittsburgh, natação Emler, restaurantes de Ocean City e merenda do distrito. Cada linha diz isso na nota.
6. **Lugares de fora do condado.** O zoológico fica em Pittsburgh, a uns 42 km. A natação é na Emler de Wexford, no condado vizinho de Allegheny e da mesma rede do modelo, porque as escolas do condado não publicam preço. As férias são em Ocean City, Maryland (praia mais perto, escolha minha), com a média do Airbnb de julho.
7. **Preço antigo ou emprestado.** O cinema (US$ 9,50) foi registrado pela Cinemaclock em 2021. O material de natação e de futebol tem o preço da Target lido pela coleta de US-MED em novembro, com o imposto da Pensilvânia, e está marcado como hipótese.
8. **Fontes do modelo reaproveitadas.** Zillow, ACS (aluguel, salário, imposto predial), EIA, Freddie Mac, USDA, NRF e NAIC: os ids de fonte de hoje cobrem tabelas nacionais ou dos estados. Na junção, falta pôr a linha de Butler nos extratos de `data/brutos` (B25082 e B25090) e o lugar em `data/lugar_das_fontes.csv`. As fontes da comida vão para `src/cesta/dados/fontes_comida.csv`. As de `precos_cesta.csv` são criadas pelo build.
9. **Revisões que afetam o modelo.** A EIA revisou o gás de 2025 em 30/11/2026: o Texas do modelo passou de 221.464 para 211.928 milhões de pés cúbicos, e o preço de 19,42 para 19,59. A série da Zillow de Tarrant também mudou um pouco desde a coleta de US-MED.
10. **Margens largas.** O aluguel de 1 quarto (US$ 1.046) tem margem de ± US$ 325, porque a amostra de 1 ano tem poucos imóveis assim no condado. O salário mediano (US$ 72.487) tem margem de ± US$ 5.056.

Valores extras para o montador de famílias, que não estão nos CSVs: imóvel de 3 quartos US$ 316.010,08 (Zillow, junho de 2025), aluguel de 3 quartos US$ 1.778 (± 248) e plano de trabalhador e mais um US$ 277,33 por mês (MEPS-IC, Pittsburgh).

## Depois da junção (20/12/2026)

Estes arquivos são o registro da coleta. Depois que entraram no estudo, as correções da releitura e das emendas (E113 em diante) foram feitas só em `data/` e em `src/cesta/dados/`, que são os que valem.
