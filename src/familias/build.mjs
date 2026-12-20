#!/usr/bin/env node
// Refaz as três tabelas do "monte sua família", etapa 1 (E98, tarefa 1.4.3), com um comando só:
// out/familias_cesta.csv (cesta por item), out/familias_salarios.csv (salário líquido) e out/familias_horas.csv (horas).
// Uso: node src/familias/build.mjs [--root DIR] [--out DIR]   (sem --out, grava em <root>/out)
//
// Calcula as três antes de gravar: se uma falha (por exemplo, uma parte da cesta que a regra nova não soube calcular),
// nada é gravado. `node tools/check.mjs familias-horas` roda este comando numa pasta temporária e confere que as três
// tabelas de out/ saem iguais byte a byte.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { toCSV } from "../dlh/csv.mjs";
import { familiasCesta, tiposDeCasa, COLUNAS_FAMILIAS_CESTA } from "./cesta.mjs";
import { familiasSalarios, COLUNAS_FAMILIAS_SALARIOS } from "./salarios.mjs";
import { familiasHoras, COLUNAS_FAMILIAS_HORAS } from "./horas.mjs";

const args = process.argv.slice(2);
const opt = (k) => { const i = args.indexOf(k); return i === -1 ? null : args[i + 1]; };
const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."));
const out = path.resolve(opt("--out") || path.join(root, "out"));

try {
  const { rows: cesta, novas, erros } = familiasCesta(root);
  if (erros.length || novas.length) {
    for (const x of [...erros, ...novas.map((f) => `falta ${f.lugar} ${f.familia} ${f.item}: ${f.motivo}`)].slice(0, 30)) console.error(x);
    throw new Error(`cesta com ${erros.length} erros e ${novas.length} faltas novas`);
  }
  const salarios = familiasSalarios(root);
  const horas = familiasHoras(root, salarios);
  const tabelas = [["familias_cesta.csv", cesta, COLUNAS_FAMILIAS_CESTA], ["familias_salarios.csv", salarios, COLUNAS_FAMILIAS_SALARIOS], ["familias_horas.csv", horas, COLUNAS_FAMILIAS_HORAS]];
  fs.mkdirSync(out, { recursive: true });
  for (const [nome, rows, cols] of tabelas) fs.writeFileSync(path.join(out, nome), toCSV(rows, cols));
  console.log(`familias: ${tiposDeCasa().length} tipos de casa; ${tabelas.map(([nome, rows]) => `${nome} ${rows.length} linhas`).join(", ")}; em ${path.relative(root, out) || "."}`);
} catch (e) {
  console.error(`familias: ${e.message}; nada foi gravado`);
  process.exit(1);
}
