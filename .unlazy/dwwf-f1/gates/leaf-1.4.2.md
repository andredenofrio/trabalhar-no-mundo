# Gates: Salário líquido por composição

OWNS: src/familias/salarios.mjs, src/familias/salarios.test.mjs, out/familias_salarios.csv, src/salarios/impostos_br.mjs, src/salarios/impostos_cn.mjs, src/salarios/impostos_us.mjs, src/salarios/impostos_us_estados.mjs, src/salarios/impostos_br.test.mjs, src/salarios/impostos_cn.test.mjs, src/salarios/impostos_us.test.mjs, src/salarios/impostos_us_estados.test.mjs

Scope: o salário líquido de cada tipo de casa nos 15 lugares, com os dependentes de cada composição no imposto dos três países, sem mudar data/wages.csv (E98)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.4.2.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=ae276f0253d9a60f4c08a5c72ad563ab9bc2940f18893833a472f417e1c9ca69; exit=0; EXPECT=matched; output-sha256=047c1e3a73b7475d9b4f1f6cb51e1c79e447f5299746e2f9c2046cd6b2a37135; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the wage table covers every family type, place and variant and reproduces today's three families exactly
  CHECK: node tools/check.mjs familias-salarios
  EXPECT: FAMILIAS-SALARIOS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=09aeb820655070b593074af8691edcb26c5ed33ad6ba22ef7762586261e4650e; exit=0; EXPECT=matched; output-sha256=25431827fb2f686b040e219ef7509d02661d2250ec45f08bdde71d9b1d48a7ba; output-bytes=33; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the tax tests pass, old and new
  CHECK: node --test "src/salarios/*.test.mjs" "src/familias/*.test.mjs"
  EXPECT: fail 0
  EVIDENCE: automatic-evidence=v1; definition-sha256=045aeec1ea008a500baa2f67339ee31603ec35fd5a9f18a4e1c26effe10e45ec; exit=0; EXPECT=matched; output-sha256=fb0bf1d14cdc7d0d34d639874807b0053b013e990f72762edc035ef35c5fa682; output-bytes=6671; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G3: the dependent rule of each country is cited from the law or the tax authority, and an independent reread confirms it on a sample of family types
  EVIDENCE: releitura independente em 20/11/2026: cerca de 42 regras e valores de 2025 conferidos nas páginas oficiais (dependente do IR no Brasil, Lei 9.250/1995; 子女教育 e 3岁以下婴幼儿照护, 国发〔2023〕13号; chefe de família, crédito por filho e EITC de 1, 2 e 3 ou mais filhos do IRS; crédito por filho de Nova York pelo IT-213; crédito de Minnesota pelo PDF dos valores de 2025), todos batem com o documento e o código; 40 valores de 20 linhas de 6 tipos refeitos à mão (adulto sozinho com 3 crianças em US-NY e US-RICO, casal com 4 crianças no Brasil, casal com criança de 0 a 2 e de 6 a 11 na China, casal sem filhos com os 2 trabalhando nos EUA, adulto sozinho com 1 criança no Brasil, casal com 1 trabalhando e 2 crianças na China), todos batem; nenhum tipo perde líquido com uma criança a mais; a tabela refeita sai idêntica e data/wages.csv igual. Corrigidas duas frases de docs/familias.md (a divisão dos filhos no Brasil com o salário de São Paulo e o ano dos valores de Minnesota). Achado de antes desta tarefa, levado ao dono: no imposto de Nova York, a dedução detalhada usa só os juros da casa e deixa de fora o imposto predial, que o formulário IT-196 aceita; corrigir muda data/wages.csv de US-NY.
