# Gates: Vídeo de passagem

OWNS: docs/video/**, docs/prompts.md

Scope: um vídeo de slides com voz de IA, em português, que diz de onde veio o projeto, o que ele pode significar para a luta, até onde foi, o que dá para fazer e como ajudar, com um apêndice de prompts para estudar o projeto com uma IA, também em docs/prompts.md para copiar (E105)

- [ ] G0: this ledger states outcomes that can fail
  CHECK: node tools/unlazy/scripts/gate-lint.mjs .unlazy/dwwf-f1/gates/leaf-1.5.4.md
  EXPECT: LINT OK
  EVIDENCE: pending

- [ ] G1: the video file plays from start to end with the voice matching each slide, and its script covers the five parts the owner listed
  EVIDENCE: pending

- [ ] G2: o André assistiu ao vídeo e aprovou, ou as mudanças que ele pediu estão feitas
  QUEM: André, teste
  EVIDENCE: pending
