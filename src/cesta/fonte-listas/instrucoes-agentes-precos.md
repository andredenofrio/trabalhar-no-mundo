# Instruções comuns: preço das listas da cesta (tarefa 1.1.2, emenda E41)

Projeto Work & Wellbeing Framework (WWF), fase 1: horas de trabalho para uma vida digna no Brasil, na China e nos EUA. Repositório: `D:\Projetos\Pessoal\Trabalho no mundo`. Pipeline `.unlazy/dwwf-f1`, frente 1.1 Dados, tarefa 1.1.2 (cesta). Você é um dos subagentes que cotam os itens de `contract/listas.csv`.

## O que cotar

- Leia `contract/listas.csv` (UTF-8). Cada linha é um item, com `quantidade` e `troca` já decididas; você só busca o **preço**.
- Agente por **país**: cote as linhas com `preco_por = pais` cujo `paises` inclui o seu país. Um preço por item, válido no país todo (`lugar = nacional`).
- Agente por **cidade**: cote as linhas com `preco_por = cidade` cujo `paises` inclui o país da cidade, no lugar indicado no seu pedido.
- `linha` = número da linha do item em `contract/listas.csv`, contando a primeira linha de dados como 1.

## Como escolher o preço

- O produto ou serviço mais barato que atende à descrição do item, numa loja ou prestador acessível a uma família comum: rede nacional, grande varejista on-line com loja própria, supermercado, farmácia de rede; nos serviços, o estabelecimento comum do bairro ou da cidade. Nem o pior nem marca de luxo; em higiene, marca conhecida, como pede o MIS.
- Preço normal ao consumidor, com impostos, sem promoção de clube, cupom ou cadastro. Moeda local.
- Item com várias peças ("Gorro, luvas e cachecol", "1 de cada"): cote cada peça e some; diga as peças em `produto`.
- Pacote: anote o preço do pacote e quantas peças ele tem (`pecas_por_preco`).
- Serviço que não existe na cidade (cinema numa cidade rural, por exemplo): `situacao = indisponivel`, e em `observacao` a cidade mais perto que tem e a distância em km. Isso conta para a regra de acesso efetivo.
- Oferta pública gratuita (piscina municipal, parque, atividade esportiva pública para crianças): anote em `observacao` se existe na cidade, com link. O preço continua sendo o do serviço pago.
- China: prefira fontes chinesas (京东, 天猫, 苏宁, sites das lojas, 大众点评 para serviços) e escreva em chinês nas buscas. Brasil: português. EUA: inglês.

## Serviços por cidade: o que cotar em cada item

- Corte de cabelo: salão ou barbearia comum do bairro; uma linha para mulher, uma para homem e uma para criança (as duas linhas da lista: adultos e criança de 8 anos; criança de 2 anos).
- Academia ou aula de atividade física: mensalidade do plano básico da rede de academia mais barata da cidade.
- Cinema, teatro ou show: ingresso inteiro de cinema em dia de semana, sala comum.
- Comer fora com amigos ou colegas: uma refeição simples por pessoa num restaurante comum (prato do dia, sem bebida alcoólica).
- Saída do casal: jantar simples para 2 num restaurante comum, sem bebida alcoólica.
- Passeio de um dia em família: entrada de 2 adultos e 2 crianças (2 e 8 anos) no zoológico, aquário ou parque pago mais visitado da cidade ou da região, mais um lanche simples para 4.
- Férias: 7 noites em hospedagem simples com cozinha para 4 pessoas, na alta temporada, no destino de praia mais comum para as famílias da cidade (se a praia for longe demais, o destino de férias mais comum por carro ou trem; diga qual e a distância). Some o transporte de ida e volta da família pelo meio mais barato (ônibus, trem ou combustível) em `observacao`, com o valor.
- Dinheiro para gastar nas férias: uma refeição simples por pessoa por dia no destino das férias.
- Atividade paga da criança de 2 anos: mensalidade de natação para crianças pequenas, ou a entrada de uma brinquedoteca uma vez por semana, o que for mais comum na cidade.
- Duas atividades da criança de 8 anos: mensalidade de natação infantil e mensalidade de escolinha de futebol (ou do esporte coletivo mais comum), mais o material básico de cada uma.

## Regras de acesso (obrigatórias)

- Nada de cadastro, login, pagamento ou envio de dados pessoais.
- Se um site pedir CAPTCHA ou bloquear, pare nesse site, anote em `buscas.csv` (`resultado = recusou_acesso`) e siga para outra fonte. Não tente contornar.
- **Não use o navegador (Claude in Chrome)**: outros agentes estão rodando ao mesmo tempo. Só busca na web e leitura de página pelo terminal.
- Não baixe arquivos (PDF, planilha, zip); só leia páginas.
- Não mexa em nada do repositório. Escreva só na sua pasta de saída.

## Saída

Na pasta indicada no seu pedido, grave dois CSV em UTF-8, **acrescentando uma linha a cada item cotado** (assim nada se perde se você parar no meio):

`precos.csv`, com estas colunas:
`linha,item,para_quem,lugar,produto,preco,moeda,unidade_preco,pecas_por_preco,loja,link,consultado_em,tipo_dado,situacao,por_que,observacao`
- `consultado_em`: data no formato AAAA-MM-DD.
- `tipo_dado`: `observado` (preço lido na página da loja), `estimativa_oficial` (preço médio de órgão oficial) ou `estimativa_terceiros`.
- `situacao`: `encontrado`, `nao_localizado` ou `indisponivel`.
- `por_que`: por que esta loja e este produto (uma frase).

`buscas.csv`, uma linha por tentativa que não deu certo ou que decidiu a escolha:
`linha,item,link,idioma,resultado,data,por_que`
- `resultado`: `achou`, `sem_o_dado`, `recusou_acesso` ou `nao_resolve`.

Se o contexto estiver acabando, pare, e diga na resposta em que `linha` parou.

## Resposta final (no máximo 150 palavras)

Quantos itens com preço, sem preço e indisponíveis; os sites que recusaram acesso; onde parou, se parou; caminho dos dois arquivos.
