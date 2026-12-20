#!/usr/bin/env node
// Stop hook do DWWF. A sessão do Claude Code pode rodar fora da raiz deste
// repositório (numa sessão na nuvem aberta em outro repositório, por exemplo), e o
// stop-hook do unlazy procura o pipeline no cwd da sessão. Este script troca o cwd
// do evento pela raiz deste repositório e repassa tudo ao stop-hook, sem mudar mais nada.
// O argumento --unlazy-hook-v2 na linha de comando só serve para o
// install-hooks.mjs --uninstall reconhecer o handler; aqui ele é ignorado.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HOOK = path.join(ROOT, "tools", "unlazy", "scripts", "stop-hook.mjs");

let payload = {};
try { payload = JSON.parse(readFileSync(0, "utf8") || "{}"); }
catch { process.exit(0); }
if (!payload || typeof payload !== "object" || Array.isArray(payload)) process.exit(0);
payload.cwd = ROOT;

const r = spawnSync(process.execPath, [HOOK, "--scope", "dwwf-f1"], {
  input: JSON.stringify(payload), encoding: "utf8", cwd: ROOT, timeout: 15000,
});
if (r.stdout) process.stdout.write(r.stdout);
if (r.stderr) process.stderr.write(r.stderr);
// Se o hook do unlazy falhar ou estourar o tempo, não prende a sessão.
process.exit(r.status === null ? 0 : r.status);
