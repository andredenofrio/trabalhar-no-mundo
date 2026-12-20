# CN-MEDALTA: Lishui (丽水), Zhejiang — notas da coleta

Tarefa 1.6.2, coleta de 20/12/2026, pela internet. Modelo: as linhas de CN-MED (Zhengzhou). Foram 25 buscas na web; o resto foram páginas abertas direto nos sites oficiais. Cada tentativa está em `buscas.csv`.

## O que foi achado

| Arquivo | Linhas | Modelo | Com valor |
|---|---|---|---|
| `comida_precos.csv` | 35 | 35 | 27 |
| `precos_cesta.csv` | 13 | 13 | 10 |
| `tarifas_agua.csv` | 1 | 1 | 1 |
| `insumos.csv` | 8 | 11 | 8 |
| `observacoes.csv` | 18 | 18 | 13 |

- **Comida, quase toda da própria cidade.** Tem três fontes oficiais:
  - o boletim semanal do 发改委 de 丽水, com os 3 mercados do centro, para carnes, ovos, peixe, tofu e 11 hortaliças, com o preço de 29/12/2025;
  - o relatório semanal do 商务局 de 丽水 no 商务预报 do 商务部, para arroz, farinha e os três óleos, na semana de 15 a 21/12/2025;
  - o relatório do 商务局 de 温州, para as frutas, pela regra c. 温州 fica a 93 km. 金华 fica mais perto, a 73 km, mas só publica fruta em variação percentual.
- **Vieram de atos oficiais de 丽水:** a água (2,75 yuan por m³ com esgoto, na 1ª faixa), o ônibus (2 yuan, tarifa única desde 2025), a creche (1.050 yuan por mês, o teto da turma de menos de 3 anos), o gás encanado (3,00 yuan por m³), o teto do 公积金 (700 mil para o casal), a gasolina (6,86 yuan por litro), o salário médio de 2024 (145.620 yuan por ano) e o mínimo de 2025 (2.010 yuan por mês). O salário e o mínimo saíram de um aviso do fundo de habitação.

## O que ficou sem dado, e por quê

- **Anuário de 2025 de 丽水.** O PDF recusou o acesso (403), e parei. Era a fonte do preço oficial do imóvel, do gasto por categoria (saúde, comunicação, lazer, outros) e do consumo de luz e gás. Fica para quem puder baixar o arquivo e salvar no Drive.
- **Aluguel.** O 安居客 de 丽水 mostra a média vazia, atualizada pela última vez em 31/01/2023. Por isso faltam as duas linhas `aluguel_mes` em `insumos.csv`, e a observação de aluguel ficou sem valor.
- **Comida sem preço:** macarrão, fubá, painço, laranja, leite, soja, feijão-mungo e amendoim. Nenhum boletim aberto de 丽水, 金华 ou 温州 traz esses itens no varejo.
- **Listas:** as férias perto do mar e as atividades pagas das crianças de 2 e de 8 anos não foram buscadas. Os sites que têm esses preços bloquearam em novembro. A corrida de aplicativo também ficou sem dado, pelo mesmo motivo de CN-MED.
- **Sem salário digno publicado:** a coalizão GLWC não tem estimativa para 丽水.
- **Aquecimento central:** não se aplica. 丽水 fica no sul e não tem esse serviço, como Hangzhou. Por isso a linha do modelo não foi feita.

## Escolhas que o dono precisa saber

1. **Preço do imóvel de terceiros.** O preço é a média de 2025 do imóvel novo no 安居客: 14.023 yuan por m². CN-MED usa o valor oficial vendido dividido pela área. Por isso o fator de correção ficou 1, e 丽水 não está no índice das 70 cidades.
2. **Dados emprestados de outros lugares, marcados como hipótese:**
   - luz: o consumo por morador de Hangzhou, que deve ficar alto para 丽水;
   - gás: o consumo de Xangai, como fez CN-RICO;
   - refeição da escola e da creche: 12 yuan, o valor de Hangzhou;
   - corte de cabelo: 10 e 15 yuan, num 快剪 de Hangzhou;
   - academia: 169 yuan, o 乐刻 de Hangzhou;
   - comer fora: 15 yuan, a média do Numbeo de 温州. A página "Lishui" do Numbeo não tem contribuinte em 12 meses e pode ser 溧水, de Nanjing.
3. **Saúde e outros com o valor da província.** São os gastos urbanos de Zhejiang em 2024 (3.463 e 5.820 yuan por pessoa), da mesma tabela de CN-RICO, que não reabri. O gasto total de 丽水 é 7% menor que o da província.
4. **Teto do 公积金.** O valor é o do casal com os dois contribuindo, 700 mil. Com um só contribuinte, o teto de 丽水 é 350 mil, mas o montador usa um teto só por lugar.
5. **Condomínio (物业费).** Usei 1,94 yuan por m² por mês, de um edital de 2025 de um prédio novo, no "二档" da tabela atual. Não achei o texto dessa tabela do 莲都区, e a tabela de 2013 vai de 0,70 a 1,50.
6. **Arroz sem tipo.** O relatório de 丽水 diz só 大米, sem dizer se é 粳米 ou 籼米. O preço é de 4,54 yuan por kg, em empresas monitoradas, quase todas supermercados.
7. **Fontes de outros lugares reusadas.** Algumas linhas usam fontes que já estão no repositório: `cesta-zj-elec-consumo`, `cesta-cn-zhihu-banda-larga-hz`, `cn-zj-elec-sgcc-2026`, `cn-hz-lunch-qiantang-2025`, `cesta-cn-hz-ribao-2024-canfei` e `cesta-sh-tjnj-energia`. Ao juntar, `data/lugar_das_fontes.csv` precisa ganhar CN-MEDALTA nas fontes de Zhejiang. Nas outras, o texto da linha já diz de onde veio o dado.
8. **Para a pesquisa de campo, fica como anotação:** aluguel de 2 e de 1 quarto no centro, preço de corte de cabelo, de academia e de refeição barata em 丽水, a tabela atual do 物业费 do 莲都区 e o consumo de luz e gás da casa média.

## Depois da junção (20/12/2026)

Estes arquivos são o registro da coleta. Depois que entraram no estudo, as correções da releitura e das emendas (E113 em diante) foram feitas só em `data/` e em `src/cesta/dados/`, que são os que valem.
