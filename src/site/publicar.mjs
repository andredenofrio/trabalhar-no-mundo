#!/usr/bin/env node
// Versão pública do site (tarefa 1.3.4, emendas E94 e E145): monta deploy/ com a página das horas na entrada (index.html), o
// questionário, com o envio para o banco quando supabase/publico.json diz "envio": true (E150), e a página do método, cada uma como documento HTML completo, prontas para o Vercel
// pessoal do André. O endereço antigo cidades.html leva à entrada, com a cidade e as escolhas que vierem nele.
// O endereço do banco e a chave publicável vêm de supabase/publico.json (valores públicos por natureza: a chave só
// chama as funções enviar_resposta e medias; a tabela fica fechada). Uso: node src/site/publicar.mjs [--root DIR]
// Depois: vercel deploy --prod --yes, de dentro de deploy/ (o projeto do Vercel fica em deploy/.vercel).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { gerarQuestionario } from "./questionario.mjs";
import { gerarMetodo } from "./metodo.mjs";
import { gerarCidades } from "../cidades/pagina.mjs";

// O rodapé do site público: a licença (E148) e onde estão os dados e o código.
const REPO = "https://github.com/andredenofrio/trabalhar-no-mundo";
const RODAPE = `<footer class="licenca" style="padding:18px clamp(16px,3vw,56px) 40px;font-size:.88rem;line-height:1.5">Use e mude à vontade: textos e tabelas em <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.pt-br">CC BY-SA 4.0</a>, código em GPL 3. Se publicar a sua versão, diga de onde veio e deixe-a aberta. <a href="${REPO}">Todos os dados e contas estão no repositório</a>.</footer>`;

// A página gerada vem sem doctype, html, head e body (contrato da página publicada como Artifact); aqui ela ganha o
// documento inteiro, com o mesmo reset que o Artifact põe em volta.
export function documento(pagina) {
  const fim = pagina.indexOf("</style>");
  if (fim < 0) throw new Error("página sem <style>");
  const cabeca = pagina.slice(0, fim + "</style>".length), corpo = pagina.slice(fim + "</style>".length);
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px/1.4 system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>
${cabeca}
</head>
<body>${corpo}${RODAPE}</body>
</html>
`;
}

export function publicar(root) {
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "supabase", "publico.json"), "utf8"));
  if (!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(cfg.url) || !/^sb_publishable_/.test(cfg.chave)) throw new Error("supabase/publico.json sem endereço ou chave publicável");
  const dir = path.join(root, "deploy");
  fs.mkdirSync(dir, { recursive: true });
  const quiz = documento(gerarQuestionario(root, cfg.envio === false ? { url: "", chave: "", site: "" } : { url: cfg.url, chave: cfg.chave, site: cfg.site || "" }));
  const metodo = documento(gerarMetodo(root));
  const naEntrada = (h) => h.split('href="cidades.html').join('href="index.html');
  const antigo = `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Quantas horas para uma vida digna?</title>
<script>location.replace("index.html"+location.hash)</script><noscript><meta http-equiv="refresh" content="0;url=index.html"></noscript></head>
<body><p><a href="index.html">Quantas horas para uma vida digna?</a></p></body></html>
`;
  const arquivos = { "index.html": naEntrada(documento(gerarCidades(root).html)), "questionario.html": naEntrada(quiz), "metodo.html": naEntrada(metodo), "cidades.html": antigo };
  for (const [nome, html] of Object.entries(arquivos)) fs.writeFileSync(path.join(dir, nome), html);
  // O vercel link grava um .env.local com credencial: fica fora do git (e é apagado antes de publicar).
  fs.writeFileSync(path.join(dir, ".gitignore"), ".vercel\n.env*\n");
  return Object.fromEntries(Object.entries(arquivos).map(([n, h]) => [n, Math.round(Buffer.byteLength(h) / 1024)]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const i = args.indexOf("--root");
  const root = path.resolve(i >= 0 ? args[i + 1] : path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
  try {
    const tam = publicar(root);
    console.log(`deploy/: ${Object.entries(tam).map(([n, k]) => `${n} ${k} KB`).join(", ")}`);
  } catch (e) {
    console.error(`publicar: ${e.message}`);
    process.exit(1);
  }
}
