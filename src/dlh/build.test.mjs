// Teste de ponta a ponta: o build gera out/dlh.csv a partir de uma cesta e de
// salários de mentira, e `tools/check.mjs dlh` aceita o resultado. Roda numa
// cópia do repositório em pasta temporária (contract/, data/*.csv e o check),
// para não tocar nos arquivos reais. Rodar: node --test "src/dlh/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "./csv.mjs";

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ITENS = ["comida", "moradia", "saude", "educacao", "transporte", "energia", "agua", "comunicacao", "outros", "lazer", "reserva"];

function montarRaiz() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "wwf-motor-"));
  fs.mkdirSync(path.join(tmp, "tools"));
  fs.copyFileSync(path.join(REPO, "tools", "check.mjs"), path.join(tmp, "tools", "check.mjs"));
  for (const dir of ["contract", "data"]) {
    fs.mkdirSync(path.join(tmp, dir));
    for (const f of fs.readdirSync(path.join(REPO, dir)).filter((x) => x.endsWith(".csv"))) {
      if (dir === "data" && /^(basket|wages)\.csv$/.test(f)) continue;
      fs.copyFileSync(path.join(REPO, dir, f), path.join(tmp, dir, f));
    }
  }
  const lugares = readObjects(fs.readFileSync(path.join(tmp, "contract", "lugares.csv"), "utf8")).map((r) => r.lugar);
  const fonte = readObjects(fs.readFileSync(path.join(tmp, "data", "fontes.csv"), "utf8"))[0].fonte_id;
  const basket = [];
  for (const lugar of lugares) for (const familia of ["ref4", "adulto1"]) {
    ITENS.forEach((item, i) => {
      const custo = (familia === "ref4" ? 300 : 120) + 10 * i;
      basket.push({ recorte: lugar, familia, item, requisito: "teste", quantidade: "1", unidade: "mês", preco_unit: String(custo), custo_mensal: String(custo), fonte_id: fonte, variante: "" });
    });
    if (familia === "ref4") {
      basket.push({ recorte: lugar, familia, item: "creche", requisito: "teste", quantidade: "1", unidade: "mês", preco_unit: "500", custo_mensal: "500", fonte_id: fonte, variante: "" });
      basket.push({ recorte: lugar, familia, item: "transporte", requisito: "teste", quantidade: "1", unidade: "mês", preco_unit: "900", custo_mensal: "900", fonte_id: fonte, variante: "carro" });
    }
    basket.push({ recorte: lugar, familia, item: "moradia", requisito: "teste", quantidade: "1", unidade: "mês", preco_unit: "700", custo_mensal: "700", fonte_id: fonte, variante: "aluguel" });
  }
  const colsB = ["recorte", "familia", "item", "requisito", "quantidade", "unidade", "preco_unit", "custo_mensal", "fonte_id", "variante"];
  fs.writeFileSync(path.join(tmp, "data", "basket.csv"), toCSV(basket, colsB));
  // E59: uma linha por lugar, grupo e caso (família e número de trabalhadores), valores por trabalhador;
  // a família com 1 trabalhador tem salário líquido maior (imposto com dependentes). E60: a linha
  // `aluguel` (dedução do caminho do aluguel) só vale na variante aluguel da cesta.
  const casos = [["adulto1", "1", "2000", "1800", "10"], ["ref4", "1", "2200", "1980", "11"], ["ref4", "2", "2000", "1800", "10"]];
  const wages = lugares.flatMap((lugar) => casos.flatMap(([familia, trabalhadores, bruto, liquido, hora]) => [
    { recorte: lugar, grupo: "referencia", familia, trabalhadores, variante: "aluguel", salario_mensal_bruto: "2400", descontos_pct: "10", salario_mensal_liquido: "2160", horas_mes: "180", salario_hora_liquido: "12", fonte_ids: fonte },
    { recorte: lugar, grupo: "referencia", familia, trabalhadores, variante: "", salario_mensal_bruto: bruto, descontos_pct: "10", salario_mensal_liquido: liquido, horas_mes: "180", salario_hora_liquido: hora, fonte_ids: fonte },
    { recorte: lugar, grupo: "horas_lei", familia, trabalhadores, variante: "", salario_mensal_bruto: "1500", descontos_pct: "10", salario_mensal_liquido: "1350", horas_mes: "150", salario_hora_liquido: "9", fonte_ids: fonte },
  ]));
  fs.writeFileSync(path.join(tmp, "data", "wages.csv"), toCSV(wages, Object.keys(wages[0])));
  return tmp;
}

const rodar = (tmp, script, args) => {
  try { return { code: 0, out: execFileSync(process.execPath, [script, ...args], { cwd: tmp, encoding: "utf8", stdio: "pipe" }) }; }
  catch (e) { return { code: e.status ?? 1, out: String(e.stdout || "") + String(e.stderr || "") }; }
};

test("build gera dlh.csv e check.mjs dlh aceita, com família de 1 e de 2 trabalhadores (E52) e variante carro", () => {
  const tmp = montarRaiz();
  try {
    const b = rodar(tmp, path.join(REPO, "src", "build.mjs"), ["--root", tmp]);
    assert.equal(b.code, 0, b.out);
    const c = rodar(tmp, path.join(tmp, "tools", "check.mjs"), ["dlh"]);
    assert.equal(c.code, 0, c.out);
    assert.match(c.out, /DLH OK/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test("build gera validation.csv com as estimativas publicadas do inventário, e check.mjs validation aceita", () => {
  const tmp = montarRaiz();
  try {
    assert.equal(rodar(tmp, path.join(REPO, "src", "build.mjs"), ["--root", tmp]).code, 0);
    // Lugar sem estimativa publicada passa só se o inventário registra a busca como
    // nao_localizado (hoje Hengshui e Tancheng); a conta de cada linha tem de fechar.
    const c = rodar(tmp, path.join(tmp, "tools", "check.mjs"), ["validation"]);
    assert.equal(c.code, 0, c.out);
    assert.match(c.out, /VALIDATION OK/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test("check.mjs validation ainda acusa lugar sem estimativa e sem busca registrada", () => {
  const tmp = montarRaiz();
  try {
    assert.equal(rodar(tmp, path.join(REPO, "src", "build.mjs"), ["--root", tmp]).code, 0);
    const f = path.join(tmp, "data", "observacoes.csv");
    const rows = readObjects(fs.readFileSync(f, "utf8"));
    const sem = rows.filter((r) => !(r.indicador === "salario_digno_publicado" && r.lugar === "CN-POBRE"));
    fs.writeFileSync(f, toCSV(sem, Object.keys(rows[0])));
    const c = rodar(tmp, path.join(tmp, "tools", "check.mjs"), ["validation"]);
    assert.notEqual(c.code, 0);
    assert.match(c.out, /validation: falta CN-POBRE/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

function adulterar(alvo) {
  const tmp = montarRaiz();
  try {
    assert.equal(rodar(tmp, path.join(REPO, "src", "build.mjs"), ["--root", tmp]).code, 0);
    const f = path.join(tmp, "out", "dlh.csv");
    const rows = readObjects(fs.readFileSync(f, "utf8"));
    const r = rows.find(alvo);
    assert.ok(r, "linha alvo não existe no dlh.csv");
    r.comprometimento_pct = String(Number(r.comprometimento_pct) * 1.6);
    fs.writeFileSync(f, toCSV(rows, Object.keys(rows[0])));
    return rodar(tmp, path.join(tmp, "tools", "check.mjs"), ["dlh"]);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}

test("check.mjs dlh recusa um comprometimento adulterado no principal", () => {
  const c = adulterar((r) => r.variante === "");
  assert.notEqual(c.code, 0);
  assert.match(c.out, /comprometimento/);
});

test("check.mjs dlh confere também o cenário do lado do salário", () => {
  const c = adulterar((r) => r.variante === "horas_lei");
  assert.notEqual(c.code, 0);
  assert.match(c.out, /horas_lei.*comprometimento/);
});

test("check.mjs dlh confere a variante aluguel com o salário da linha aluguel (E60)", () => {
  const c = adulterar((r) => r.variante === "aluguel");
  assert.notEqual(c.code, 0);
  assert.match(c.out, /aluguel.*comprometimento/);
});

test("check.mjs dlh recusa um abatimento do fundo de habitação adulterado (E55)", () => {
  const tmp = montarRaiz();
  try {
    assert.equal(rodar(tmp, path.join(REPO, "src", "build.mjs"), ["--root", tmp]).code, 0);
    const f = path.join(tmp, "out", "dlh.csv");
    const rows = readObjects(fs.readFileSync(f, "utf8"));
    const r = rows.find((x) => Number(x.abatimento_fundo) > 0);
    assert.ok(r, "nenhuma linha com abatimento do fundo");
    r.abatimento_fundo = String(Number(r.abatimento_fundo) * 2);
    fs.writeFileSync(f, toCSV(rows, Object.keys(rows[0])));
    const c = rodar(tmp, path.join(tmp, "tools", "check.mjs"), ["dlh"]);
    assert.notEqual(c.code, 0);
    assert.match(c.out, /abatimento do fundo/);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});
