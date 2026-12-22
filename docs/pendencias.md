# O que falta fazer

Lista de 21/12/2026, para quem quiser continuar. Nada aqui impede de usar o estudo como está. Quem pegar um item pode avisar nas [conversas do projeto](https://github.com/andredenofrio/trabalhar-no-mundo/issues), para duas pessoas não fazerem a mesma coisa. Para escrever lá, é preciso ter uma conta gratuita no GitHub.

## Por onde começar

- **Tem uma tarde e mora em Palhoça ou perto:** a pesquisa de campo, logo abaixo.
- **Trabalha com estatística ou economia:** a revisão de fora.
- **Escreve, desenha ou dá curso:** o fim do questionário.
- **Programa:** o transporte em três modos.

## O mais importante

### O fim do questionário

Os EUA têm o menor número em horas em quase todas as combinações, e a pessoa pode sair do questionário achando que "lá é melhor". O desafio é terminar com reconhecimento do que já foi conquistado aqui e com a pergunta "por que não temos isso?", sem esconder número nenhum. Os caminhos já pensados estão em [proposito.md](proposito.md), na seção do desafio.

### O custo de vida dos EUA pode estar baixo demais

É a diferença que mais ameaça as conclusões. O orçamento do MIT para Fort Worth dá US$ 6.294 por mês sem creche, e o deste estudo dá US$ 4.514. Quase toda a distância vem de duas linhas:

- **Transporte:** o estudo conta o ônibus, e em Fort Worth só 0,4% de quem trabalha fora de casa usa transporte público.
- **Comida:** o estudo usa a dieta saudável mais barata, igual nos três países. O plano de comida mais barato do governo dos EUA custa mais que o dobro.

A comparação completa está em [pesquisas/estudos-academicos.md](pesquisas/estudos-academicos.md).

### Transporte em três modos

A saída já escolhida para o problema acima: ônibus, carro com prestação e carro já pago, com o mesmo modo nas 18 cidades, como hoje se escolhe a casa. O André aprovou o caminho em 21/12/2026. Falta dado:

- seguro e taxas do carro no ano, em 17 lugares;
- consumo e manutenção no Brasil e na China;
- gasolina em Zhengzhou e em Hengshui.

Falta decidir se o modo entra também no questionário e no resultado principal, e o que fazer com a moto em Itacoatiara e a bicicleta elétrica na China.

### Revisão de fora

Ninguém de fora do projeto revisou o método ainda. Até isso acontecer, o estudo não se chama de científico. Quem fez o projeto pensa no ILAESE, instituto de estudos próximo do PSTU, pela experiência com estatística. O que mais precisa de olhar de fora:

- a comparação entre a média de salário da China e o salário do meio no Brasil e nos EUA;
- as regras de imposto da China, de Minnesota e da Pensilvânia, relidas só dentro do projeto;
- o custo de vida dos EUA, acima.

## Pesquisa de campo

**Preços de supermercado em Palhoça.** Hoje vêm da internet. A ideia é que moradores confiram na loja: três supermercados, a marca mais barata de cada item, o preço sem promoção, a data e a foto da etiqueta. A lista dos alimentos está pronta em [pesquisa-de-campo-palhoca.md](pesquisa-de-campo-palhoca.md). Falta a de higiene, limpeza e roupa, e falta decidir que preço entra quando as lojas diferem: a sugestão é o do meio dos três.

**Preços de promoção.** Em 108 itens do Brasil, de roupa a eletrodoméstico, o preço é o de promoção, visto em 12 de novembro de 2026. Eles precisam de nova coleta em época comum. O preço de tabela está anotado na coluna `observacao` de `data/precos_cesta.csv`.

## Dados que faltam

| O quê | Por que importa | Onde parou |
|---|---|---|
| Aluguel em Hangzhou, Lishui, Zhengzhou, Hengshui e Tancheng | Essas cidades entram com a casa financiada, e a comparação do aluguel fica torta | Não foi achado |
| Aluguel e preço da casa em Itacoatiara e Bom Jardim, e aluguel em Capivari | Hoje são de cidades maiores, e as horas devem sair altas | Há poucos anúncios nessas cidades |
| Salário das empresas privadas de Lishui | O usado é o da província inteira e pode estar alto | O anuário da cidade recusou o acesso |
| Tempo até o trabalho em Lishui, Hengshui e Tancheng | A página mostra "sem dado" | O relatório chinês só cobre cidades grandes |
| Creche em Butler | O valor é provisório, do MIT | A base certa é a de preços de creche do [Departamento do Trabalho dos EUA](https://www.dol.gov/agencies/wb/topics/featured-childcare), a NDCP de 2022, no condado de código 42019. O arquivo tem 92 MB |
| Salário digno publicado para Palhoça | Serve para conferir a conta da cidade | O relatório do método Anker para Santa Catarina pede cadastro |
| Tomate de Capivari, fralda na China e corte de cabelo em Hangzhou | Três preços que parecem estranhos | Conferir a fonte |

## Contas para rever

- **Atualizar para 2026.** Tudo é de 2025. Desde janeiro de 2026, quem ganha até R$ 5 mil não paga imposto de renda ([Lei 15.270/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm)), o que melhora a conta do Brasil. Preços, salários e impostos precisam mudar juntos.
- **Moradia pelo Minha Casa, Minha Vida.** A conta usa juros de mercado: 12% ao ano mais a TR, a taxa que corrige o saldo da dívida. Muita família caberia no programa e pagaria menos. Falta decidir se a conta principal muda.
- **O que o imposto já paga.** Mostrar, ao lado da conta, quantas horas a mais seriam precisas se a família pagasse a saúde e a escola públicas pelo custo delas. É uma ideia do André, ainda sem desenho aprovado.
- **Seguro de saúde das crianças na China.** É pago à parte e não está na conta. Em Pequim, custou 405 yuans por criança em 2025 ([Diário de Pequim](https://news.bjd.com.cn/2024/12/28/11017879.shtml)). Com esse valor nas seis cidades, cada adulto trabalharia de 0,5 a 1,6 hora a mais por mês. Falta decidir se entra.
- **Imposto predial em Nova York.** O formulário do estado aceita abater esse imposto, e a conta não abate. O efeito medido é de até US$ 36 por mês na mão.
- **Crianças de outras idades.** O questionário só monta casas com crianças de 0 a 2 e de 6 a 11 anos.
- **Quem trabalha sem carteira e o que acontece na demissão.** Os dados já levantados estão em [pesquisas/direitos-trabalhistas.md](pesquisas/direitos-trabalhistas.md).
- **A comparação com as pesquisas acadêmicas.** Foi feita antes das últimas correções no salário do Brasil. Falta refazer a classificação de cada conclusão com os números de hoje.
- **A metodologia de salário digno da OIT.** Falta confirmar se ela foi publicada e comparar com a deste estudo.

## Ideias maiores

- **Quantas horas de trabalho saem do Brasil por ano.** A conta pode sair de uma base pública de comércio. O caminho, a melhor crítica e a ideia de uma série de vídeos estão em [troca-desigual.md](troca-desigual.md).
- **Os números de Palhoça na luta da cidade.** Separar o que depende da prefeitura e da Câmara do que depende do estado e do governo federal. O começo está em [alavancas.md](alavancas.md).
- **Outras cidades e países**, com o mesmo método.

## No site

- **Testar em celular de verdade, no Firefox e no Safari.** Os testes usaram só o Chromium, a base do Chrome. Falta também testar com leitor de tela.
- **Aproveitar a tela larga** no questionário e no método, como a página das horas já faz.
- **O "i" de cada número** também no questionário, no lugar do link para o método.
- **O envio das respostas do questionário.** Está desligado, porque o banco gratuito para depois de uma semana sem uso e ninguém cuida dele. Para religar, siga o [guia](continuar.md). Antes, vale consertar um ponto: a página mostrava a média exata das respostas, e quem consultava antes e depois de uma resposta nova conseguia descobrir os pesos dela, embora sem saber de quem eram.
