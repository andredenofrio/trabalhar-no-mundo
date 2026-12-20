# Gates: Auditoria da PPC

OWNS: src/ppp/**, src/build.mjs, out/ppp_audit.csv, data/observacoes_ppp.csv, data/fontes_ppp.csv, data/buscas_ppp.csv

Scope: teste das 7 hipóteses do PRD (E88) com direção e tamanho de cada efeito, gerado pelo build (E89)

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.2.3.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=eec9a7e117507a0d883b77b2c5274b8a5950b4a6a10fd4f21902597af3ed8cbd; exit=0; EXPECT=matched; output-sha256=2267749042c340a39e82688f7b84c7bfc0db8f2ad80e6748982ec4de403a09f1; output-bytes=177; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: all seven PPP hypotheses are tested or justified as untestable
  CHECK: node tools/check.mjs ppp
  EXPECT: PPP OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=8b95624e31cdce45a50bd6a7ac51dd35930cdfa96228e07f3b6afd48212b6b84; exit=0; EXPECT=matched; output-sha256=877638d5aaf247dbcc2003615971d44e5582dded785953f8d43a3b5dba53abac; output-bytes=7; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G2: the direction of each tested effect was read from the numbers, not assumed
  EVIDENCE: conferência do driver em 19/11/2026: cada direção de out/ppp_audit.csv sai da função lado() de src/ppp/auditoria.mjs, que diz mais ou menos conforme o valor passa de 1, e as ordens da H7 saem da ordenação dos valores; os 8 testes de src/ppp/auditoria.test.mjs conferem direção e tamanho contra contas feitas à mão; H1 e H2 recalculados à parte em Python a partir de data/basket.csv deram os mesmos valores (0,5713 e 0,6709; 0,6431 e 0,9005). Leitura dos números: H1, a cesta do WWF é mais barata do que a PPC do FMI indica no Brasil (−42,9%) e na China (−32,9%); H2, comprar sobre alugar dá 1,09 em São Paulo, 1,53 em Xangai e 1,70 em Nova York, então uma PPC de moradia pelo aluguel superestima a casa comprada no Brasil (−35,7%) e na China (−9,9%); H3, em relação aos EUA, a comida da cesta é mais cara do que a PPC geral indica no Brasil (+22,2%) e mais barata na China (−10,2%); correção de 19/11/2026: a primeira versão dividia a comida pela cesta inteira, e a PPC se cancelava (achado da releitura da página do método); H4, o lugar mais caro sobre o mais barato dá 1,51 no Brasil, 2,55 na China e 1,69 nos EUA; H5, sem saúde e educação o Brasil fica +19,8% e a China +11,4% mais caros relativamente (esses itens pesam 5,1%, 11,7% e 20,7% da cesta); H6, levar a PPC de 2021 pela inflação muda menos de 5% (Brasil −1,8%, China +1,1%), pouco perto da distância da H1; H7, em dinheiro, câmbio e PPC dão EUA > China > Brasil, e em horas a ordem se inverte: Brasil 384 > China 287 > EUA 183
