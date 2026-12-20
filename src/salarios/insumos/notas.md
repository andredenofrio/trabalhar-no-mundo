# Notas da tarefa 1.1.3 (insumos de salários e horas)

12/11/2026. Criado no rascunho da sessão e copiado para `src/salarios/insumos/` às 19:30 do mesmo dia, sem mudança no conteúdo. Nada aqui foi gravado em `data/`.

## O que há nesta pasta

- `impostos.md`: regras de imposto e contribuição do trabalhador por país e lugar, com `fonte_id` em cada número.
- `trabalhadores.csv`: trabalhadores por família de referência, três medidas nos EUA, uma aproximação por UF no Brasil e a média de todos os domicílios urbanos em duas cidades chinesas.
- `salario_br.csv`: rendimento por hora e rendimento de tempo integral no Brasil.
- `fontes.csv` (39 fontes novas) e `buscas.csv` (71 tentativas).
- `brutos/`: recortes CSV das tabelas da ACS, respostas da API do SIDRA (JSON), duas planilhas do IBGE (.xls) e páginas HTML das fontes de imposto.
- `scripts/`: as contas (`acs_trabalhadores.py`, `acs_b23008.py`, `censo2010_tempo_integral.py`, `gera_csv.py`) e utilitários de leitura.

## Decisões de método em aberto (não decidi nenhuma)

### Trabalhadores por família

1. **Qual medida nos EUA.** Há três em `trabalhadores.csv`:
   - B23007: cônjuges ocupados na semana da pesquisa, nos casais com filhos menores de 18 (1,53 a 1,75). É a mais perto de "quantos dos 2 adultos trabalham".
   - B23009: todos os que trabalharam no ano na família (1,83 a 1,98). Inclui filhos mais velhos e parentes.
   - B23008: pais na força de trabalho por criança menor de 6 anos (1,57 a 1,80). É o único corte por idade, mas conta desempregados e é média por criança.
2. **Número fracionário ou inteiro.** A família de referência pede o número "observado". Usar 1,67 trabalhadores (média) ou arredondar para 1 ou 2? Uma alternativa é a mistura: parte das famílias com 2 e parte com 1 (as partes estão no `como_calculado`).
3. **Brasil sem dado por família.** O SIDRA não tem tabela de ocupados por família ou domicílio (procurei em todas as tabelas do Censo 2022 e da PNAD Contínua). A aproximação usada soma o nível de ocupação de homens e de mulheres de 25 a 54 anos que moram com criança de até 6 anos, por UF (Estatísticas de Gênero, 2022). Ela não é de casais. A medida exata sairia dos microdados da PNAD Contínua (casais com filho pequeno, por capital e UF), mas isso pede baixar um arquivo grande; **depende do OK do André**.
4. **China sem corte por tipo de família.** Os anuários dão ocupados por domicílio urbano de todos os tipos: 1,05 em Xangai (2024) e 1,50 em Zhengzhou (2023, conta própria). Os dois números não são comparáveis entre si nem com os EUA: Xangai tem muitos domicílios de aposentados, e o título da linha de Zhengzhou ("从事主要行业") não diz "就业人口". Hangzhou, Hengshui e o rural chinês ficaram sem dado.

### Impostos

5. **Situação de declaração nos EUA.** Casal declarando junto, com 1 ou 2 rendas conforme a decisão 1; variante de 1 adulto como solteiro (não como chefe de família, porque a variante não tem filhos).
6. **Créditos reembolsáveis: imposto ou transferência?** O crédito federal por filho tem parte reembolsável (até US$ 1.700 por filho); o de Minnesota (US$ 1.750) é todo reembolsável; o de Nova York também. O PRD manda transferências em dinheiro (EITC) para linha separada. Falta decidir se esses créditos entram como redução de imposto ou como transferência.
7. **Deduções novas de hora extra e gorjeta (EUA, 2025).** Só valem para quem recebe esses valores. Proposta a decidir: ignorar no resultado principal.
8. **Nova York: qual imposto aplicar.** O salário de US-NY é a mediana da região metropolitana (22 condados em NY, NJ e PA). Aplicar estado e cidade de Nova York a todos? Só estado de Nova York? A cidade é o caso mais caro; Nova Jersey tem outro imposto (não levantado).
9. **China: o 住房公积金 é desconto ou poupança?** O dinheiro vai para uma conta do próprio trabalhador, que pode sacar para comprar, financiar ou alugar casa. Tratar como desconto do salário líquido ou como poupança que paga a moradia (o que conversa com os três caminhos da E40)? E qual taxa: o piso de 5% ou a taxa mais comum?
10. **China: quais deduções especiais.** As de filhos (4.000 元 por mês) cabem na família de referência. A de aluguel ou a de juros depende do caminho de moradia (E40). A de sustento de pais depende de haver avós com 60 anos ou mais, que a família de referência não define. Também falta decidir como os pais dividem as deduções (100% para um ou 50% para cada), o que muda o imposto quando as rendas são diferentes.
11. **China: bônus anual.** O salário médio chinês inclui o bônus de fim de ano; a lei deixa tributá-lo à parte pela tabela mensal até 31/12/2027 (公告 2023年第30号 do 财政部 e 税务总局; vi o texto só na busca, **não abri a fonte oficial**). Tributar tudo junto ou separar o bônus?
12. **China: bases que mudam em julho.** O "ano" da seguridade e do 公积金 vai de julho a junho. Para 2025, usar a base de julho de 2025 o ano todo, ou média com a do semestre anterior (que não levantei)?
13. **Brasil: quem declara os dependentes e qual desconto.** Os dois filhos só podem ser dependentes de um dos pais. A base mensal usa o maior entre (INSS + dependentes) e o desconto simplificado; falta confirmar a redação legal.
14. **Brasil: 13º salário e férias.** O rendimento "habitual" da PNAD não inclui o 13º nem o terço de férias. Somar ou não, e como tributar (o 13º tem tributação própria; **não verifiquei**).

### Salário de tempo integral no Brasil

15. **Não existe dado atual de tempo integral por município.** O Censo 2022 não publicou rendimento por horas trabalhadas, e a PNAD Contínua não publica rendimento por grupo de horas no SIDRA. O único corte de 40 horas ou mais por município é o Censo 2010 (tabela 3557). Ali, a média de quem trabalha 40 horas ou mais fica acima da média de todos os ocupados: 5,8% em São Paulo, 2,4% em Capivari, 6,8% em Belo Horizonte, 13,1% em Itacoatiara e 10,4% em Bom Jardim. Opções:
    - (a) aplicar a razão de 2010 aos valores de 2022 e 2025 (hipótese de que a razão se manteve);
    - (b) usar o rendimento por hora oficial (Síntese 2025 para as capitais em 2024; ODS 8.5.1 por UF em 2025), que já divide pelo próprio tempo de trabalho, em vez de mensal dividido por horas;
    - (c) microdados da PNAD Contínua (capitais e UFs), com o OK do André para baixar.
16. **Duas séries oficiais de rendimento por hora não batem.** Para 2024, a tabela 9455 (ODS 8.5.1, 15 anos ou mais) dá valores 3% a 6% abaixo da Síntese 2025 (14 anos ou mais, reais médios de 2024): Brasil 18,5 contra 19,27; SP 21,7 contra 22,96; AM 14,0 contra 14,37. A 9455 diz "real", mas a base do deflator está nas notas da tabela, que não abriram (bloqueio de robô do SIDRA no terminal). De 2024 para 2025, a 9455 sobe 10% no Brasil e 20% no Amazonas, salto que merece conferência.
17. **Rendimento por hora usa horas habituais**, não as efetivas que o PRD pede. Para BH, SP e as UFs, `salario_br.csv` traz as horas habituais e efetivas de 2025 (tabela 10369) ao lado do rendimento mensal, para a conta pelo método do PRD.

## O que depende do André

- **Indiana (US-RURAL):** o site do governo (in.gov, secure.in.gov, forms.in.gov) não abriu no terminal nem no Chrome. Faltam a alíquota estadual de 2025, as isenções por pessoa e por filho e a alíquota do condado de Fountain. Pista não verificada: a busca na web citou uma calculadora de terceiros (calcuris.com) com uma alíquota para Fountain County; a página não abriu, então nenhum número entrou aqui nem em `impostos.md`. O documento oficial é a tabela "2025 Indiana County Income Tax Rates and County Codes" do Departamento de Receita de Indiana (PDF, forms.in.gov, id 16902).
- **上海公积金 (shgjj.com) e 衡水市住房公积金中心 (hszfgjj.org.cn):** não carregaram no terminal nem no Chrome. Faltam a taxa e o piso do fundo em Xangai e tudo de Hengshui. A busca na web apontou um aviso de Hengshui de 27/06/2025 sobre a base de 2025, citado numa reportagem do Sina (finance.sina.cn, 01/07/2025) que não abri; nenhum número entrou.
- **Seguridade em Henan, Zhejiang e Hebei:** os sites de recursos humanos de Henan (403) e Hebei (sem conexão) recusaram o terminal; o de Zhejiang abriu, mas não achei o aviso de 2025. Faltam a taxa de desemprego e as bases.
- **Microdados da PNAD Contínua** (decisões 3 e 15): baixar só com o OK dele.
- **Decisões de método 1 a 17** acima.

## PDFs lidos e não guardados

| Arquivo | Origem | Tamanho |
|---|---|---|
| `i1040s8.pdf` (2025 Instructions for Schedule 8812) | https://www.irs.gov/pub/irs-pdf/i1040s8.pdf | 232.376 bytes |
| `p15--2025.pdf` (Publication 15, 2025) | https://www.irs.gov/pub/irs-prior/p15--2025.pdf | 1.638.723 bytes |

Os dois foram baixados pelo terminal para leitura e apagados em seguida. Também li e apaguei duas imagens: a tabela de alíquotas anexada à lei chinesa (cn-chinatax-iit-law, 86.102 bytes) e a tabela 5-1 do anuário de Zhengzhou (cn-zz-tjnj-2024-0501, 228.109 bytes).

## Outros registros

- **Chrome:** abri duas abas minhas (Minnesota; tentativas em Indiana, Xangai e Hengshui) e fechei as duas. Outras abas do grupo, abertas por outra sessão (Chevrolet, Uber, Lyft, Edmunds), não foram tocadas. A página de Minnesota deu CAPTCHA no terminal e foi lida no Chrome, sem resolver CAPTCHA nenhum.
- **Arquivos grandes:** os arquivos-resumo completos da ACS (cerca de 450 MB) e os zips do IBGE foram apagados depois da extração; em `brutos/` ficaram só os recortes dos lugares e as duas planilhas usadas.
- **Fonte já existente:** a página de tabelas do IRPF da Receita é a fonte `br-rfb-irpf-2025` do inventário; guardei uma cópia nova em `brutos/rfb_tabelas_irpf_2025.html` (o inventário não tinha arquivo local).
- **Texas:** a ausência de imposto de renda estadual veio do pedido; não abri fonte oficial que a confirme.
- **ACS 2021-2025 de 5 anos** ainda não saiu (a pasta dá 404); por isso Fountain County usa 2020-2024.
- **Margens de erro da ACS:** não calculei a margem das médias; os recortes em `brutos/` têm as margens de cada célula.
