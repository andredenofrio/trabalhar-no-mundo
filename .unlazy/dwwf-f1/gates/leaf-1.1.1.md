# Gates: Inventário de fontes

OWNS: data/fontes.csv, data/observacoes.csv, data/buscas.csv, data/indicador_pais.csv, data/brutos/**, docs/fontes-busca.md

Scope: todos os indicadores de contract/indicadores.csv em todos os lugares de contract/lugares.csv (os 6 atuais nesta rodada; os 9 da tarefa 1.1.6 depois, emenda E33), na estrutura de docs/estrutura-dados.md, com valor e link aberto, ou não localizado depois da busca esgotada

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.1.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=b11ce679b8e8908562c47878048f147aa18e131713e222665e101305f164dbdc; exit=0; EXPECT=matched; output-sha256=28bf14ff5981930659ec2c718a4ce6ebf60b4806cfb05c09eb10bf27b862005d; output-bytes=793; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every required indicator exists for every recorte with a valid, sourced row
  CHECK: node tools/check.mjs inventory
  EXPECT: INVENTORY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=d996eefa206e63b67d730fa106f87deeb41bbcb3370c5d1deeca6cde9badb2e9; exit=0; EXPECT=matched; output-sha256=1d3082ecaddc692aca55e4592ead63eed5b2968b8042767403c03df644277712; output-bytes=22; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: three randomly chosen found rows still match their opened source page
  EVIDENCE: revisão manual do driver em 12/11/2026, com o inventário completo (INVENTORY OK rows=340): sorteio com semente 20261112 entre as 83 linhas encontradas, lidas na página e com acesso pelo terminal; reabertas pelo terminal e com o valor achado na página: energia CN-RICO 0,538 yuan/kWh (thepaper.cn), energia CN-POBRE 0,52 yuan/kWh (he.sgcc.com.cn), salário mínimo CN-POBRE 2.230 yuan (bjd.com.cn) e transporte BR-RICO R$ 5,75 (prefeitura.pbh.gov.br); tentativa de refutar: duas das quatro fontes são imprensa, e a tarifa de Hengshui é de uma página de 2021, como o período da linha diz; os valores batem, então o critério se sustenta

- [x] G3: every China row comes from a Chinese source, or carries the international-reference label in limites
  EVIDENCE: conferência por script em 12/11/2026 sobre data/observacoes.csv e data/fontes.csv: as 75 linhas encontradas da China têm fonte com país CN ou o rótulo de referência internacional em limites (75 de 75)

- [x] G4: every finding of docs/revisao-1.1.md that touches this task (M2, M5, M6, S1, S4, C4, F1 a F5) is fixed in this task's files or answered by André and recorded as an amendment, after the reopening of E68
  EVIDENCE: conferência do driver em 19/11/2026 contra a coluna de situação de docs/revisao-1.1.md e as emendas do PLAN.md: M2: corrigido em Bom Jardim (Jaboatão); régua decidida (E71): anúncios da própria cidade, apli; M5: decidido (E73) e aplicado: teto do SFH, 12% ao ano mais TR; M6: decidido (E74) e aplicado: entrada de 20%, a cota da Caixa; S1: decidido (E75) e aplicado: média das não privadas e das privadas, com 38,5% de peso das pr; S4: decidido (E77) e aplicado: 43,05 horas de quem tem carteira e trabalha em tempo integral, ; C4: limite escrito (docs/cesta.md); F1: corrigido; F2: corrigido em parte: `check.mjs arquivos` barra arquivo guardado que não existe, e `check.m; F3: decidido (E86, por delegação): lugares mantidos, limite escrito no PRD; F4: limite escrito (docs/salarios.md e PRD); F5: limite escrito (docs/cesta.md e PRD). Respostas do André nas emendas E71, E73 a E77; F3 e o mínimo de anúncios por delegação dele (E83, E86, E87); o resto do F2 no Backlog (Futuro, gatilho fechamento)
