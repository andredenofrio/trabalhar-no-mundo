# Gates: Revisão crítica dos dados

OWNS: docs/revisao-1.1.md

Scope: revisão completa e crítica da etapa 1.1 (inventário, cesta, salários, região mediana, estrutura de dados e lugares) antes do motor de horas, pedida pelo André em 12/11/2026 (emenda E67); o que a revisão mandar corrigir em arquivo de outra tarefa reabre aquela tarefa, por emenda

- [x] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.1.7.md
  EXPECT: LINT OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=cd89fc2b5ddf6c50195f70700b40fbc5f978ae35662a9ac3a179cff829b9ae9e; exit=0; EXPECT=matched; output-sha256=50343a76e19df8a76b491e0289c99d87efc4b61a2b999f70a54c507d4b89e2dd; output-bytes=543; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries

- [x] G1: docs/revisao-1.1.md lists the findings for each of the six data tasks, each with its evidence (file and line or number), its likely effect on the result and a proposal
  EVIDENCE: conferência do driver em 19/11/2026: docs/revisao-1.1.md lista 40 achados (M1 a M9, S1 a S11, C1 a C7, L1 a L8, F1 a F5), cobrindo as tarefas 1.1.1 a 1.1.6, cada um com a evidência (arquivo e linha ou número), o efeito provável no resultado e a proposta nas seções Moradia, Salários e horas, Comida e serviços, Listas e Fontes, e a situação de cada um na tabela do resumo

- [x] G2: every finding that changes a method or a number has André's answer recorded as an amendment in PLAN.md or sits in the Backlog with a trigger, and every error of the Claude's own work is fixed in the files
  EVIDENCE: conferência do driver em 19/11/2026: os 40 achados de docs/revisao-1.1.md têm situação fechada; os que mudam método ou número foram respondidos pelo André nas emendas E70 a E82 e E88, e por delegação dele (E83) nas E83 a E87; o resto do F2 está no Backlog (Futuro, gatilho fechamento); os erros do próprio Claude estão corrigidos nos arquivos (M2, M3, M7, M8, S6, S10, C1, C6, C7, L1, L6, F1, F2); conferências inventory, basket, wages, dlh e inputs OK

- [x] G3: after the fixes, basket and wages still cover the same recortes and resolve every source id together
  CHECK: node tools/check.mjs inputs
  EXPECT: INPUTS OK
  EVIDENCE: automatic-evidence=v1; definition-sha256=8a977702747e5e4986843bc67e82649edfef39f51f479604b60f307835fffb74; exit=0; EXPECT=matched; output-sha256=11cfc6e0ea3880d6b82e8972681667bb29f625514026a71f768a59db360e086a; output-bytes=10; shell=C:\WINDOWS\system32\cmd.exe; cwd=D:\Projetos\Pessoal\Trabalho no mundo; path=4ffffec80a36/42 entries
