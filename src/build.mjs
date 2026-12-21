#!/usr/bin/env node
// Build do WWF fase 1: lê as entradas e gera as tabelas de saída.
// Uso: node src/build.mjs [--root DIR] [--out DIR]
//   --root  raiz do repositório (padrão: a pasta acima de src/)
//   --out   pasta das saídas (padrão: <root>/out)
// Gera out/dlh.csv (motor de horas, tarefa 1.2.1), out/validation.csv (comparação com
// estimativas publicadas) e out/ppp_audit.csv (auditoria da PPC, tarefa 1.2.3, E88 e E89).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "./dlh/csv.mjs";
import { calcularDlh, COLUNAS_DLH } from "./dlh/motor.mjs";
import { calcularValidacao, COLUNAS_VALIDACAO } from "./dlh/validacao.mjs";
import { brutoDoLiquidoBR } from "./salarios/impostos_br.mjs";
import { calcularAuditoria, COLUNAS_PPP } from "./ppp/auditoria.mjs";

const args = process.argv.slice(2);
const opt = (name) => { const i = args.indexOf(name); return i === -1 ? null : args[i + 1]; };
const root = path.resolve(opt("--root") || path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
const out = path.resolve(opt("--out") || path.join(root, "out"));

const ler = (rel) => {
  const f = path.join(root, rel);
  if (!fs.existsSync(f)) throw new Error(`${rel}: arquivo não existe`);
  return readObjects(fs.readFileSync(f, "utf8"));
};

try {
  const lugares = ler("contract/lugares.csv");
  const basket = ler("data/basket.csv");
  const dlh = calcularDlh({ lugares, basket, wages: ler("data/wages.csv") });
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, "dlh.csv"), toCSV(dlh, COLUNAS_DLH));
  console.log(`dlh.csv: ${dlh.length} linhas em ${out}`);
  const publicados = ler("data/observacoes.csv").filter((r) => r.indicador === "salario_digno_publicado");
  const indices = fs.existsSync(path.join(root, "src/cesta/dados/inflacao.csv")) ? ler("src/cesta/dados/inflacao.csv") : null;
  const validacao = calcularValidacao({ dlh, wages: ler("data/wages.csv"), publicados, basket, indices, brutoDoLiquido: { BR: brutoDoLiquidoBR } });
  fs.writeFileSync(path.join(out, "validation.csv"), toCSV(validacao, COLUNAS_VALIDACAO));
  console.log(`validation.csv: ${validacao.length} linhas em ${out}`);
  // A auditoria da PPC só roda com a tabela da PPC; sem ela (como nas cópias de teste do motor), o build avisa e
  // não gera out/ppp_audit.csv, e `check.mjs repro` acusa a falta.
  if (fs.existsSync(path.join(root, "src/ppp/dados/ppc.csv"))) {
    const ppp = calcularAuditoria({ basket, dlh, lugares, ppc: ler("src/ppp/dados/ppc.csv"), indices });
    fs.writeFileSync(path.join(out, "ppp_audit.csv"), toCSV(ppp, COLUNAS_PPP));
    console.log(`ppp_audit.csv: ${ppp.length} linhas em ${out}`);
  } else console.log("ppp_audit.csv: não gerado, falta src/ppp/dados/ppc.csv");
} catch (e) {
  console.error(`build: ${e.message}`);
  process.exit(1);
}
