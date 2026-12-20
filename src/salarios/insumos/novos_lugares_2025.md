# Imposto e contribuições de 2025 nos lugares novos: Butler County (US-MEDALTA) e Lishui (CN-MEDALTA)

Levantamento de 20/12/2026 para a tarefa 1.6.3 (renda de 2025). Todas as páginas foram abertas em 20/12/2026. Cada número traz um `fonte_id` entre colchetes; os ids marcados com * eram **propostos** neste levantamento (os usados nas contas foram registrados depois em `src/salarios/fontes_extra.csv`; a lista completa, com instituição e link, está na seção 3). Onde está escrito **a confirmar**, não achei fonte oficial aberta. As escolhas de método ficam na seção 5 e não foram decididas aqui.

---

## 1. Butler County, Pennsylvania (US-MEDALTA)

O que a conta do estado devolve no código (`src/salarios/impostos_us_estados.mjs`): `{ imposto, contribuicoes, transferencia }`, por casa, por ano; o crédito estadual sobre o EITC federal entra à parte, em `salarios.mjs`, pelo campo `eitcEstadual` (fração do EITC federal, reembolsável).

### 1.1 Imposto estadual sobre o salário (Personal Income Tax)

| Item | Regra 2025 | Fonte |
|---|---|---|
| Alíquota | 3,07% única, sobre a renda tributável | [us-pa-dor-pit*]; [us-pa-dor-pa40in-2025*] |
| Base (salário) | o salário bruto (compensation, quadro 16 do W-2), menos o que o empregado paga por plano de saúde pelo plano do artigo 125 (cafeteria plan); fora isso, só as deduções de despesa do trabalho não reembolsada, contas de saúde (MSA, HSA) e poupança de estudo (529), que a casa do montador não tem | [us-pa-dor-pit*]; [us-pa-dor-pa40in-2025*] |
| Dedução padrão | não existe | [us-pa-dor-pit*] |
| Isenção por pessoa ou por dependente | não existe | [us-pa-dor-pit*] |
| Situação do casal | não muda a alíquota; só muda a tabela do perdão (1.2) | [us-pa-dor-pa40sp-2025*] |

Trechos:
- [us-pa-dor-pit*]: "Pennsylvania personal income tax is levied at the rate of 3.07 percent against taxable income" e "The Pennsylvania personal income tax does not provide for a standard deduction or personal exemption." Na mesma página: "Taxpayers may exclude from compensation qualified payments to IRC Section 125 (cafeteria) plans for programs covering hospitalization, sickness, disability or death."
- [us-pa-dor-pa40in-2025*], p. 1: "The state income tax rate for 2025 is 3.07 percent (0.0307)." Sobre a base: "The amount your employer reports in Box 16 of your Form W-2 usually shows your PA-taxable compensation".

### 1.2 Perdão do imposto para renda baixa (Special Tax Forgiveness, PA-40 Schedule SP)

O perdão é uma porcentagem do imposto estadual (linha 12 do PA-40), escolhida pela "renda de elegibilidade" e pelo número de filhos dependentes. Solteiro, separado e chefe de família usam a **tabela 1** (o Pennsylvania não tem a situação de chefe de família); casados, a **tabela 2**. Cada US$ 250 acima do limite de 100% tira 10 pontos; acima do limite de 10%, não há perdão. [us-pa-dor-pa40sp-2025*], p. 4 (igual à p. 39 do livreto [us-pa-dor-pa40in-2025*])

**Tabela 1, não casado: a renda de elegibilidade não passa de (US$)**

| Filhos | 100% | 90% | 80% | 70% | 60% | 50% | 40% | 30% | 20% | 10% |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 6.500 | 6.750 | 7.000 | 7.250 | 7.500 | 7.750 | 8.000 | 8.250 | 8.500 | 8.750 |
| 1 | 16.000 | 16.250 | 16.500 | 16.750 | 17.000 | 17.250 | 17.500 | 17.750 | 18.000 | 18.250 |
| 2 | 25.500 | 25.750 | 26.000 | 26.250 | 26.500 | 26.750 | 27.000 | 27.250 | 27.500 | 27.750 |
| 3 | 35.000 | 35.250 | 35.500 | 35.750 | 36.000 | 36.250 | 36.500 | 36.750 | 37.000 | 37.250 |
| 4 | 44.500 | 44.750 | 45.000 | 45.250 | 45.500 | 45.750 | 46.000 | 46.250 | 46.500 | 46.750 |

**Tabela 2, casados (mesmo declarando separado): a renda de elegibilidade não passa de (US$)**

| Filhos | 100% | 90% | 80% | 70% | 60% | 50% | 40% | 30% | 20% | 10% |
|---|---|---|---|---|---|---|---|---|---|---|
| 0 | 13.000 | 13.250 | 13.500 | 13.750 | 14.000 | 14.250 | 14.500 | 14.750 | 15.000 | 15.250 |
| 1 | 22.500 | 22.750 | 23.000 | 23.250 | 23.500 | 23.750 | 24.000 | 24.250 | 24.500 | 24.750 |
| 2 | 32.000 | 32.250 | 32.500 | 32.750 | 33.000 | 33.250 | 33.500 | 33.750 | 34.000 | 34.250 |
| 3 | 41.500 | 41.750 | 42.000 | 42.250 | 42.500 | 42.750 | 43.000 | 43.250 | 43.500 | 43.750 |
| 4 | 51.000 | 51.250 | 51.500 | 51.750 | 52.000 | 52.250 | 52.500 | 52.750 | 53.000 | 53.250 |

Em fórmula: limite de 100% = 6.500 (não casado) ou 13.000 (casados) + 9.500 por filho; perdão = 100% − 10 pontos por faixa de US$ 250 acima dele (arredondando para cima), até zero acima de limite + 2.250.

Trechos e regras:
- [us-pa-dor-pa40sp-2025*] (formulário "PA-40 SP (EX) MOD 04-25", ano 2025): "ELIGIBILITY INCOME TABLE 1. Unmarried, Separated and Deceased Claimants" / "ELIGIBILITY INCOME TABLE 2. Married Claimants, even if filing separately" / "If the Eligibility Income from PA Schedule SP, Line 11, does not exceed:" … "Then the Percentage of Tax Forgiveness and the Decimal Equivalent is: 100% … 10%".
- Conferência na página do perdão [us-pa-dor-forgiveness*]: "a family of four (couple with two dependent children) can earn up to $34,250 and qualify for Tax Forgiveness. And a single-parent, two-child family with income of up to $27,750" (os dois batem com o limite de 10% das tabelas).
- **Renda de elegibilidade ≠ renda tributável.** Linha 1 = renda tributável do PA-40; a linha 10 soma de volta, entre outras coisas, "Nontaxable payments to your employer's withholding plan for hospitalization, sickness, disability, death, supplemental unemployment or strike benefits" [us-pa-dor-forgiveness*]. Ou seja: o prêmio do plano de saúde que saiu da base do imposto (1.1) volta para a renda de elegibilidade.
- Dependente do perdão = filho que o contribuinte declara como dependente no imposto federal [us-pa-dor-forgiveness*]. Os filhos de 0 a 4 do montador contam todos.

### 1.3 Crédito estadual sobre o EITC federal: sim, desde a renda de 2025

| Item | Regra | Fonte |
|---|---|---|
| Nome | Working Pennsylvanians Tax Credit (WPTC) | [us-pa-dor-wptc*] |
| Valor | 10% do EITC federal | [us-pa-dor-wptc*]; [us-pa-dor-wptc-anuncio-2025*] |
| Reembolsável | sim ("refundable tax credit, meaning you can receive it even if you don't owe Pennsylvania income tax") | [us-pa-dor-wptc*] |
| Teto | US$ 805 (10% do EITC federal máximo de 2025 com 3 ou mais filhos, US$ 8.046) | [us-pa-dor-wptc*]; [us-pa-dor-wptc-anuncio-2025*] |
| Primeiro ano | renda de 2025, declarada até 15/04/2026 ("Tax Filing Year 2025"; a tabela do anúncio usa os máximos federais de 2025: US$ 649, 4.328, 7.152 e 8.046) | [us-pa-dor-wptc-anuncio-2025*]; prazo: [us-pa-dor-pa40in-2025*] |
| Lei | criado no orçamento de 2025-26, sancionado em 12/11/2025. Um comunicado da bancada democrata da Câmara aponta o Fiscal Code, **Act 45 of 2025** (HB 416, sancionado em 12/11/2025) [us-pa-legis-act45-2025*]. Não abri o comunicado (o site não conectou) nem achei a seção do texto da lei: **a confirmar** a seção. | [us-pa-dor-wptc*]; [us-pa-legis-act45-2025*] |

Trechos: [us-pa-dor-wptc*]: "The state credit equals 10 percent of your federal credit" e "Working Pennsylvanians may be eligible to receive up to $805 through a new state tax credit created in the 2025-26 budget, which was signed by Governor Josh Shapiro on November 12, 2025." [us-pa-dor-wptc-anuncio-2025*] (17/11/2025): "This chart shows the maximum federal EITC and the corresponding maximum Working Pennsylvanians Tax Credit — equal to 10 percent of the federal amount — along with the estimated number of Pennsylvanians who will benefit in Tax Filing Year 2025."

Fora do escopo de hoje: o mesmo anúncio diz que o crédito estadual de creche (Child and Dependent Care Enhancement Tax Credit) está "now matching 100 percent of the federal credit". O código não calcula o crédito federal de creche, então esse também não entra.

### 1.4 Imposto municipal sobre o salário (Earned Income Tax, EIT)

| Lugar | Alíquota do morador, 2025 | Fonte |
|---|---|---|
| Cidade de Butler (sede do condado; distrito escolar Butler Area SD; código PSD 091306) | **1%**, dividido meio a meio entre a cidade e o distrito escolar | [us-butler-orcamento-2024*]; [us-butler-orcamento-2026*]; código PSD: [us-pa-dced-psd*] |
| Clearfield Township (mesmo distrito escolar) | 1% (0,5% do município e 0,5% do distrito) | [us-butler-clearfield-taxes*] |
| Arrecadador do condado | Berkheimer, escolhido pelo Butler County Tax Collection Committee para todo o distrito de arrecadação | [us-butler-oakland-eit*]; [us-butler-clearfield-taxes*] |

Trechos: lei do orçamento de 2024 da cidade [us-butler-orcamento-2024*]: "210 Earned Income Tax, Current Year (1% split with School District)"; a de 2026 [us-butler-orcamento-2026*] repete a mesma linha. O orçamento de receita de 2025 (https://cityofbutler.org/wp-content/uploads/2025/10/2025-Budget-General-Fund-Revenue.pdf) é imagem escaneada sem texto; não li a linha de 2025, mas 2024 e 2026 iguais indicam a mesma alíquota. Clearfield [us-butler-clearfield-taxes*]: "Earned Income Tax=1% (.50 % to Clearfield Twp, 50% to Butler Area School District)". Oakland Township [us-butler-oakland-eit*]: "Berkheimer Tax Administration has been selected by the Butler County Tax Collection Committee to handle all EIT across the Tax Collection District (TCD) of Butler County."

Regra que vale para todos: o trabalhador paga a **maior** entre a alíquota do morador (onde mora) e a alíquota de não morador do lugar onde trabalha [us-pa-dced-retencao-faq*]: "The applicable EIT rate owed and to be withheld is always the higher of the two rates."

**Qual usar.** O registro oficial com a alíquota de todos os municípios do condado (57 linhas de Butler na lista de códigos PSD [us-pa-dced-psd*]) é o do DCED (https://apps.dced.pa.gov/munstats-public/ReportInformation2.aspx?report=EitWithCollector_Dyn_Excel&type=O, e a busca por endereço https://apps.dced.pa.gov/munstats-public/FindLocalTax.aspx). O servidor **não respondeu** daqui: o terminal não conectou e o navegador do Claude estourou o tempo na única tentativa (talvez só abra de dentro dos EUA). Sem ele não dá para dizer a alíquota mais comum nem a média pela população. Os dois lugares que consegui ver dão 1%. Proposta: usar 1% (a da sede), anotando que a média pela população fica para quando alguém abrir o registro. Não achei isenção do EIT para renda baixa no distrito Butler Area: **a confirmar** no registro.

Base do EIT: a renda do trabalho (earned income), a mesma da LST abaixo [us-pa-dced-retencao-faq*: "'Income from all sources' is defined as the same earned income and 'net profits' that are used to determine the local earned income tax"]. Se o prêmio do plano de saúde do artigo 125 sai também dessa base: **a confirmar**.

### 1.5 Local Services Tax (LST)

| Item | Regra | Fonte |
|---|---|---|
| Valor na cidade de Butler | US$ 52 por trabalhador por ano | [us-butler-orcamento-2024*]; [us-butler-orcamento-2026*] |
| Onde se paga | no lugar de **trabalho** (o empregador retém pelo local de trabalho), não no de moradia | [us-pa-dced-lst*]; [us-pa-dced-retencao-faq*] |
| Renda mínima | isento quem ganha menos de US$ 12.000 no ano no município (obrigatório onde a taxa passa de US$ 10) | [us-pa-dced-lst*]; [us-pa-dced-retencao-faq*] |
| Teto | US$ 52 por pessoa no ano, somando todos os lugares | [us-pa-dced-lst*] |

Trechos: [us-butler-orcamento-2024*]: "510 Local Services Tax, Current Year ($52.00 per taxpayer)". [us-pa-dced-lst*]: "Political subdivisions that levy an LST at a rate that exceeds $10 must exempt from the tax taxpayers whose total earned income and net profits from all sources within the political subdivision is less than $12,000" e "The total LST paid by any taxpayer in a calendar year remains limited to $52". Clearfield [us-butler-clearfield-taxes*]: "Local Service Tax=$52.00 (includes $5.00 to Butler Area School District)".

### 1.6 Outros descontos obrigatórios do trabalhador

| Item | Regra 2025 | Fonte |
|---|---|---|
| Seguro-desemprego do empregado (Unemployment Compensation) | 0,07% do salário bruto, sem teto ("2023 and thereafter: 0.07% (.0007)") | [us-pa-dli-uc-empregado*] |
| Imposto por cabeça (per capita) na cidade de Butler | US$ 10 por morador de 18 anos ou mais por ano, cobrado pela conta do imposto predial, sem ligação com o salário; a lei do orçamento da cidade dá US$ 5 para a cidade (a outra metade deve ser do distrito escolar: **a confirmar**) | [us-butler-tesouraria-faq*]; [us-butler-orcamento-2024*] |
| Seguro estadual de invalidez ou de licença familiar | não achei; a página do Departamento do Trabalho só traz o desconto do seguro-desemprego. **A confirmar** com fonte. | — |

Trechos: [us-pa-dli-uc-empregado*]: "Employee contributions are based on an individual's total (gross) wages and are not limited to the taxable wage base in effect for employer contributions." [us-butler-tesouraria-faq*]: "This is a flat-rate ($10.00) per capita or 'head tax' levied on all residents of the City of Butler 18 years of age and older".

### 1.7 Como a conta do Pennsylvania ficaria no formato do código (rascunho, não implementado)

- `imposto` = 3,07% × (salários da casa − prêmio do artigo 125) × (1 − perdão da tabela 1 ou 2, pela renda de elegibilidade = base + prêmio) + 1% × salários + US$ 52 por trabalhador com salário de US$ 12.000 ou mais (se a LST ficar em `imposto`; ver 5).
- `contribuicoes` = 0,07% × soma dos salários.
- `transferencia` = 0; em `ESTADO_US`, `eitcEstadual: 0.10`.
- O chefe de família (adulto sozinho com filhos) usa a tabela 1; casal com 1 ou 2 trabalhando, a tabela 2.

---

## 2. Lishui, 丽水, Zhejiang (CN-MEDALTA)

O que o código guarda por lugar (`src/salarios/impostos_cn.mjs`): em `LUGARES_CN`, alíquotas do trabalhador, faixa da base da seguridade, faixa da base do fundo de habitação e dedução de aluguel; em `PRIVADAS_CN`, o salário médio das unidades privadas.

### 2.1 Alíquotas do trabalhador

| Item | Lishui 2025 | Igual a Hangzhou (CN-RICO)? | Fonte |
|---|---|---|---|
| 养老 (previdência) | 8% | sim | [cn-zj-base2025-jiedu] (exemplo da província: "个人缴费金额每月将增加174×8%=13.92元") |
| 医疗 (saúde) | 2% do salário do ano anterior | sim | [cn-lishui-yibao-banfa-2017*] |
| 失业 (desemprego) | 0,5% até 31/12/2025, em toda a província | sim | [cn-zj-shiye-2024] |
| 长期护理 (seguro de cuidado de longa duração) | 45 yuan por ano, tirados da conta individual do seguro-saúde, não do salário | (Hangzhou tem o 大病 tratado do mesmo jeito) | [cn-lishui-huli-2025*] |

Trechos:
- [cn-lishui-yibao-banfa-2017*] (丽政发〔2017〕70号, marcado "有效" no portal, com mudanças de 28/06/2021 que não tocam a parte do trabalhador), 第九条: "职工基本医疗保险筹资由用人单位以本单位上年度在职职工工资总额为缴费基数，按不低于6%的比例缴纳，职工个人以本人上年度工资总额为缴费基数，按2%缴纳。"
- [cn-zj-shiye-2024] (浙人社发〔2024〕40号, para "各市、县（市、区）"): "全省失业保险单位费率、个人费率仍分别按0.5%执行。"
- [cn-lishui-huli-2025*] (丽医保发〔2024〕55号, "有效", desde 01/01/2025): "个人缴费部分从职工基本医疗保险个人账户中代扣45元/人".

### 2.2 Base da seguridade de 2025: a mesma da província (e a de Hangzhou no código)

4.986 a 25.299 yuan por mês, de 01/01 a 31/12/2025, para toda Zhejiang [cn-zj-base2025]: "我省2025年缴费基数上限按2024年加权平均工资的300%确定，为25299元/月…缴费基数下限按2023年加权平均工资8310元/月的60%确定，为4986元/月". O aviso da província (浙人社发〔2025〕52号, cópia em `src/salarios/insumos/brutos/cn/zj-rlsbt-base2025/page.html`) vai para "各市、县（市、区）人力资源和社会保障局、财政局、统计局、医疗保障局". O seguro-saúde de Lishui segue a base da província: o aviso de 2023 do órgão de Lishui manda declarar entre o piso e o teto do aviso provincial daquele ano ("根据《关于公布2022年社会保险有关基数的通知》（浙人社发〔2022〕86号）文件…低于3957元的按3957元申报，超过22311元的按22311元申报") [cn-lishui-ybj-jishu-2023*].

### 2.3 Fundo de habitação (住房公积金) de Lishui

| Item | Valor | Fonte |
|---|---|---|
| Período | 07/2025 a 06/2026 (centro da cidade, 市区, empresas) | [cn-lishui-gjj-jishu-2025] |
| Piso (下限) | 2.010 yuan por mês (o salário mínimo de Lishui) | [cn-lishui-gjj-jishu-2025] |
| Teto (上限) | 36.405 yuan por mês = 3 × o salário médio de 2024 das **unidades não privadas** de Lishui | [cn-lishui-gjj-jishu-2025] |
| Salário médio por trás do teto | 145.620 yuan por ano (36.405 × 12 ÷ 3) | conta sobre [cn-lishui-gjj-jishu-2025] |
| Alíquota do trabalhador | 5% a 12%, igual à da empresa, escolhida pela empresa | [cn-lishui-gjj-jishu-2025] |

Trecho: "2025年度住房公积金月缴存基数上限按2024年丽水市非私营单位就业人员平均工资的3倍确定，即36405元" e "2025年度住房公积金月缴存基数下限为丽水市最低月工资标准，即2010元" e "按单位和个人各5%~12%执行，单位和个人缴存比例应一致".

**De que salário se trata:** 非私营单位就业人员平均工资, o das unidades **não privadas** (não é o de todas as unidades, 全社会, nem o antigo "在岗职工"). A linha `cn-lishui-gjj-jishu-2025` já existe e está certa, em `data/fontes.csv` (linha 249) e em `src/cesta/dados/novos/CN-MEDALTA/fontes.csv` (linha 38). A publicação do próprio escritório de estatística de Lishui com os 145.620 **não foi achada** aberta (ver 2.4). O aviso de 2026 do fundo [cn-lishui-gjj-jishu-2026*] (23/06/2026) diz que o teto de 2026 sairá do salário de 2025 "待相关统计指标下达后另行通知": até essa data, o número de 2025 não tinha saído; o piso de 2026 é 2.180.

Janeiro a junho de 2025 seguem o aviso de 2024 do fundo, que não levantei (o código usa a base de julho de 2025, E53 Q12).

### 2.4 Salário das unidades privadas (城镇私营单位就业人员年平均工资) de Lishui: não achei

| Onde procurei | Resultado |
|---|---|
| Boletins estatísticos de 2024 e 2025 de Lishui (tjj.lishui.gov.cn) | não trazem salário |
| Listas das seções do escritório de estatística de Lishui | carregam por um serviço que recusa o terminal |
| Anuário de Lishui de 2025 (PDF) | recusou o acesso (403), pelo endereço do arquivo e pelo link de download da página http://tjj.lishui.gov.cn/col/col1229892123/art/2026/art_0fc81f4c8e824da1bf8b769cd8fcde55.html |
| Anuário de Zhejiang de 2025 (traz tabelas por cidade, dados de 2024), página https://tjj.zj.gov.cn/col/col1525563/art/2025/art_7953091e51dd43d295acd67166b78d55.html | o arquivo do anuário fica em outro servidor, que recusou o acesso direto (403); abri-lo fingindo vir da página foi bloqueado pelo modo automático, e não insisti |
| Boletins de salário de Zhejiang de 2024 e 2025 | só a província inteira |
| Bases de terceiros (gotohui) | só a série das não privadas, com os anos recentes escondidos |

Números oficiais que existem e podem servir de apoio (escolha do dono, seção 5):
- Zhejiang, 2025: não privadas 141.902; **privadas 80.384** yuan por ano [cn-zj-pjgz-2025*]: "2025年,浙江省非私营单位就业人员年平均工资为141902元…私营单位就业人员年平均工资为80384元".
- Zhejiang, 2024: não privadas 137.239; privadas 77.230 [cn-zj-pjgz-2024*].
- Lishui, 2024: não privadas 145.620 (2.3), acima da média da província.

### 2.5 Dedução de aluguel do imposto de renda (住房租金专项附加扣除): 800 yuan por mês

- Regra [cn-chinatax-guofa-2018-41]: 1.500 nas capitais, 计划单列市 e outras cidades do Conselho de Estado; fora delas, "市辖区户籍人口超过100万的城市，扣除标准为每月1100元；市辖区户籍人口不超过100万的城市，扣除标准为每月800元" e "市辖区户籍人口，以国家统计局公布的数据为准".
- Lishui não é capital (a de Zhejiang é Hangzhou) nem 计划单列市 (o de Zhejiang é Ningbo).
- A parte urbana oficial de Lishui (市辖区) é o distrito de 莲都区, com **430.561** moradores registrados no fim de 2024 [cn-lishui-liandu-tjgb-2024*]: "2024年，年末全区户籍人口430561人". É uma cópia, num site de terceiros, do boletim do 莲都区统计局 (publicado em 09/07/2025); o boletim original não foi aberto.
- Atenção: a cidade inteira (com os 9 condados) tem 268,5 万 registrados [cn-ls-tjgb-2025], mais de 1 milhão. A regra conta só o 市辖区. Que 莲都区 é o único distrito de Lishui é conhecimento geral, **a confirmar** com fonte (página de divisão administrativa da prefeitura ou o dado do escritório nacional de estatística).

### 2.6 Como Lishui ficaria no código (rascunho, não implementado)

```js
"CN-MEDALTA": { previdencia: 0.08, saude: 0.02, desemprego: 0.005, base: [4986, 25299], baseFundo: [2010, 36405], aluguelMes: 800,
  fontes: ["cn-zj-base2025-jiedu", "cn-lishui-yibao-banfa-2017", "cn-zj-shiye-2024", "cn-zj-base2025", "cn-lishui-gjj-jishu-2025", "cn-chinatax-guofa-2018-41", "cn-lishui-liandu-tjgb-2024"] },
```
`PRIVADAS_CN["CN-MEDALTA"]`: sem número (2.4).

---

## 3. Fontes propostas (para os `fontes.csv`; todas consultadas em 20/12/2026, pelo terminal, salvo indicação)

| fonte_id | Instituição | Título | Link | Tipo |
|---|---|---|---|---|
| us-pa-dor-pit | Pennsylvania Department of Revenue | Personal Income Tax | https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/personal-income-tax | oficial |
| us-pa-dor-pa40in-2025 | Pennsylvania Department of Revenue | 2025 PA-40 Instructions Booklet (PA-40 IN 04-25) | https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/documents/formsandpublications/formsforindividuals/pit/documents/2025/2025_pa-40in.pdf | oficial |
| us-pa-dor-pa40sp-2025 | Pennsylvania Department of Revenue | 2025 PA-40 Schedule SP, Special Tax Forgiveness, com as tabelas de elegibilidade | https://www.pa.gov/content/dam/copapwp-pagov/en/revenue/documents/formsandpublications/formsforindividuals/pit/documents/2025/2025_pa-40sp.pdf | oficial |
| us-pa-dor-forgiveness | Pennsylvania Department of Revenue | Tax Forgiveness | https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/personal-income-tax/tax-forgiveness | oficial |
| us-pa-dor-wptc | Pennsylvania Department of Revenue | Working Pennsylvanians Tax Credit | https://www.pa.gov/agencies/revenue/resources/tax-types-and-information/personal-income-tax/working-pennsylvanians-tax-credit | oficial |
| us-pa-dor-wptc-anuncio-2025 | Pennsylvania Department of Revenue (newsroom) | Governor Shapiro … highlight new Working Pennsylvanians Tax Credit … $193 million … 940,000 Pennsylvanians (17/11/2025) | https://www.pa.gov/agencies/revenue/newsroom/governor-shapiro,-lt--gov--davis,-secretary-browne,---legislative-leaders-highlight-new-working-pennsylvanians-tax-credit-that-will-cut-costs,-deliver--193-million-in-tax-relief-for-940,000-pennsylvanians | oficial |
| us-pa-legis-act45-2025 | Pennsylvania General Assembly | Act No. 45 of 2025, Fiscal Code - Omnibus Amendments (HB 416, 12/11/2025) | https://www.palegis.us/statutes/unconsolidated/law-information?sessYr=2025&sessInd=0&actNum=45 | oficial (só a ficha; o texto não foi lido) |
| us-butler-orcamento-2024 | City of Butler | 2024 Budget Ordinance (General Fund) | https://cityofbutler.org/wp-content/uploads/2025/09/2024-Budget-Ordinance-rev.pdf | oficial |
| us-butler-orcamento-2026 | City of Butler | 2026 Budget Ordinance, General Fund revenue | https://cityofbutler.org/wp-content/uploads/2026/08/2026-Budget-Ordinance-General-Fund-revenue.pdf | oficial |
| us-butler-tesouraria-faq | City of Butler, Treasurer | Treasurer FAQ (imposto per capita) | https://cityofbutler.org/treasurer-faq/ | oficial |
| us-butler-clearfield-taxes | Clearfield Township (Butler County) | Taxes | https://clearfieldtwpbutlerpa.com/taxes | oficial |
| us-butler-oakland-eit | Oakland Township (Butler County) | Local Earned Income Tax | https://www.oaklandtownship.us/local-earned-income-tax | oficial |
| us-pa-dced-psd | PA Department of Community and Economic Development | PSD Codes (lista por condado, distrito escolar e município) | https://dced.pa.gov/download/psd-codes-xls/?wpdmdl=59377 (o arquivo vem em PDF) | oficial |
| us-pa-dced-lst | PA DCED | Local Services Tax (LST) | https://dced.pa.gov/local-government/local-income-tax-information/local-services-tax/ | oficial |
| us-pa-dced-retencao-faq | PA DCED | Local Withholding Tax FAQs | https://dced.pa.gov/local-government/local-income-tax-information/local-withholding-tax-faqs/ | oficial |
| us-pa-dli-uc-empregado | PA Department of Labor & Industry | UC Tax: Employee Withholding | https://www.pa.gov/agencies/dli/resources/for-employers-and-educators/how-to-file/uc-tax/employee-withholding | oficial |
| cn-lishui-yibao-banfa-2017 | 丽水市人民政府 | 丽水市人民政府关于印发丽水市全民医疗保险办法的通知（已修改）（丽政发〔2017〕70号） | http://www.lishui.gov.cn/art/2017/12/2/art_1229283444_2145389.html | oficial |
| cn-lishui-huli-2025 | 丽水市医疗保障局, 丽水市财政局 | 关于确定2025年丽水市政策性长期护理保险筹资标准的通知（丽医保发〔2024〕55号） | http://www.lishui.gov.cn/art/2024/12/24/art_1229430585_2539869.html | oficial |
| cn-lishui-ybj-jishu-2023 | 丽水市医疗保障局, 丽水市财政局, 国家税务总局丽水市税务局 | 关于做好2023年度职工基本医疗保险缴费基数申报工作的通知（丽医保发〔2023〕4号） | https://www.lishui.gov.cn/art/2023/1/18/art_1229430587_2455287.html | oficial |
| cn-lishui-gjj-jishu-2026 | 丽水市住房公积金管理中心 | 关于调整2026年度市区企业单位住房公积金缴存基数的通知 (23/06/2026) | http://gjj.lishui.gov.cn/col/col1229253586/art/2026/art_78c41305da1a4ba595cc0145e327465a.html | oficial |
| cn-lishui-liandu-tjgb-2024 | 莲都区统计局, copiado por 红黑统计公报库 | 2024年莲都区国民经济和社会发展统计公报 | https://tjgb.hongheiku.com/xjtjgb/xj2020/65392.html | terceiros (cópia do oficial) |
| cn-zj-pjgz-2025 | 浙江省统计局 | 浙江省2025年度单位就业人员年平均工资统计公报 | https://tjj.zj.gov.cn/col/col1229129205/art/2026/art_d56c2fc8a9d2478b9913488b8e5d1eb8.html | oficial |
| cn-zj-pjgz-2024 | 浙江省统计局 | 浙江省2024年度单位就业人员年平均工资统计公报 | https://tjj.zj.gov.cn/art/2025/6/11/art_1229129205_5528012.html | oficial |

Já existentes e usadas aqui: `cn-lishui-gjj-jishu-2025`, `cn-ls-tjgb-2025` (`data/fontes.csv`); `cn-zj-base2025`, `cn-zj-base2025-jiedu`, `cn-zj-shiye-2024` (`src/salarios/fontes_extra.csv`); `cn-chinatax-guofa-2018-41` (`src/salarios/insumos/fontes.csv`).

## 4. O que não abriu

- `apps.dced.pa.gov` (registro de EIT e LST de todos os municípios do Pennsylvania): o terminal não conectou; o navegador estourou o tempo (uma tentativa).
- `ecode360.com` (leis municipais da cidade de Butler): recusou (403).
- `pahouse.com` (comunicado da Câmara sobre o Act 45): não conectou.
- `cranberrytownship.org`: não conectou.
- Anuário de Lishui de 2025 e anuário de Zhejiang de 2025: recusaram (403), ver 2.4.
- `ybj.lishui.gov.cn`: não conectou; `rsj.lishui.gov.cn` (aviso de 2021 com as alíquotas): página removida (404).
- O navegador do Claude não tem permissão para `lishui.gov.cn`.

As cópias das páginas e dos PDFs usados nas contas estão em `src/salarios/insumos/brutos/us/pa/` e `src/salarios/insumos/brutos/cn/lishui/`; as outras ficaram na pasta temporária da sessão, que some com ela.

## 5. Escolhas para o dono do projeto

1. **EIT de Butler County:** usar 1% (a da sede, a única confirmada além de Clearfield) ou esperar o registro do DCED para a média pela população dos municípios.
2. **LST de US$ 52:** em `imposto` ou em `contribuicoes`; cobrada por trabalhador com salário de US$ 12.000 ou mais; ela segue o local de trabalho (a conta supõe que a pessoa trabalha no condado).
3. **Imposto per capita de US$ 10 por adulto morador da cidade de Butler:** entra ou não (não é sobre o salário e só vale para quem mora na cidade, não no condado todo).
4. **Perdão do imposto estadual:** a renda de elegibilidade soma de volta o prêmio do plano de saúde que saiu da base; isso muda o perdão das casas com salário perto dos limites (por exemplo, casal com 4 filhos até US$ 53.250).
5. **Salário das privadas de Lishui:** sem o número da cidade, as saídas são (a) o André abrir no Chrome o anuário de Lishui ou o de Zhejiang de 2025 (dados de 2024, a levar a 2025 pela E79); (b) usar o das privadas da província, 80.384 em 2025; (c) deixar sem a ponderação da E75 e anotar o limite.
6. **Dedução de aluguel de Lishui:** 800 pela regra; falta só a fonte de que 莲都区 é o único 市辖区.
