# Trabalhar no mundo

Quantas horas uma família precisa trabalhar por mês para pagar o básico, em 18 cidades do Brasil, da China e dos Estados Unidos.

**[Abrir o site](https://trabalhar-no-mundo-mocha.vercel.app)**

O projeto foi feito por um militante do PCdoB em Palhoça (SC) e está aberto a quem quiser usar, conferir ou continuar. Ele parou no meio do caminho: a conta está pronta e conferida, e há muito o que melhorar.

- **Quer entender a intenção?** [docs/proposito.md](docs/proposito.md)
- **Quer continuar?** [docs/continuar.md](docs/continuar.md), o guia de quem chega, com e sem programação
- **Quer saber o que falta?** [docs/pendencias.md](docs/pendencias.md)
- **Quer as conclusões?** [docs/relatorio.md](docs/relatorio.md)

Refazer todos os números leva cerca de 1 minuto, só com o [Node](https://nodejs.org) 22 ou mais novo:

    npm run refazer
    npm run testar
    npm run conferir

## Licença

Use, mude e publique à vontade. Se publicar, são três condições: diga de onde veio, diga o que você mudou e deixe a sua versão aberta, com a mesma licença.

- **Textos, tabelas e o conteúdo das páginas:** [CC BY-SA 4.0](docs/LICENCA-CC-BY-SA-4.0.txt). Para citar: "Trabalhar no mundo, github.com/andredenofrio/trabalhar-no-mundo, CC BY-SA 4.0".
- **Código, também o que vai dentro das páginas:** [GPL, versão 3](LICENSE).
- **O que não é nosso fica com a regra do dono:** os documentos de outras instituições guardados em `data/brutos/` e nas pastas `brutos` de `src/`, os preços e números que elas publicam, e `tools/unlazy/`, que é MIT.

---

## Mapa técnico

Daqui para baixo, só interessa a quem vai mexer no código. Os números com "E", como E32, são decisões anotadas em `.unlazy/dwwf-f1/PLAN.md`.

- `PRD.md`: o que a primeira fase devia entregar, as decisões e os limites.
- `contract/`: os 18 lugares, 6 por país (`lugares.csv`, emendas E32, E33, E48, E108 e E110: desde 20/12/2026, a cidade de renda média-alta, com Palhoça, Lishui e Butler County), as listas de Outros e de Lazer (`listas.csv`) e a ficha dos 27 indicadores obrigatórios (`indicadores.csv`, emendas E29 e E40). Uma mudança aqui muda o que o estudo mede, então anote a decisão no plano. A estrutura dos dados está em `docs/estrutura-dados.md`; `node tools/check.mjs estrutura` confere os arquivos e `node tools/teste-estrutura.mjs` testa as regras.
- `tools/check.mjs`: verificações automáticas (`node tools/check.mjs inventory|inputs|basket|wages|dlh|validation|dwi|ppp|dictionary|repro|site|faq|layout|familias-cesta|familias-salarios|familias-horas`).
- `tools/unlazy/`: skill unlazy (MIT, github.com/Leonxlnx/unlazy) com os scripts usados nos critérios.
- Painel de progresso: um complemento do Claude Code que lê `.unlazy/dwwf-f1`, fora deste repositório. Não faz falta para refazer nada.
- `tools/stop-hook-dwwf.mjs`: Stop hook do unlazy que aponta o hook para a raiz deste repositório, de onde quer que a sessão rode (por exemplo, uma sessão na nuvem aberta em outro repositório). Numa sessão aberta na raiz deste repositório, o instalador do unlazy basta: `node tools/unlazy/scripts/install-hooks.mjs --scope dwwf-f1`. A instalação fica só na máquina, em `.claude/settings.local.json` (fora do git), e sai com `install-hooks.mjs --uninstall`.
- `.unlazy/dwwf-f1/`: `PLAN.md` (contrato, laços, árvore e tabela de despacho), `GATES.md` e um arquivo de critérios por tarefa.
- `docs/metodologia.md`: cópia da aba Metodologia do Doc, com as decisões de método já tomadas (emendas do PLAN.md).
- `data/`: inventário de fontes e observações, cesta (`basket.csv`), salários (`wages.csv`), painel (`dwi.csv`) e o dicionário de todas as colunas (`dictionary.csv`). `out/`: horas (`dlh.csv`), comparação com salários dignos publicados (`validation.csv`) e auditoria da PPC (`ppp_audit.csv`), mais as tabelas do "monte sua família" (E98): cesta, salário líquido e horas dos 45 tipos de casa (`familias_cesta.csv`, `familias_salarios.csv` e `familias_horas.csv`, explicadas em `docs/familias.md`). `site/`: as páginas do questionário, do método e das cidades, geradas das tabelas (E90, E126). A das cidades (`src/cidades/`) responde "quantas horas eu preciso trabalhar para ter uma vida digna?" nos 18 lugares, com a conta, as mudanças e a comparação dentro de cada cidade, a tabela e a história de Palhoça (`src/alavancas/`, que também gera o texto `docs/alavancas.md`). `data/regioes/`: as tabelas completas que montaram a fila dos lugares nos três países; `data/lugar_das_fontes.csv`: o lugar que cada fonte cobre (E95). `docs/relatorio.md`: o relatório final. O site público, com o questionário que envia as respostas de quem aceita e mostra a média dos grupos, está em https://trabalhar-no-mundo-mocha.vercel.app/, na conta pessoal do André no Vercel (E94; `deploy/`, montado por `src/site/publicar.mjs`). As respostas ficam num banco gratuito no Supabase, com a tabela e as funções em `supabase/migrations/` e o endereço e a chave publicável em `supabase/publico.json`.

`npm run refazer` roda os passos do `package.json`, na ordem certa: os salários dos EUA leem os juros e o imposto predial da cesta, por isso salários e cesta rodam duas vezes. `npm run conferir` e `npm run testar` conferem o resultado, e `npm run conferir-telas` abre as páginas num navegador.

Publicar o site (o projeto do Vercel fica ligado em `deploy/.vercel`, fora do repositório). A entrada (`index.html`) é a página das horas; o questionário e o método ficam no menu:

    npm run refazer
    cd deploy && vercel deploy --prod --yes

Situação dos critérios:

    npm run status
