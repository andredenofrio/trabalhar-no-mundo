# Motor de horas (tarefa 1.2.1)

Calcula, para cada lugar, família e cenário, quantas horas de trabalho a cesta digna custa, o comprometimento da renda e a renda que sobra. Segue as fórmulas do PRD (seção "As contas") e a emenda E36.

## Rodar

- Build: `node src/build.mjs` (lê `contract/lugares.csv`, `data/basket.csv` e `data/wages.csv`; grava `out/dlh.csv`). Opções: `--root DIR` e `--out DIR`.
- Testes: `node --test "src/dlh/*.test.mjs"`. Usam dados de mentira; o teste de ponta a ponta roda o build e `tools/check.mjs dlh` numa cópia do repositório em pasta temporária.
- Verificação: `node tools/check.mjs dlh` (critério leaf-1.2.1:G1).

## Entradas

- `data/basket.csv` (tarefa 1.1.2): uma linha por lugar, família e item, com `custo_mensal`. A creche da criança de 2 anos é o item `creche` e só entra no cenário com creche. A coluna `variante` fica vazia no resultado principal; preenchida (por exemplo `carro`, `aluguel`, `escola_particular`, `plano_privado`), a linha substitui, naquela variante, as linhas principais do mesmo item. A coluna `trabalhadores` fica vazia nas linhas que valem para todos os casos; preenchida (`1` ou `2`), a linha só entra no caso com esse número de trabalhadores, como o transporte de quem trabalha e a reserva sobre ele.
- `data/wages.csv` (tarefa 1.1.3, emenda E59): uma linha por lugar, grupo e caso (`familia` e `trabalhadores`: adulto1 com 1, ref4 com 1 e com 2), com valores por trabalhador, porque o imposto muda com o caso. A linha `grupo = referencia` do caso dá o salário líquido por hora e as horas efetivas do mês; os outros grupos, no mesmo caso, viram cenários.
- Coluna `variante` de `wages.csv` (emenda E60): algumas deduções do imposto seguem o caminho da casa. Vazia, a linha vale para todos os caminhos e é a única que o resultado principal usa (o caminho do financiamento, E5). Preenchida (hoje só `aluguel`: a dedução de aluguel na China e em Indiana), vale quando a variante da cesta com o mesmo nome está ativa. Em cada variante da cesta, o motor procura primeiro a linha de salário da mesma variante e, sem ela, a de variante vazia (`salarioDoCaso`); `check.mjs dlh` faz a mesma busca.
- Análise unitária (emenda E52): a família de referência sai com 1 e com 2 trabalhadores, e o adulto sozinho com 1. Não há número de trabalhadores observado; a coluna `trabalhadores` de `out/dlh.csv` diz qual dos casos é a linha.
- Cenários do lado do salário: cada outro grupo de `wages.csv` no mesmo lugar vira uma variante, com a cesta principal e o salário e as horas do grupo. Hoje só existe `horas_lei` (na China, as 40 h da lei, ao lado das horas medidas); o cenário de todos os ocupados saiu pela emenda E62. Um grupo não pode ter o nome de uma variante da cesta.

## Saída: `out/dlh.csv`

Uma linha por lugar × família × trabalhadores × cenário × variante. O adulto sozinho não tem cenário com creche.

| Coluna | Conta |
|---|---|
| `custo_mensal` | soma da cesta no cenário e na variante |
| `abatimento_fundo` | parte da prestação que o fundo de habitação paga no caminho do financiamento (E55): FGTS de 8% do bruto até 80% da prestação no Brasil; 公积金 de 10% do bruto até a prestação inteira na China; zero nos EUA e na variante aluguel |
| `trabalhadores` | 1 ou 2 na família, 1 no adulto sozinho (E52) |
| `renda_familia` | n × salário por hora × horas do mês |
| `dlh_horas` | (custo − fundo) ÷ salário por hora |
| `comprometimento_pct` | (custo − fundo) ÷ renda da família × 100 |
| `renda_residual` | renda da família − (custo − fundo) |

## Saída: `out/validation.csv`

Compara o WWF com os salários dignos publicados que o inventário traz (`indicador = salario_digno_publicado` em `data/observacoes.csv`), cada um na forma em que foi publicado (`src/dlh/validacao.mjs`):

- **Anker e GLWC** (Brasil e China): salário bruto por trabalhador. WWF = custo da família sem creche ÷ 2 trabalhadores ÷ (1 − descontos).
- **MIT** (EUA): renda familiar antes de impostos. WWF = custo da família com creche, ou do adulto sozinho, ÷ (1 − descontos).

Uma fonte nova sem regra em `MAPA` para o build com erro, em vez de comparar de qualquer jeito.

## Falta

- Ler as diferenças com os números reais e completar a explicação de cada linha (revisão manual de leaf-1.2.1:G2).
- Estimativas publicadas para os lugares que ainda não têm (na última rodada, Hengshui e Tancheng).
- A reserva de 5% vem pronta da cesta; no cenário com creche, conferir se ela inclui a creche.
