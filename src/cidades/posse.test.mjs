// E136: a parte das casas em cada situação sai das cópias das fontes, nas 18 cidades.
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { posses } from "./posse.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
test("18 cidades; China sem separar a prestação", () => {
  const p = posses(root);
  assert.equal(Object.keys(p).length, 18);
  const uma = (x) => Object.fromEntries(Object.entries(x).filter(([, v]) => typeof v === "number").map(([k, v]) => [k, Math.round(10 * v) / 10]));
  assert.deepEqual(uma(p["BR-MEDALTA"]), { a: 28.3, c: 20.6, d: 48 });
  assert.deepEqual(uma(p["US-MEDALTA"]), { a: 23.1, c: 44.1, d: 32.8 });
  assert.deepEqual(uma(p["CN-SH"]), { a: 35.9, p: 61.6 });
  assert.deepEqual([p["CN-MED"].p, p["US-POBRE"].a].map(Math.round), [82, 37]);
  for (const [id, x] of Object.entries(p)) assert.equal(id.startsWith("CN"), x.p !== undefined, id);
});
