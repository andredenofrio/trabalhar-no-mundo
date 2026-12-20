# Instruções comuns: lacunas da cesta (tarefa 1.1.2)

Projeto Work & Wellbeing Framework (WWF), fase 1: horas de trabalho para uma vida digna no Brasil, na China e nos EUA. Repositório: `D:\Projetos\Pessoal\Trabalho no mundo`. Pipeline `.unlazy/dwwf-f1`, frente 1.1 Dados, tarefa 1.1.2 (cesta). Você é um dos subagentes, um por país, que levantam os insumos que faltam para fechar o custo mensal da cesta nos 5 lugares do seu país (`contract/lugares.csv`).

## Contexto

A norma de cada item já foi decidida pelo André e está em `docs/cesta.md` e `docs/metodologia.md`; leia a seção do item antes de buscar. O inventário (`data/observacoes.csv`, `data/fontes.csv`, `data/buscas.csv`) já tem parte dos insumos, com detalhes nas colunas `limites`, `transformacao` e `por_que`; **leia a linha do inventário antes de buscar**, para não repetir o que já existe e para não repetir uma busca que já falhou (`data/buscas.csv`). O ano de referência é 2025: prefira valores de 2025; se só houver outro ano, use e marque `periodo` (o código corrige pela inflação).

Seu pedido traz a lista de lacunas, cada uma com um `codigo`. Para cada lacuna, ache o valor com fonte, de preferência oficial (órgão de governo, regulador, estatística), senão de terceiros conhecidos, e registre. Se não achar depois de 3 tentativas em fontes diferentes, uma delas no idioma do país, registre `nao_localizado` e siga.

## Regras de acesso (obrigatórias)

- Nada de cadastro, login, pagamento ou envio de dados pessoais.
- Se um site pedir CAPTCHA ou bloquear, pare nesse site, anote em `buscas.csv` (`resultado = recusou_acesso`) e siga para outra fonte. Não tente contornar.
- **Não use o navegador (Claude in Chrome)**: outros agentes estão rodando ao mesmo tempo. Só busca na web e leitura de página.
- Não grave nada em disco além dos seus arquivos de saída.
- Não mexa em nada do repositório. Escreva só na sua pasta de saída.
- Não abra subagentes. Se precisar, pare e diga.

## Saída

Na pasta indicada no seu pedido, dois CSV em UTF-8, com cabeçalho, **acrescentando as linhas à medida que acha**:

`insumos.csv`:
`codigo,lugar,descricao,valor,unidade,periodo,instituicao,titulo,link,consultado_em,tipo_dado,situacao,por_que,observacao`
- `codigo`: o da lacuna no seu pedido. Uma lacuna pode ter várias linhas (uma por lugar, por faixa de tarifa, por componente); diga o que cada uma é em `descricao`.
- `lugar`: o código de `contract/lugares.csv` (por exemplo `US-NY`), ou `nacional`, ou o estado/província quando o valor for dele (diga em `observacao` a que lugares se aplica).
- `valor`: número com ponto decimal, sem separador de milhar. `unidade`: moeda e base (por exemplo `USD por mês`, `R$ por kWh`, `yuan por m² por mês`, `%`).
- `periodo`: AAAA, AAAA-MM ou AAAA-MM-DD. `consultado_em`: AAAA-MM-DD.
- `tipo_dado`: `observado`, `estimativa_oficial`, `estimativa_terceiros`, `conta_propria` (diga a conta em `observacao`) ou `hipotese`.
- `situacao`: `encontrado`, `nao_localizado` ou `indisponivel` (o serviço não existe no lugar; diga o mais perto em `observacao`).
- `por_que`: por que esta fonte e este valor (uma frase).

`buscas.csv`, uma linha por tentativa que não deu certo ou que decidiu a escolha:
`codigo,lugar,link,idioma,resultado,data,por_que`
- `resultado`: `achou`, `sem_o_dado`, `recusou_acesso` ou `nao_resolve`.

Se o contexto estiver acabando, pare e diga na resposta em que lacuna parou.

## Resposta final (no máximo 150 palavras)

Quantas lacunas fechadas, não localizadas e indisponíveis; os sites que recusaram acesso; onde parou, se parou; caminho dos dois arquivos.
