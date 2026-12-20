# Palhoça (SC), BR-MEDALTA: notas da coleta de 20/12/2026

Coleta pela internet (tarefa 1.6.2, E110), no formato das linhas de Capivari (BR-MED). Foram usadas 14 buscas na web; o resto foram páginas abertas pelo endereço, no navegador do app ou pelo terminal. Os arquivos de origem estão em `brutos/`.

## O que foi achado

| Arquivo | Linhas de Palhoça | Linhas do modelo | Sem dado |
|---|---|---|---|
| `comida_precos.csv` | 33 | 33 | 5 |
| `precos_cesta.csv` | 13 | 13 | 2 |
| `tarifas_agua.csv` | 10 | 3 | 0 |
| `insumos.csv` | 8 | 8 | 0 |
| `observacoes.csv` | 20 | 20 | 1 |

- **Comida:** loja on-line do Giassi, rede com loja em Palhoça (Pagani). Os preços vêm da busca pública da loja: preço cheio (ListPrice) quando havia promoção de Natal, e o preço do kg nos itens vendidos a peso. Ficaram sem preço o frango inteiro e o fígado bovino (sem estoque), o feijão-fradinho (a loja não vende), e o repolho e a couve (vendidos por unidade, sem peso). O ovo branco estava sem estoque; entrou o vermelho, que é o mesmo alimento. Em SC a mandioca se chama aipim e a banana nanica, caturra.
- **Moradia:** anúncios do ZAP Imóveis, que é a mesma base de anúncios do VivaReal. Foram lidos todos os anúncios de Palhoça: 2.477 apartamentos de 2 quartos à venda, a R$ 7.380,95 por m²; 91 de 1 quarto, a R$ 9.684,21; e 653 apartamentos para alugar, a R$ 39,59 por m² (2 quartos) e R$ 52,46 (1 quarto). O condomínio custa R$ 6,67 por m² e o IPTU médio, R$ 1.042,72 por domicílio por ano.
- **Água:** tabela da CASAN de 2025, com tarifa fixa de R$ 45,72 mais as faixas, e esgoto igual à água. A família de 4 paga cerca de R$ 213,52 por mês, contra cerca de R$ 79 em Capivari.
- **Luz:** tarifa da Celesc e consumo médio residencial da Celesc no estado (246 kWh); o consumo de Palhoça não está em fonte aberta.
- **Ônibus:** tarifa municipal digital de R$ 6,23 (Decreto nº 3.787/2025).
- **Salário:** Censo 2022 de Palhoça e piso estadual de SC (1ª faixa, R$ 1.730).

## O que não foi achado, e por quê

- **Salário digno do Anker para SC:** o relatório existe (3 regiões), mas o download pede e-mail. O André pode baixar como fez com o de São Paulo.
- **Natação e esporte das crianças:** nenhuma escola de Palhoça publica preço. Em Capivari também não.
- **Preços com hipótese (de Florianópolis, pela regra E66):** academia, cinema, comer fora, saída do casal e dinheiro das férias vêm do Numbeo de Florianópolis. As academias de Palhoça só mostram os planos do Wellhub, e a venda do cinema (Arcoplex Via Catarina) pediu verificação anti-robô. O corte feminino veio de um cabeleireiro de Florianópolis (R$ 120), porque nenhum salão de Palhoça publica esse preço. Os cortes infantis usam o corte de adulto mais barato de Palhoça (R$ 30).
- **Sites que bloquearam:** o VivaReal bloqueou depois de 50 páginas (erro 429); a venda do Arcoplex pede verificação da Cloudflare. Bistek, Angeloni e Atacadão pedem CEP para mostrar o preço de uma loja, e o CEP não foi preenchido.

## Escolhas que o André precisa saber

1. **Preço do Giassi sem login:** o site avisa que o preço da loja escolhida só aparece depois do login. Os preços são os do site para quem não entrou, como o Covabra em Capivari, e podem diferir da loja do Pagani.
2. **Só apartamentos na moradia:** Capivari usou casas porque quase não havia apartamento à venda; Palhoça tem milhares, e a norma é o apartamento. A Pedra Branca, bairro planejado mais caro, tem 30% dos anúncios de 2 quartos.
3. **ZAP no lugar do VivaReal:** a regra E71 cita o VivaReal. Pelo VivaReal só deu para ler 1.500 anúncios em ordem de relevância, com mediana de R$ 7.447,89; o ZAP permitiu ler todos.
4. **Aluguel da própria cidade:** Capivari usa o aluguel de Campinas, porque tinha só 6 anúncios; Palhoça tem 471.
5. **Esgoto na conta da água:** 55% das casas de Palhoça estão ligadas à rede (Censo 2022). Sem o esgoto, a conta da família cai pela metade.
6. **Ônibus municipal, não intermunicipal:** foi usado o ônibus municipal, como em Capivari. Quem trabalha em Florianópolis paga R$ 13,45 no cartão (linha Nova Palhoça–Florianópolis). Com o teto de 6% do vale-transporte, a escolha deve mudar pouco o resultado.
7. **Tarifa de ônibus do fim de 2025:** os R$ 6,23 valem desde novembro de 2025. A tarifa de janeiro a outubro (Decreto nº 3.554/2024) não foi aberta.
8. **Férias na Pinheira:** a praia é do próprio município. A diária de R$ 140 é a da lista de anúncios, sem data; a de janeiro pode ser maior.
9. **Passeio no Beto Carrero:** ingressos on-line para 17/01/2027, sem o lanche. O preço muda com a data (de R$ 99 a R$ 239 em janeiro).
10. **Creche fraca:** a média de R$ 855,75 é de todas as escolas particulares de Palhoça, com bolsa, e deve ficar abaixo da mensalidade cheia de uma creche.
11. **Gasolina e gás de São José:** Palhoça não está na amostra da ANP. Valem os preços de São José, vizinha, de janeiro a outubro de 2025.
12. **Corrida de aplicativo:** não há trajeto publicado de Palhoça abaixo de 10 km. O valor de R$ 23,27 sai do trajeto de 11 km e do de 22 km.

## Ficou de fora

- Os anúncios um a um não foram guardados: ficaram no navegador. O resumo com contagens, filtros e medianas está em `brutos/anuncios_resumo_2026-12-20.csv`.
- O preço de 3 quartos das famílias (`src/familias/dados/observacoes.csv`) não fazia parte da tarefa.

## Para a pesquisa de campo dos camaradas

Conferir na loja física:

- o frango inteiro, o fígado, o feijão-fradinho, o repolho e a couve, com o peso;
- o preço do Giassi do Pagani contra o do site;
- o corte feminino e o infantil num salão de bairro;
- a mensalidade de uma academia de bairro;
- o ingresso inteiro do Arcoplex Via Catarina;
- a mensalidade de uma creche particular;
- a natação e a escolinha de futebol das crianças;
- a diária de janeiro na Pinheira.

## Depois da junção (20/12/2026)

Estes arquivos são o registro da coleta. Depois que entraram no estudo, as correções da releitura e das emendas (E113 em diante) foram feitas só em `data/` e em `src/cesta/dados/`, que são os que valem.

Os anúncios de 1 e 2 quartos e de aluguel foram relidos e guardados um a um na tarde de 20/12/2026 (`brutos/zap_palhoca_*_2026-12-20.tsv` e `brutos/zap_palhoca_resumo_releitura_2026-12-20.csv`). A moradia do estudo usa essa leitura: 2.598 anúncios de 2 quartos à venda, a R$ 7.273,62 por m², e o aluguel de 2 quartos a R$ 39,62.
