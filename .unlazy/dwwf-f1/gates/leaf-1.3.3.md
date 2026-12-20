# Gates: Dicionário e relatório

OWNS: data/dictionary.csv, docs/relatorio.md

Scope: dicionário de todas as colunas e relatório final com resultados, limites e incertezas

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.3.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=457abb5ff64066acca0930e191af196b1846f3d5658a7f1e5058b64d14431dc4; exit=0; EXPECT=matched; output-sha256=514191dc3d7fc0b48842fea53df98f97020f6eb03e11305167d98bbd9da653b5; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: the dictionary defines every column of every data and output table
  CHECK: node tools/check.mjs dictionary
  EXPECT: DICTIONARY OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=a32f33b3f872a5e8b85407728298f8aaa363d38038667e39777c89b268302d68; exit=0; EXPECT=matched; output-sha256=025dd0209eecf9d321b4d991da08c6b24db1b9cd3fbbad77f20d56782e9d217b; output-bytes=14; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: every comparative conclusion in docs/relatorio.md cites its numbers and names what differs between sources
  EVIDENCE: conferência do driver em 19/11/2026: docs/relatorio.md tem 8 conclusões comparativas, cada uma com os números e a tabela de onde saem (out/dlh.csv, out/validation.csv, out/ppp_audit.csv, data/dwi.csv, data/basket.csv) e uma frase "O que difere entre as fontes" ou o equivalente: 1 salário RAIS, ACS e média do 国家统计局 e horas efetivas; 2 jornada efetiva contra a da lei na China; 3 casa emprestada de Manaus e Jaboatão (E71); 4 creche por plataforma privada, 普惠托育 e NDCP; 5 SAC com TR e FGTS contra aluguel bruto do Census; 6 Anker (aluguel, proporção observada, 1,6 a 1,8 trabalhador) e MIT (HUD e carro) contra casa comprada e listas normativas; 7 PPC de base PIB e cesta média contra cesta de necessidades; 8 Gini por renda ou consumo e ano da pesquisa. A tabela do resultado principal (15 lugares, 6 colunas) foi conferida por script contra out/dlh.csv: 0 diferenças. As frases que não batiam na primeira leitura foram corrigidas antes desta prova: a creche do Brasil não é pública (é preço de plataforma privada) e o Gini da China mede renda ou consumo conforme o PIP
