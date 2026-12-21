# DWWF — fase 1

Horas de trabalho para uma vida digna no Brasil, na China e nos EUA.

- `PRD.md`: escopo da fase 1, pendências e backlog. A versão viva é o Claude Doc citado no topo.
- `contract/`: os 18 lugares, 6 por país (`lugares.csv`, emendas E32, E33, E48, E108 e E110: desde 20/12/2026, a cidade de renda média-alta, com Palhoça, Lishui e Butler County), as listas de Outros e de Lazer (`listas.csv`) e a ficha dos 27 indicadores obrigatórios (`indicadores.csv`, emendas E29 e E40). Só o driver muda, por emenda no plano. A estrutura dos dados está em `docs/estrutura-dados.md`; `node tools/check.mjs estrutura` confere os arquivos e `node tools/teste-estrutura.mjs` testa as regras.
- `tools/check.mjs`: verificações automáticas (`node tools/check.mjs inventory|inputs|basket|wages|dlh|validation|dwi|ppp|dictionary|repro|site|faq|layout|familias-cesta|familias-salarios|familias-horas`).
- `tools/unlazy/`: skill unlazy (MIT, github.com/Leonxlnx/unlazy) com os scripts usados nos critérios.
- Painel de progresso: o mod `progresso-unlazy` mora no repositório próprio `D:\Projetos\Pessoal\progresso-unlazy` (histórico de `tools/progresso-unlazy` até 12/11/2026), instalado no usuário como `progresso-unlazy@mods-locais`. Ele lê o pipeline `.unlazy/dwwf-f1` deste repositório e os subagentes da sessão; `/progresso` abre o painel. Ver o README dele.
- `tools/stop-hook-dwwf.mjs`: Stop hook do unlazy que aponta o hook para a raiz deste repositório, de onde quer que a sessão rode (por exemplo, uma sessão na nuvem aberta em outro repositório). Numa sessão aberta na raiz deste repositório, o instalador do unlazy basta: `node tools/unlazy/scripts/install-hooks.mjs --scope dwwf-f1`. A instalação fica só na máquina, em `.claude/settings.local.json` (fora do git), e sai com `install-hooks.mjs --uninstall`.
- `.unlazy/dwwf-f1/`: `PLAN.md` (contrato, laços, árvore e tabela de despacho), `GATES.md` e um arquivo de critérios por tarefa.
- `docs/metodologia.md`: cópia da aba Metodologia do Doc, com as decisões de método já tomadas (emendas do PLAN.md).
- `data/`: inventário de fontes e observações, cesta (`basket.csv`), salários (`wages.csv`), painel (`dwi.csv`) e o dicionário de todas as colunas (`dictionary.csv`). `out/`: horas (`dlh.csv`), comparação com salários dignos publicados (`validation.csv`) e auditoria da PPC (`ppp_audit.csv`), mais as tabelas do "monte sua família" (E98): cesta, salário líquido e horas dos 45 tipos de casa (`familias_cesta.csv`, `familias_salarios.csv` e `familias_horas.csv`, explicadas em `docs/familias.md`). `site/`: as páginas do questionário, do método e das cidades, geradas das tabelas (E90, E126). A das cidades (`src/cidades/`) responde "quantas horas eu preciso trabalhar para ter uma vida digna?" nos 18 lugares, com a conta, as mudanças e a comparação dentro de cada cidade, a tabela e a história de Palhoça (`src/alavancas/`, que também gera o texto `docs/alavancas.md`). `data/regioes/`: as tabelas completas que montaram a fila dos lugares nos três países; `data/lugar_das_fontes.csv`: o lugar que cada fonte cobre (E95). `docs/relatorio.md`: o relatório final. O site público, com o questionário que envia as respostas de quem aceita e mostra a média dos grupos, está em https://trabalhar-no-mundo-mocha.vercel.app/, na conta pessoal do André no Vercel (E94; `deploy/`, montado por `src/site/publicar.mjs`; o projeto antigo, em https://trabalhar-no-mundo.vercel.app/, ficou numa conta anterior e sai de lá). As respostas ficam num banco gratuito no Supabase, com a tabela e as funções em `supabase/migrations/` e o endereço e a chave publicável em `supabase/publico.json`. As páginas também estão em dois Artifacts, sem o envio: o método em https://claude.ai/artifact/7Mbtwg4fUmU4LPxLkCg1wd e o questionário em https://claude.ai/artifact/RNHBm91xrp4yGj4FxXbGco (cada um leva o outro como página anexa, para os links entre eles funcionarem).

Refazer os números e as páginas, nesta ordem (os salários dos EUA leem os juros e o imposto predial da cesta, por isso salários e cesta rodam duas vezes):

    node src/salarios/salarios.mjs
    node src/cesta/build.mjs
    node src/salarios/salarios.mjs
    node src/cesta/build.mjs
    node src/build.mjs
    node src/familias/build.mjs
    node src/site/metodo.mjs
    node src/site/questionario.mjs
    node src/alavancas/pagina.mjs
    node src/cidades/pagina.mjs
    node tools/check.mjs repro
    node tools/check.mjs familias-horas

Montar, conferir e publicar o site público (o projeto do Vercel fica ligado em `deploy/.vercel`). A entrada do site (`index.html`) é a página das horas nas 18 cidades; o questionário e o método ficam no menu (E145). As duas conferências abrem a página num navegador (Playwright com chromium):

    node src/site/publicar.mjs
    node src/cidades/confere-tela.mjs
    node src/cidades/confere-salario.mjs
    cd deploy && vercel deploy --prod --yes

Situação dos critérios:

    node tools/unlazy/scripts/gate-check.mjs --root . --status .unlazy/dwwf-f1/GATES.md .unlazy/dwwf-f1/gates/*.md
