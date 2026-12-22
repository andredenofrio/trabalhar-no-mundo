> **Documento antigo, de novembro de 2026.** Ficou só como registro de como o trabalho começou. Para continuar o projeto, use [continuar.md](continuar.md).

# Prompt para continuar o DWWF fase 1 numa sessão nova

Abra o Claude Code na raiz de um clone de `trabalhonomundo`, no computador, e cole o texto abaixo.

```text
Você vai continuar a fase 1 do DWWF neste repositório (trabalhonomundo). Responda sempre em português, sem jargão em inglês, e faça uma pergunta de cada vez, esperando a minha resposta.

Leia antes de agir:
- PRD.md: escopo, critérios de aceite, pendências e backlog. A versão viva é o Claude Doc https://claude.ai/artifact/HEhteUzbibnmN3Ns24DjUE, com a aba Metodologia; se divergirem, vale o Doc.
- README.md.
- .unlazy/dwwf-f1/PLAN.md, inclusive a seção Emendas (E1 a E14), e .unlazy/dwwf-f1/status.log.
- docs/metodologia.md, cópia da aba Metodologia.
- tools/check.mjs, tools/unlazy/SKILL.md e tools/unlazy/SECURITY.md.
- tools/progresso-unlazy/README.md.

Regras que valem o projeto inteiro:
- Dados chineses vêm de fontes chinesas sempre que possível. Métodos e estimativas internacionais entram rotulados.
- A crítica da economia política, em especial a marxista, é o crivo de cada escolha. Ela não vira métrica.
- Nenhum número inventado. Cada valor tem link aberto, data de consulta e tipo de dado.
- Não faça cadastro nem pagamento e não envie nada a terceiros sem o meu OK. Não contorne CAPTCHA nem bloqueio de robô.
- Mude contract/ só por emenda registrada no PLAN.md; cada decisão minha vira emenda no PLAN.md, no PRD.md, em docs/metodologia.md e na aba Metodologia do Doc.
- Trabalhe em sequência. Subagentes em paralelo só depois que eu autorizar.
- Quando uma tarefa fechar, me mande 3 linhas: o que fechou, o que ficou como pendência e o próximo passo.
- Antes de dizer que acabou, remensure cada número e mostre a contagem de critérios cumpridos, não cumpridos e abandonados.

Onde paramos (sessão anterior, na nuvem):
- O projeto foi migrado de outro repositório para cá, com o histórico.
- 26 CHECKs revisados; situação: 9 de 38 critérios cumpridos (os G0 de lint), 29 não cumpridos, 0 abandonados.
- Pendência 1 (norma de cada dimensão da cesta) concluída nas emendas E1 a E14. Falta: (a) decidir se lazer e cultura entram na cesta como lista normativa revisada por mim (opção B) ou ficam fora (opção A); (b) o rascunho da lista de Outros, que eu reviso numa tabela do Doc antes do preço (critério leaf-1.1.2:G3).
- Pendência 3 (região de custo mediano na China e nos EUA) ainda não foi discutida.
- Pendência 9: na nuvem, gov.br, IBGE, BVS, BLS e data.stats.gov.cn recusaram acesso automatizado; a API SIDRA do IBGE funcionou.
- A execução (laço do PLAN.md) não começou; a tarefa 1.1.1 está pronta (READY).

Prepare esta máquina, nesta ordem:
1. Copie tools/unlazy para ~/.claude/skills/unlazy.
2. Rode npm ci e npx playwright install chromium.
3. Rode o gate-lint e o gate-check --status em todos os ledgers e me mostre o resultado.
4. As aprovações do unlazy valem por máquina: leia cada CHECK e aprove só os comandos do repositório (node tools/check.mjs e os scripts em tools/unlazy), primeiro as folhas, depois os ramos, depois a raiz.
5. O Stop hook já está autorizado: instale com node tools/unlazy/scripts/install-hooks.mjs --scope dwwf-f1. Aqui a sessão roda na raiz do repositório, então tools/stop-hook-dwwf.mjs não é necessário.

Primeira tarefa: auditoria completa do mod progresso-unlazy (tools/progresso-unlazy).
Objetivo do mod: aparecer na interface do Claude Code, como um painel ao lado da conversa, com as barras indentadas de projeto, etapas e tarefas, que se atualiza sozinho e expande e recolhe com clique. Esse é o critério que decide a auditoria, e só eu confirmo, olhando a tela: no terminal em tela cheia e na aba Code do app Desktop. A resposta em texto do /progresso é só reserva para onde nada desenha e não conta como sucesso; testes automáticos passando também não bastam.
Contexto: o mod foi escrito numa sessão na nuvem, onde mods não desenham; por isso o painel nunca foi visto na interface, só os testes automáticos passaram. Se ele não aparecer, descubra por quê (versão, instalação, largura, hooks pulados, desenho recusado) e corrija até aparecer.

Use o método unlazy: antes de auditar, escreva um ledger próprio em tools/progresso-unlazy/AUDITORIA-GATES.md (fora de .unlazy/, para entrar no git e não virar um segundo pipeline), com um critério por resultado, executável sempre que der, e rode o gate-lint nele. O primeiro critério é manual e meu: "André viu o painel na interface do Claude Code, no terminal e na aba Code do Desktop, com os números certos e atualizando sozinho". A auditoria não fecha sem ele.

Cubra pelo menos:
1. Versão: claude --version a partir de 2.1.287; no app Desktop, /status a partir de 2.1.286.
2. Documentação oficial: leia as páginas de mods em https://code.claude.com/docs/en/plugins/mods/ (overview, interface, events, api, reference e troubleshoot) e confronte o código com elas.
3. Checagem estática: claude plugin validate tools/progresso-unlazy, checagem de tipos com tsc e claude plugin test tools/progresso-unlazy.
4. Instalação: claude plugin marketplace add <caminho>\trabalhonomundo\tools\progresso-unlazy e claude plugin install progresso-unlazy@dwwf-mods; confirme em /plugin que o mod aparece ativo.
5. Terminal em tela cheia: o painel abre sozinho com 144 colunas ou mais; /progresso abre em qualquer largura; clique e teclado expandem e recolhem as etapas; os números batem com o gate-check --status; o painel muda sozinho depois de uma chamada de ferramenta; um subagente cuja descrição cite uma tarefa (por exemplo "teste 1.1.1") aparece pendurado nela; a linha de status mostra o resumo; /progresso recolher, /progresso 1.2 e /progresso ajuda respondem certo.
6. Aba Code do app Desktop: o mesmo roteiro.
7. Windows: caminhos, leitura de arquivos e o comando /progresso.
8. Pasta sem pipeline: o painel diz que não achou.
9. Desempenho: o mod relê os arquivos depois de toda chamada de ferramenta; meça se isso atrasa a sessão e ajuste se precisar.
10. Erros: rode com claude --debug e procure as linhas do progresso-unlazy (hook pulado, desenho recusado).

Para o que só eu consigo ver na tela, me peça para olhar e diga exatamente o que conferir.
Corrija cada defeito com teste, commit e push no main deste repositório.
No fim da auditoria, mostre a contagem de critérios cumpridos, não cumpridos e abandonados do ledger dela. Só então volte à cesta, começando pela pergunta do lazer e cultura.
```
