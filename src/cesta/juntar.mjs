#!/usr/bin/env node
// Junta os preços coletados pelos subagentes da E41 em data/precos_cesta.csv.
// Uso: node src/cesta/juntar.mjs <pasta dos agentes> [--root DIR]
// A pasta tem pais/<BR|CN|US>/precos.csv e cidade/<lugar>/precos.csv, no formato
// das instruções da tarefa (1.1.2/INSTRUCOES.md). O script não muda nenhum valor:
// só acrescenta o país, um fonte_id por registro e ordena.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";

export const COLUNAS_PRECOS = [
  "fonte_id", "linha", "item", "para_quem", "pais", "lugar", "produto", "preco", "moeda", "unidade_preco",
  "pecas_por_preco", "loja", "link", "consultado_em", "tipo_dado", "situacao", "por_que", "observacao",
];

export function juntar(pasta) {
  const out = [];
  for (const [tipo, sub] of [["pais", "pais"], ["cidade", "cidade"]]) {
    const dir = path.join(pasta, sub);
    if (!fs.existsSync(dir)) continue;
    for (const nome of fs.readdirSync(dir).sort()) {
      const f = path.join(dir, nome, "precos.csv");
      if (!fs.existsSync(f)) continue;
      const pais = tipo === "pais" ? nome : nome.slice(0, 2);
      const rows = readObjects(fs.readFileSync(f, "utf8").replace(/^﻿/, ""));
      rows.forEach((r, i) => {
        const lugar = tipo === "pais" ? "nacional" : nome;
        out.push({
          ...r, pais, lugar,
          fonte_id: `cesta-${(tipo === "pais" ? pais + "-nacional" : nome).toLowerCase()}-${r.linha}-${i + 1}`,
        });
      });
    }
  }
  return out.sort((a, b) => a.pais.localeCompare(b.pais) || a.lugar.localeCompare(b.lugar) || Number(a.linha) - Number(b.linha));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const pasta = args[0];
  const i = args.indexOf("--root");
  const root = path.resolve(i === -1 ? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..") : args[i + 1]);
  if (!pasta) { console.error("uso: node src/cesta/juntar.mjs <pasta dos agentes> [--root DIR]"); process.exit(1); }
  const rows = juntar(pasta);
  fs.writeFileSync(path.join(root, "data", "precos_cesta.csv"), toCSV(rows, COLUNAS_PRECOS));
  console.log(`precos_cesta.csv: ${rows.length} registros`);
}
