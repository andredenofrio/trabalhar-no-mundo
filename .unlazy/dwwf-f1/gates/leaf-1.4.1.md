# Gates: Cesta por composição

OWNS: src/familias/cesta.mjs, src/familias/comum.mjs, src/familias/dados/**, src/familias/cesta.test.mjs, out/familias_cesta.csv, docs/familias.md, src/cesta/montar.mjs, src/cesta/comida.mjs, src/cesta/listas.mjs, src/cesta/contas.mjs, src/cesta/comida.test.mjs, src/cesta/listas.test.mjs, src/cesta/contas.test.mjs

Scope: a cesta de cada um dos 45 tipos de casa nos 15 lugares, somada pessoa a pessoa (comida pelas calorias de cada um, quartos pela composição, listas por pessoa, saúde por faixa, escola e creche por criança), com os três tipos de hoje iguais aos números publicados (E98)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.4.1.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=04c5f58ad093ce0bb43fe1170011e0b998755472d283d247198e6cbd7012212c; exit=0; EXPECT=matched; output-sha256=6d33141a5493f5f2e8bbf7e71cac45c708bec85cffbe81687aef74738c8f8069; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the basket table covers every family type, place, scenario and variant, follows the bedroom rule, never gets cheaper with one more child, and reproduces today's three families item by item
  CHECK: node tools/check.mjs familias-cesta
  EXPECT: FAMILIAS-CESTA OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=5e6d2f0079f5d25951b072bc44203c6d51a596ac3238c7ec005be5dc71346ac6; exit=0; EXPECT=matched; output-sha256=bb8c437c5aecb1b23bcd642c943e83c6f34b8e74e12aff191ce68a5b7332e8fe; output-bytes=31; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the unit tests of the per-person rules pass
  CHECK: node --test "src/familias/*.test.mjs"
  EXPECT: fail 0
  EVIDENCE: automatic-evidence=v1; definition-sha256=08393b9ec9abfcd0aa4643677b990505757ebab929c6b68484f99b20632f0ed7; exit=0; EXPECT=matched; output-sha256=d0452749b0aefe0b8a1bd58cd5763794a37dd0a5dff2de6758b2809c776c6972; output-bytes=4433; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: docs/familias.md states every per-person rule with its source, and an independent reread confirms the rules and a sample of computed baskets
  EVIDENCE: releitura independente em 20/11/2026: as regras de docs/familias.md estão no código como escritas; 31 números das fontes novas conferidos nos brutos (norma inglesa, Zillow de 3 quartos, Census B25031, MEPS-IC de trabalhador e mais um, FipeZAP de 3 dormitórios, Capivari), todos batem; os 23.400 valores de out/familias_cesta.csv refeitos em Python a partir dos insumos, e 180 itens de 6 tipos à mão (a1t1b1e2 em BR-SP, a2t2b0e0 em BR-RICO, a2t1b2e2 em US-RURAL, a2t2b1e0 em CN-MED, a2t1b0e3 em US-NY, a1t1b0e1 em CN-POBRE), todos batem; a contagem das listas reproduz n_ref4 e n_adulto1 nas 255 linhas; os tipos de hoje batem os 130 totais de out/dlh.csv e os 780 itens de data/basket.csv. Ela levou ao dono duas escolhas: a moradia mais cara do casal sem filhos em SP e BH (mantida e explicada, E101) e o plano de saúde do casal sem filhos com os 2 trabalhando nos EUA (o mais barato que cobre os dois, E102, aplicado e testado); e quatro frases do documento (comando de testes, Capivari de 1 quarto, o que o aluguel bruto zera, protetor solar por pessoa), corrigidas.

- [x] G4: the generalized basket builder still writes today's basket and source tables byte for byte
  CHECK: node src/cesta/build.mjs && git diff --quiet -- data/basket.csv data/fontes_cesta.csv && echo BASKET IGUAL
  EXPECT: BASKET IGUAL
  EVIDENCE: automatic-evidence=v1; definition-sha256=200fe6c50d0b26ee12130fbd1a8e2bc6ff45aedf2540dcc52ac0969a975ae5d0; exit=0; EXPECT=matched; output-sha256=e9346fd96dd20460db6ad5ccbf33b1a2e6930247612b2141a5e3890e4a2aeaec; output-bytes=117; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
