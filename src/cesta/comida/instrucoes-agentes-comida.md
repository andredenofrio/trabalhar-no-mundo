# Instruções comuns: preço da comida pela norma da FAO (tarefa 1.1.2, emendas E1 e E3)

Projeto Work & Wellbeing Framework (WWF), fase 1: horas de trabalho para uma vida digna no Brasil, na China e nos EUA. Repositório: `D:\Projetos\Pessoal\Trabalho no mundo`. Pipeline `.unlazy/dwwf-f1`, frente 1.1 Dados, tarefa 1.1.2 (cesta). Você é um dos três subagentes, um por país, que levantam os alimentos e os preços da comida nos 5 lugares do seu país (`contract/lugares.csv`, coluna `pais`).

## A norma (já decidida; não mude)

A comida segue a Cesta de Dieta Saudável da FAO e do Banco Mundial (Herforth e outros, 2022 e 2023): 2.330 kcal por dia, em 6 grupos, cada grupo com uma energia fixa e um número fixo de alimentos. As quantidades por grupo são iguais nos três países; **os alimentos que preenchem cada grupo são os de consumo comum no país, e o preço é o da cidade** (emenda E1). A regra de escolha é: dentro de cada grupo, os alimentos de consumo comum **mais baratos por kcal** no lugar. Quem escolhe é o código, não você: você levanta os candidatos e os preços, e o código pega os mais baratos.

| grupo (código) | O que entra | kcal/dia | Alimentos escolhidos |
|---|---|---|---|
| `amilaceos` | cereais, raízes, tubérculos, banana-da-terra | 1.160 | 2 |
| `hortalicas` | verduras e legumes (sem os amiláceos, como batata e mandioca) | 110 | 3 |
| `frutas` | frutas | 160 | 2 |
| `origem_animal` | ovo, leite e laticínios, peixe, carnes | 300 | 2 |
| `leguminosas` | feijões e outras leguminosas secas, soja e derivados simples (tofu), castanhas, amendoim, sementes | 300 | 1 |
| `oleos` | óleos vegetais, gorduras | 300 | 1 |

## O que levantar

1. **Candidatos do país** (`candidatos.csv`): para cada grupo, os alimentos de consumo comum no país, **pelo menos o dobro do número escolhido mais 2** (amiláceos 6, hortaliças 8, frutas 6, origem animal 6, leguminosas 4, óleos 3). Prefira os que tendem a ser baratos por kcal, mas só os que a família comum compra de fato.
   - **Consumo comum, com fonte** (a regra está no seu pedido, por país): o alimento precisa aparecer numa lista oficial de alimentos que as famílias compram (cesta de índice de preços, pesquisa de orçamento, lista de monitoramento de preços da cidade) ou na diretriz alimentar do país. Registre a evidência em `consumo_comum`, com link.
   - Um alimento por linha, sem duas variedades da mesma coisa (um só arroz, um só feijão, uma só carne bovina); para cada um, a forma em que se compra (cru, seco, fresco, inteiro).
   - **Energia:** kcal por 100 g da parte comestível, da tabela de composição de alimentos do país (Brasil: TACO, da Unicamp; EUA: USDA FoodData Central; China: 中国食物成分表, ou a base on-line do 中国疾病预防控制中心营养与健康所); se a tabela do país não abrir, use a USDA FoodData Central e diga isso. **Parte comestível:** a fração do peso comprado que se come (banana com casca, frango inteiro com osso), da mesma tabela, ou 1 se não houver perda.
2. **Preços por lugar** (`precos.csv`): o preço de cada candidato em cada um dos 5 lugares, ao consumidor, com impostos, na embalagem ou unidade de venda mais comum (arroz em pacote de 5 kg no Brasil, por exemplo), sem promoção de clube, cupom ou cadastro.
   - **Ordem das fontes:** (a) preço médio oficial do lugar ou da região (órgão de estatística, de preços ou de abastecimento); (b) preço lido no site de um supermercado comum que vende no lugar; (c) se o lugar não tiver nenhuma das duas, a cidade mais próxima que tenha, com o nome e a distância em `observacao`.
   - Preço em atacado não serve, a não ser como última opção, marcado em `observacao`.
   - Alimento que não se vende no lugar: `situacao = indisponivel`. Que se vende mas cujo preço não foi achado: `nao_localizado`.

## Regras de acesso (obrigatórias)

- Nada de cadastro, login, pagamento ou envio de dados pessoais.
- Se um site pedir CAPTCHA ou bloquear, pare nesse site, anote em `buscas.csv` (`resultado = recusou_acesso`) e siga para outra fonte. Não tente contornar.
- **Não use o navegador (Claude in Chrome)**: outros agentes estão rodando ao mesmo tempo. Só busca na web e leitura de página.
- Não grave nada em disco além dos seus três arquivos; leia páginas e tabelas pela leitura de página.
- Não mexa em nada do repositório. Escreva só na sua pasta de saída.
- Não abra subagentes. Se precisar, pare e diga.

## Saída

Na pasta indicada no seu pedido, três CSV em UTF-8, com cabeçalho, **acrescentando as linhas à medida que acha** (assim nada se perde se você parar no meio):

`candidatos.csv`:
`pais,grupo,alimento,forma,kcal_100g,parte_comestivel,fonte_kcal,link_kcal,consumo_comum,link_consumo,por_que`
- `alimento`: nome curto em português (por exemplo `arroz`, `feijao_carioca`, `ovo`), único no arquivo, o mesmo que vai em `precos.csv`.
- `forma`: como se compra e como a tabela mede (por exemplo "arroz branco, tipo 1, cru").

`precos.csv`:
`alimento,lugar,produto,preco,moeda,quantidade,unidade,loja,link,consultado_em,periodo,tipo_dado,situacao,por_que,observacao`
- `lugar`: o código de `contract/lugares.csv` (por exemplo `BR-SP`).
- `preco` por `quantidade` `unidade`: por exemplo `27.90`, `5`, `kg`; ou `9.80`, `12`, `unidade` (ovo); ou `7.49`, `900`, `ml` (óleo). Se a unidade for `unidade` ou `ml`, diga em `observacao` o peso em gramas de uma unidade (um ovo, um litro de óleo), com a fonte.
- `consultado_em`: AAAA-MM-DD. `periodo`: o mês ou ano a que o preço se refere (AAAA-MM ou AAAA).
- `tipo_dado`: `observado` (preço lido na loja), `estimativa_oficial` (preço médio de órgão oficial) ou `estimativa_terceiros`.
- `situacao`: `encontrado`, `nao_localizado` ou `indisponivel`.

`buscas.csv`, uma linha por tentativa que não deu certo ou que decidiu a escolha:
`alimento,lugar,link,idioma,resultado,data,por_que`
- `resultado`: `achou`, `sem_o_dado`, `recusou_acesso` ou `nao_resolve`.

Se o contexto estiver acabando, pare e diga na resposta em que lugar e alimento parou.

## Resposta final (no máximo 150 palavras)

Quantos candidatos por grupo; quantos preços encontrados, não localizados e indisponíveis por lugar; as fontes oficiais usadas; os sites que recusaram acesso; onde parou, se parou; caminho dos três arquivos.
