# Impostos e contribuições do trabalhador, 2025 (tarefa 1.1.3)

Rascunho de 12/11/2026. Cada número traz o `fonte_id` entre colchetes. Os `fonte_id` novos estão em `fontes.csv` desta pasta; os já existentes estão em `data/fontes.csv` do repositório. Onde está escrito **a confirmar**, não achei fonte oficial aberta e não há número. As escolhas de método (qual dedução usar, qual taxa etc.) estão em `notas.md` e não foram decididas aqui.

## EUA

### Federal (vale para os cinco lugares)

**Contribuições do empregado (FICA)**

| Item | Regra 2025 | Fonte |
|---|---|---|
| Previdência (Social Security) | 6,2% do salário até US$ 176.100 por ano | 6,2% [us-irs-fica]; teto de 2025 [us-irs-p15-2025] |
| Medicare | 1,45% do salário, sem teto; mais 0,9% acima de US$ 200.000 | [us-irs-fica] |

**Imposto de renda federal de 2025.** Renda tributável = renda bruta ajustada (AGI) − dedução padrão. As contribuições FICA não se deduzem.

| Item | Casal declarando junto | Solteiro | Fonte |
|---|---|---|---|
| Dedução padrão | US$ 31.500 | US$ 15.750 (chefe de família: US$ 23.625) | [us-irs-deducoes-2025] |
| Isenção pessoal | 0 | 0 | [us-irs-ir2024-273] |

| Alíquota | Casal: renda tributável | Solteiro: renda tributável |
|---|---|---|
| 10% | até US$ 23.850 | até US$ 11.925 |
| 12% | US$ 23.850 a 96.950 | US$ 11.925 a 48.475 |
| 22% | US$ 96.950 a 206.700 | US$ 48.475 a 103.350 |
| 24% | US$ 206.700 a 394.600 | US$ 103.350 a 197.300 |
| 32% | US$ 394.600 a 501.050 | US$ 197.300 a 250.525 |
| 35% | US$ 501.050 a 751.600 | US$ 250.525 a 626.350 |
| 37% | acima de US$ 751.600 | acima de US$ 626.350 |

Fonte das faixas: [us-irs-ir2024-273]. A dedução padrão desse comunicado (US$ 30.000 / 15.000) foi trocada pela da lei de 4/7/2025 (Public Law 119-21), que está na linha de cima.

**Crédito por filho (Child Tax Credit), 2025**

| Item | Regra | Fonte |
|---|---|---|
| Valor | até US$ 2.200 por filho menor de 17 anos no fim do ano (as duas crianças da família de referência contam) | [us-irs-ctc] |
| Parte reembolsável (paga mesmo sem imposto devido) | até US$ 1.700 por filho, igual a 15% da renda do trabalho acima de US$ 2.500 | [us-irs-ctc]; conta: [us-irs-i1040s8-2025] |
| Limite de renda | valor cheio até AGI de US$ 400.000 (casal) ou US$ 200.000 (outros) | [us-irs-ctc]; [us-irs-i1040s8-2025] |

**Deduções novas de 2025** [us-irs-deducoes-2025]: até US$ 25.000 de gorjetas e até US$ 12.500 (US$ 25.000 para casal) de adicional de hora extra, com redução por renda. Só valem para quem recebe gorjeta ou hora extra; ver `notas.md`.

O crédito por renda do trabalho (EITC) já está no inventário [us-irs-eitc] e entra como transferência, em linha separada (PRD).

### Nova York (US-NY): estado e cidade de Nova York

Renda tributável estadual = AGI de Nova York − dedução padrão − US$ 1.000 por dependente. O imposto da cidade usa a mesma base. [us-nydtf-it201i-2025]

| Item | Casal | Solteiro | Fonte |
|---|---|---|---|
| Dedução padrão | US$ 16.050 | US$ 8.000 | [us-nydtf-it201i-2025] |
| Isenção por dependente | US$ 1.000 cada (2 filhos: US$ 2.000) | idem | [us-nydtf-it201i-2025] |

**Imposto estadual, casal** [us-nydtf-it201i-2025]

| Renda tributável | Imposto |
|---|---|
| até US$ 17.150 | 4% |
| 17.150 a 23.600 | US$ 686 + 4,5% do que passa de 17.150 |
| 23.600 a 27.900 | US$ 976 + 5,25% do que passa de 23.600 |
| 27.900 a 161.550 | US$ 1.202 + 5,5% do que passa de 27.900 |
| 161.550 a 323.200 | US$ 8.553 + 6% do que passa de 161.550 |
| 323.200 a 2.155.350 | US$ 18.252 + 6,85% do que passa de 323.200 |
| 2.155.350 a 5.000.000 | US$ 143.754 + 9,65% |
| 5.000.000 a 25.000.000 | US$ 418.263 + 10,3% |
| acima de 25.000.000 | US$ 2.478.263 + 10,9% |

**Imposto estadual, solteiro** [us-nydtf-it201i-2025]

| Renda tributável | Imposto |
|---|---|
| até US$ 8.500 | 4% |
| 8.500 a 11.700 | US$ 340 + 4,5% do que passa de 8.500 |
| 11.700 a 13.900 | US$ 484 + 5,25% do que passa de 11.700 |
| 13.900 a 80.650 | US$ 600 + 5,5% do que passa de 13.900 |
| 80.650 a 215.400 | US$ 4.271 + 6% do que passa de 80.650 |
| 215.400 a 1.077.550 | US$ 12.356 + 6,85% |
| 1.077.550 a 5.000.000 | US$ 71.413 + 9,65% |
| 5.000.000 a 25.000.000 | US$ 449.929 + 10,3% |
| acima de 25.000.000 | US$ 2.509.929 + 10,9% |

Com AGI de Nova York acima de US$ 107.650, a conta usa um cálculo à parte que tira o benefício das faixas baixas [us-nydtf-it201i-2025]; não detalhei.

**Imposto da cidade de Nova York (moradores)** [us-nydtf-it201i-2025]

| Casal: renda tributável | Imposto | Solteiro: renda tributável | Imposto |
|---|---|---|---|
| até US$ 21.600 | 3,078% | até US$ 12.000 | 3,078% |
| 21.600 a 45.000 | US$ 665 + 3,762% | 12.000 a 25.000 | US$ 369 + 3,762% |
| 45.000 a 90.000 | US$ 1.545 + 3,819% | 25.000 a 50.000 | US$ 858 + 3,819% |
| acima de 90.000 | US$ 3.264 + 3,876% | acima de 50.000 | US$ 1.813 + 3,876% |

**Créditos que reduzem o imposto em Nova York**

| Crédito | Regra 2025 | Fonte |
|---|---|---|
| Crédito estadual por filho (Empire State child credit) | US$ 1.000 por filho menor de 4 anos e US$ 330 por filho de 4 a 16 anos (família de referência: US$ 1.330); cai US$ 16,50 a cada US$ 1.000 de AGI federal acima de US$ 110.000 (casal) ou US$ 75.000 (solteiro) | [us-nydtf-it213i-2025] |
| Crédito estadual de moradia (household credit), casal com 2 filhos (4 pessoas) | AGI até 5.000: US$ 135; 5.000 a 6.000: 120; 6.000 a 7.000: 110; 7.000 a 20.000: 105; 20.000 a 22.000: 90; 22.000 a 25.000: 80; 25.000 a 28.000: 55; 28.000 a 32.000: 35; acima de 32.000: 0 | [us-nydtf-it201i-2025] |
| Crédito estadual de moradia, solteiro | até 5.000: US$ 75; 5.000 a 6.000: 60; 6.000 a 7.000: 50; 7.000 a 20.000: 45; 20.000 a 25.000: 40; 25.000 a 28.000: 20; acima: 0 | [us-nydtf-it201i-2025] |
| Crédito de moradia da cidade, casal com 2 filhos | AGI até 15.000: US$ 120; 15.000 a 17.500: 100; 17.500 a 20.000: 60; 20.000 a 22.500: 40; acima: 0 | [us-nydtf-it201i-2025] |
| Crédito de moradia da cidade, solteiro | até 10.000: US$ 15; 10.000 a 12.500: 10; acima: 0 | [us-nydtf-it201i-2025] |
| Crédito escolar da cidade, valor fixo | US$ 125 (casal) ou US$ 63 (solteiro), com renda até US$ 250.000 | [us-nydtf-it201i-2025] |
| Crédito escolar da cidade, redução de alíquota | casal: 0,171% da renda tributável da cidade até 21.600; acima, US$ 37 + 0,228% do que passa de 21.600 (até 500.000). Solteiro: 0,171% até 12.000; acima, US$ 21 + 0,228% do que passa de 12.000 | [us-nydtf-it201i-2025] |

O estado e a cidade também têm crédito por renda do trabalho (EITC estadual e da cidade) e crédito por gasto com creche; não levantei os detalhes (ver `notas.md`).

**Contribuições obrigatórias do empregado em Nova York**

| Item | Regra 2025 | Fonte |
|---|---|---|
| Licença familiar paga (Paid Family Leave) | 0,388% do salário bruto, no máximo US$ 354,53 por ano | [us-nypfl-2025] |
| Seguro de incapacidade temporária (Disability Benefits) | 0,5% do salário, no máximo US$ 0,60 por semana (conta minha: US$ 31,20 por ano) | [us-nywcb-dbl] |

A região metropolitana de Nova York (US-NY) inclui condados de Nova Jersey e da Pensilvânia, com outros impostos estaduais; não levantei (ver `notas.md`).

### Texas (US-MED, Tarrant County; US-POBRE, Jefferson County)

Sem imposto de renda estadual nem municipal sobre salário, como diz o pedido. **Fonte oficial não aberta nesta rodada**: a Constituição do Texas (art. 8) só abre com JavaScript e as páginas do Comptroller testadas não trazem a frase (ver `buscas.csv`). No Texas valem só os impostos federais.

### Minnesota (US-RICO, Hennepin County)

| Item | Casal | Solteiro | Fonte |
|---|---|---|---|
| Dedução padrão estadual | US$ 29.900 | US$ 14.950 (chefe de família: US$ 22.500) | [us-mndor-2025-deducoes] |
| Isenção por dependente | US$ 5.200 cada (2 filhos: US$ 10.400) | idem | [us-mndor-2025-deducoes] |

| Alíquota | Casal | Solteiro |
|---|---|---|
| 5,35% | até US$ 47.620 | até US$ 32.570 |
| 6,80% | US$ 47.621 a 189.180 | US$ 32.571 a 106.990 |
| 7,85% | US$ 189.181 a 330.410 | US$ 106.991 a 198.630 |
| 9,85% | acima de US$ 330.410 | acima de US$ 198.630 |

Fonte das faixas: [us-mndor-faixas] (iguais em [us-mndor-2025-deducoes]). A base é a renda federal menos a dedução padrão e as isenções de Minnesota, como sugere o comunicado; a ordem exata da conta está no formulário M1, que **não abri** (PDF).

| Crédito | Regra | Fonte |
|---|---|---|
| Crédito estadual por filho (reembolsável) | US$ 1.750 por filho; começa a cair com renda acima de US$ 37.910 (casal) ou US$ 31.950 (outros); com 2 filhos, um casal deixa de receber acima de US$ 70.232 (com renda do trabalho de pelo menos US$ 9.480). A página, atualizada em 12/12/2025, não diz o ano dos limites; a taxa de redução não aparece | [us-mndor-ctc] |

Imposto local em Hennepin County ou Minneapolis: **a confirmar** (não procurei fonte própria). A licença paga de Minnesota, com contribuição do empregado, começa em 2026, segundo o que sei; **não verificado**.

### Indiana (US-RURAL, Fountain County)

**Imposto do condado, 2025:** Fountain County (código 23), alíquota de 0,021 sobre a linha 7 do IT-40 (renda de Indiana depois das isenções) [us-in-dor-ct40-2025]. PDF obtido pelo André por outra rede em 12/11/2026.

**Imposto estadual, 2025** [us-in-dor-it40-2025]: 3% da linha 7 do IT-40. Linha 7 = renda federal (AGI) mais acréscimos menos deduções e isenções. Isenções: US$ 1.000 por contribuinte (US$ 2.000 no casal), US$ 1.000 por dependente e US$ 1.500 a mais por filho menor de 19 anos. Dedução de aluguel: até US$ 3.000 por declaração, só para quem paga aluguel. Indiana segue o código federal de 1/1/2023, não a Public Law 119-21. Crédito sobre a renda do trabalho: 10% do federal, reembolsável, com a linha 1 abaixo de US$ 68.650. PDF obtido pelo André por outra rede em 12/11/2026. Registro anterior: O site do governo de Indiana (in.gov, inclusive secure.in.gov e forms.in.gov) não abriu no terminal (sem conexão ou 403) nem no Chrome (página de erro e redirecionamento sem fim). A estrutura conhecida é: imposto estadual de alíquota única sobre a AGI de Indiana menos isenções por pessoa e por filho dependente, mais o imposto do condado sobre a mesma base. Nenhum número entra aqui sem link aberto. A busca na web apontou uma alíquota para Fountain County numa calculadora de terceiros que não abriu; está em `notas.md` como pista, não como dado.

## China

### Imposto de renda sobre salário (个人所得税, imposto de renda da pessoa física)

| Item | Regra | Fonte |
|---|---|---|
| Base anual (综合所得, renda consolidada) | renda do ano − 60.000 元 (dedução fixa) − 专项扣除 (contribuições do trabalhador à seguridade e ao 住房公积金, fundo de habitação) − 专项附加扣除 (deduções especiais) − outras deduções legais | [cn-chinatax-iit-law] |
| Desconto mensal na fonte (累计预扣法, desconto acumulado) | a cada mês, aplica a tabela anual sobre a renda acumulada no ano menos 5.000 元 × meses trabalhados e as deduções acumuladas, e desconta o que já foi retido; o acerto final é na declaração anual | [cn-gov-gongbao-2018-61] |

**Tabela anual** (vale para a declaração e para o desconto acumulado) [cn-chinatax-iit-law; parcela a deduzir: cn-gov-gongbao-2018-61]

| Renda tributável anual (元) | Alíquota | Parcela a deduzir (速算扣除数) |
|---|---|---|
| até 36.000 | 3% | 0 |
| 36.000 a 144.000 | 10% | 2.520 |
| 144.000 a 300.000 | 20% | 16.920 |
| 300.000 a 420.000 | 25% | 31.920 |
| 420.000 a 660.000 | 30% | 52.920 |
| 660.000 a 960.000 | 35% | 85.920 |
| acima de 960.000 | 45% | 181.920 |

**Tabela mensal** (按月换算后的综合所得税率表; usada para não residentes e para o bônus anual tributado à parte, ver `notas.md`) [cn-gov-gongbao-2018-61]

| Renda tributável mensal (元) | Alíquota | Parcela a deduzir |
|---|---|---|
| até 3.000 | 3% | 0 |
| 3.000 a 12.000 | 10% | 210 |
| 12.000 a 25.000 | 20% | 1.410 |
| 25.000 a 35.000 | 25% | 2.660 |
| 35.000 a 55.000 | 30% | 4.410 |
| 55.000 a 80.000 | 35% | 7.160 |
| acima de 80.000 | 45% | 15.160 |

**Deduções especiais (专项附加扣除) que tocam a família de referência**

| Dedução | Valor | Quem e quando | Fonte |
|---|---|---|---|
| 3岁以下婴幼儿照护 (cuidado de criança de até 3 anos) | 2.000 元 por mês por criança | do mês do nascimento até o mês anterior aos 3 anos; pais escolhem um com 100% ou cada um com 50%, fixo no ano. A criança de 2 anos conta | valor: [cn-chinatax-guofa-2023-13]; regra: [cn-jstax-guofa-2022-8] |
| 子女教育 (educação dos filhos) | 2.000 元 por mês por filho | dos 3 anos até o fim da educação formal (pré-escola, fundamental, médio, superior); mesma divisão entre os pais. A criança de 8 anos conta | valor: [cn-chinatax-guofa-2023-13]; regra: [cn-chinatax-guofa-2018-41] |
| 住房租金 (aluguel), se não tiver casa própria na cidade | 1.500 元 por mês em 直辖市, capitais de província e 计划单列市 (Xangai, Zhengzhou, Hangzhou); 1.100 元 em cidades com mais de 1 milhão de moradores registrados nos distritos urbanos; 800 元 nas demais (Hengshui: faixa **a confirmar**) | só um dos cônjuges, se trabalham na mesma cidade; não soma com juros de financiamento | [cn-chinatax-guofa-2018-41] |
| 住房贷款利息 (juros do financiamento da primeira casa) | 1.000 元 por mês, até 240 meses | o casal escolhe quem deduz | [cn-chinatax-guofa-2018-41] |
| 赡养老人 (sustento de pais com 60 anos ou mais) | 3.000 元 por mês (filho único); irmãos dividem, até 1.500 cada | depende de haver avós com 60 anos ou mais | [cn-chinatax-guofa-2023-13] |

Família de referência, só com as deduções por filho: 4.000 元 por mês, 48.000 元 por ano, divididos entre os pais como eles escolherem.

### Contribuições do trabalhador (社会保险, seguridade, e 住房公积金, fundo de habitação)

**Taxas do trabalhador**

| Item | Regra nacional | Xangai | Zhengzhou (Henan) | Hangzhou (Zhejiang) | Hengshui (Hebei) |
|---|---|---|---|---|---|
| 养老 (previdência) | 8% [cn-gov-guofa-2005-38] | 8% [cn-sh-rsj-shebao] | 8% pela regra nacional; taxa local a confirmar | idem | idem |
| 医疗 (saúde) | em geral 2% [cn-chinatax-guofa-1998-44] | 2% [cn-sh-rsj-shebao; cn-sh-ybj-2025] | 2% pela regra nacional; taxa local a confirmar | idem | idem |
| 失业 (desemprego) | varia por província | 0,5% [cn-sh-rsj-shebao] | a confirmar | a confirmar | a confirmar |
| 住房公积金 (fundo de habitação), parte do trabalhador | — | 5% a 7% (no inventário, sem fonte própria; a confirmar) | 5% a 12%, igual à do empregador [cn-zz-gjj-2025] | 5% a 12%, escolhida pela empresa [cn-hz-gjj-2025-hznews] | a confirmar |

**Base (salário de contribuição: o próprio salário, entre um piso e um teto)**

| Item | Xangai | Zhengzhou | Hangzhou | Hengshui |
|---|---|---|---|---|
| Seguridade, 07/2025 a 06/2026 | 7.460 a 37.302 元 por mês [cn-sh-shebao-2025-thepaper] | a confirmar | a confirmar | a confirmar |
| 住房公积金, 07/2025 a 06/2026 | teto 37.302 元 [cn-sh-gjj-2026qa-thepaper]; piso a confirmar | 2.100 a 27.520 元 por mês (teto de contribuição mensal: 6.604 元 somando empresa e trabalhador) [cn-zz-gjj-2025] | 2.490 a 40.694 元 por mês na área urbana de Hangzhou [cn-hz-gjj-2025-hznews] | a confirmar |

As bases mudam em julho; para janeiro a junho de 2025 valem as do ano anterior, que não levantei (ver `notas.md`). A seguridade de Xangai em 2026 (7.546 a 37.731 元) já está no inventário [cn-sh-rsj-pjgz-2025].

## Brasil

O inventário já tem o INSS e o IRPF de 2025 [br-dou-portaria6-2025; br-rfb-irpf-2025]. Conferi a página da Receita de novo nesta rodada (cópia em `brutos/rfb_tabelas_irpf_2025.html`, mesma fonte `br-rfb-irpf-2025`).

**INSS do empregado, 2025** (progressivo por faixa; vale o ano inteiro) [br-dou-portaria6-2025]

| Salário de contribuição | Alíquota sobre a parte da faixa |
|---|---|
| até R$ 1.518,00 | 7,5% |
| R$ 1.518,01 a 2.793,88 | 9% |
| R$ 2.793,89 a 4.190,83 | 12% |
| R$ 4.190,84 a 8.157,41 (teto) | 14% |

**Imposto de renda retido na fonte, mensal** [br-rfb-irpf-2025]

| Base de cálculo, desde maio de 2025 | Alíquota | Parcela a deduzir |
|---|---|---|
| até R$ 2.428,80 | isento | — |
| R$ 2.428,81 a 2.826,65 | 7,5% | R$ 182,16 |
| R$ 2.826,66 a 3.751,05 | 15% | R$ 394,16 |
| R$ 3.751,06 a 4.664,68 | 22,5% | R$ 675,49 |
| acima de R$ 4.664,68 | 27,5% | R$ 908,73 |

| Base de cálculo, janeiro a abril de 2025 | Alíquota | Parcela a deduzir |
|---|---|---|
| até R$ 2.259,20 | isento | — |
| R$ 2.259,21 a 2.826,65 | 7,5% | R$ 169,44 |
| R$ 2.826,66 a 3.751,05 | 15% | R$ 381,44 |
| R$ 3.751,06 a 4.664,68 | 22,5% | R$ 662,77 |
| acima de R$ 4.664,68 | 27,5% | R$ 896,00 |

| Dedução mensal | Valor | Fonte |
|---|---|---|
| Por dependente | **R$ 189,59** por mês, nos dois períodos (a resposta à pergunta da tarefa: sim, há) | [br-rfb-irpf-2025] |
| Desconto simplificado (limite mensal) | R$ 607,20 desde maio; R$ 564,80 de janeiro a abril | [br-rfb-irpf-2025] |

A base mensal é o salário menos o INSS, as deduções por dependente e a pensão alimentícia, ou o salário menos o desconto simplificado quando ele for maior. Essa regra de troca não está na página da Receita; o texto da Lei 15.191/2025 não abriu (planalto.gov.br sem conexão). **A confirmar** a redação legal.

**Ajuste anual (ano-calendário 2025)** [br-rfb-irpf-2025]

| Base anual | Alíquota | Parcela a deduzir |
|---|---|---|
| até R$ 28.467,20 | isento | — |
| R$ 28.467,21 a 33.919,80 | 7,5% | R$ 2.135,04 |
| R$ 33.919,81 a 45.012,60 | 15% | R$ 4.679,03 |
| R$ 45.012,61 a 55.976,16 | 22,5% | R$ 8.054,97 |
| acima de R$ 55.976,16 | 27,5% | R$ 10.853,78 |

Dedução anual por dependente: R$ 2.275,08; limite de despesa com instrução: R$ 3.561,50 por pessoa; limite do desconto simplificado anual: R$ 16.754,34 [br-rfb-irpf-2025].

**Mudou algo em 2025?** O INSS não mudou no ano (portaria de janeiro). O imposto de renda mudou em maio, como o inventário já registra. Não há outra mudança de 2025 na página da Receita. Não verifiquei mudanças de 2026.
