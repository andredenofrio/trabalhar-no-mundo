// E133: o tempo até o trabalho sai das cópias das três fontes, e o método das faixas do IBGE reproduz a média publicada nos EUA.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { caminhos, validar, viagensMes } from "./caminho.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
test("18 lugares, três sem dado, e os números das fontes", () => {
  const c = caminhos(root);
  assert.equal(Object.keys(c).length, 18);
  assert.deepEqual(Object.keys(c).filter((k) => c[k] === null).sort(), ["CN-MEDALTA", "CN-POBRE", "CN-RURAL"]);
  assert.deepEqual([c["CN-SH"], c["CN-RICO"], c["CN-MED"]], [39, 34, 34]);
  assert.equal(Math.round(c["US-NY"] * 10) / 10, 35.6);
  assert.ok(c["BR-SP"] > c["BR-RICO"] && c["BR-RICO"] > c["BR-MEDALTA"] && c["BR-MEDALTA"] > c["BR-POBRE"]);
});
test("o método das faixas erra até 5% onde a média é publicada, e as viagens são as da conta do ônibus", () => {
  assert.ok(validar(root) <= 0.05, String(validar(root)));
  for (const [p, v] of [["BR", 40.69], ["US", 41.65], ["CN", 41.82]]) assert.ok(Math.abs(viagensMes(p) - v) < 0.01, p); // 43,48 menos as férias (E135)
});
