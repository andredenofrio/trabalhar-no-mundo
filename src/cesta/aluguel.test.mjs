// E122 e E123: no Brasil, quem aluga paga condomínio e IPTU, os mesmos da casa comprada. Confere as tabelas
// prontas (data/basket.csv e out/familias_cesta.csv) e o montador, linha a linha, nos 45 tipos de casa.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects } from "../dlh/csv.mjs";
import { montarCesta, ENCARGOS_INQUILINO, DONO_PREFIXO } from "./montar.mjs";

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const ler = (p) => readObjects(fs.readFileSync(path.join(raiz, p), "utf8"));
const basket = ler("data/basket.csv"), familias = ler("out/familias_cesta.csv");
const LUGARES_BR = ["BR-SP", "BR-MED", "BR-RICO", "BR-POBRE", "BR-RURAL", "BR-MEDALTA"];
const moradia = (r) => r.item === "moradia";
const doInquilino = (r) => r.requisito.startsWith(ENCARGOS_INQUILINO);

test("cada lugar do Brasil tem uma linha de condomínio e IPTU no aluguel, igual à da casa comprada", () => {
  for (const l of LUGARES_BR) for (const f of ["ref4", "adulto1"]) {
    const linhas = basket.filter((r) => r.recorte === l && r.familia === f && moradia(r));
    const cond = linhas.filter((r) => r.variante === "aluguel" && doInquilino(r));
    const dono = linhas.filter((r) => !r.variante && r.requisito.startsWith(DONO_PREFIXO));
    assert.equal(cond.length, 1, `${l} ${f}: ${cond.length} linhas de condomínio no aluguel`);
    assert.equal(dono.length, 1, `${l} ${f}: ${dono.length} linhas de custos do dono`);
    assert.equal(cond[0].custo_mensal, dono[0].custo_mensal, `${l} ${f}`);
    assert.ok(Number(cond[0].custo_mensal) > 0, `${l} ${f}: condomínio e IPTU zerados`);
    assert.match(cond[0].fonte_id, /cesta-br-lei-8245/);
    assert.equal(linhas.filter((r) => r.variante === "aluguel").length, 2, `${l} ${f}: aluguel com mais do que o anúncio, o condomínio e o IPTU`);
  }
});

test("fora do Brasil, o aluguel não leva condomínio nem IPTU, e em lugar nenhum o caminho da compra leva a linha do inquilino", () => {
  assert.equal(basket.filter((r) => doInquilino(r) && !LUGARES_BR.includes(r.recorte)).length, 0);
  assert.equal(basket.filter((r) => doInquilino(r) && r.variante !== "aluguel").length, 0);
});

test("nos 45 tipos de casa do Brasil, a moradia de quem aluga é o aluguel mais o condomínio e o IPTU, pela área do tipo", async () => {
  const { lerEntrada, composicoes, tiposDeCasa } = await import("../familias/cesta.mjs");
  const { linhas: todas } = montarCesta({ ...lerEntrada(raiz), familias: composicoes() });
  const compDe = new Map(tiposDeCasa().map((t) => [t.id, t.composicao])), porCaso = Map.groupBy(todas, (r) => `${r.recorte}|${r.familia}`);
  const linhas = (l, tipo) => porCaso.get(`${l}|${compDe.get(tipo)}`) || [];
  for (const l of LUGARES_BR) {
    const casos = familias.filter((r) => r.lugar === l && r.variante === "aluguel" && moradia(r));
    assert.equal(new Set(casos.map((r) => r.familia)).size, 45, `${l}: tipos de casa`);
    for (const c of casos) {
      const da = linhas(l, c.familia).filter((r) => moradia(r) && r.variante === "aluguel");
      const cond = da.filter(doInquilino), anuncio = da.filter((r) => !doInquilino(r));
      assert.equal(cond.length, 1, `${l} ${c.familia}`); assert.equal(anuncio.length, 1, `${l} ${c.familia}`);
      const dono = linhas(l, c.familia).find((r) => moradia(r) && !r.variante && r.requisito.startsWith(DONO_PREFIXO));
      assert.equal(cond[0].custo_mensal, dono.custo_mensal, `${l} ${c.familia}: condomínio e IPTU`);
      assert.ok(Math.abs(Number(c.custo_mensal) - Number(cond[0].custo_mensal) - Number(anuncio[0].custo_mensal)) < 0.02, `${l} ${c.familia}: ${c.custo_mensal}`);
    }
  }
});
