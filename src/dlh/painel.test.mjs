// O painel (data/dwi.csv) repete as horas do lugar mediano à mão: elas têm de ser as de out/dlh.csv.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects } from "./csv.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ler = (f) => readObjects(fs.readFileSync(path.join(root, f), "utf8"));

test("as horas do painel são as do motor, no lugar mediano de cada país", () => {
  const dlh = ler("out/dlh.csv"), painel = ler("data/dwi.csv").filter((r) => r.indicador === "horas_vida_digna_lugar_mediano");
  assert.equal(painel.length, 3);
  for (const { pais, valor } of painel) {
    const r = dlh.find((x) => x.recorte === `${pais}-MED` && x.familia === "ref4" && x.trabalhadores === "2" && x.cenario === "sem_creche" && !x.variante);
    assert.ok(Math.abs(Number(valor) - Number(r.dlh_horas)) <= 0.051, `${pais}: data/dwi.csv tem ${valor}, e out/dlh.csv dá ${r.dlh_horas}; copie o valor novo para data/dwi.csv`);
  }
});
