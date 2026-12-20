# Gates: Lugares rico, pobre e rural

OWNS: docs/lugares-rico-pobre-rural.md

Scope: os 3 lugares novos de cada país pela emenda E33 (rico, a cidade mais perto do percentil 90 fora da maior metrópole; pobre, entre os percentis 10 e 15; rural, pela classificação oficial de cada país), com a mesma régua da região mediana (renda por pessoa ponderada pela população, E24 e E26), levantados com fontes abertas para o André decidir

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.6.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=6e455966d9ccf17ec677843deef5fafdce4fb780f74822705894667dc54425e2; exit=0; EXPECT=matched; output-sha256=d40f8c82e3787a71a673942f2a3b9a406ac24bcd1d393f20b4409b42db062c0b; output-bytes=295; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: every country has the five place types in contract/lugares.csv, each naming a defined region with its criterion and opened links
  CHECK: node tools/check.mjs lugares-completos
  EXPECT: LUGARES COMPLETOS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ede97ad74e9dd8de13647b4790288a9d76baa7d1b7a1eb11ee286ed272c3fc2f; exit=0; EXPECT=matched; output-sha256=b5b4bcb90e2a4e40fb13a32a62542e3940936a60b1ff86f3a2a51adb3b3910ad; output-bytes=21; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: docs/lugares-rico-pobre-rural.md shows, for each country, the official rural classifications considered and the candidates for rich, poor and rural with weighted percentile, opened links, access dates and data type
  EVIDENCE: revisão manual do driver em 12/11/2026, commit 2287361: seções Régua, Rico, Pobre (com o piso da E37), Rural (classificações oficiais com links e datas de consulta: SIDRA 9923, proposta do IBGE de 2023, RUCC 2023 do USDA, 统计上划分城乡的规定) e Rural do meio (Bom Jardim, Fountain County, 郯城县); tentativa de refutar: a conta da China rural (184 cidades, fio da navalha com 绵阳, segunda etapa nos 9 condados) está resumida no documento e detalhada só no notas.md da pasta de rascunho, fora do repositório; o resumo traz cobertura, faixa e fonte, então o critério se sustenta com essa ressalva

- [x] G3: André chose the rural criterion and the three new places of each country, recorded as an amendment in PLAN.md
  EVIDENCE: André, 12/11/2026: cinco lugares (E33), critério do rural (E34), rico do Brasil (E35), pobre no p10 com piso de 100 mil (E37), ricos dos EUA e da China (E38), rurais do Brasil e dos EUA (E39), China rural em duas etapas (E43) e 郯城县 (E48), cada um por resposta dele; emendas na tabela do PLAN.md
