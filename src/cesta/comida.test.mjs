// Testes da comida pela norma da FAO (tarefa 1.1.2). Rodar: node --test "src/cesta/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { precoPorKcal, cestaDoLugar, fatorEnergia, GRUPOS } from "./comida.mjs";

const quase = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test("preço por kcal como comprado: arroz a 5,00 por kg com 358 kcal/100 g; banana com 64% comestível", () => {
  quase(precoPorKcal({ preco: "5.00", gramas: "1000" }, { kcal_100g: "358", parte_comestivel: "1" }), 5 / 3580);
  quase(precoPorKcal({ preco: "6.40", gramas: "1000" }, { kcal_100g: "100", parte_comestivel: "0.64" }), 6.4 / 640);
  assert.ok(Number.isNaN(precoPorKcal({ preco: "1", gramas: "0" }, { kcal_100g: "100" })));
});

test("a energia do dia soma 2.330 kcal em 11 alimentos", () => {
  assert.equal(Object.values(GRUPOS).reduce((s, g) => s + g.kcal, 0), 2330);
  assert.equal(Object.values(GRUPOS).reduce((s, g) => s + g.n, 0), 11);
});

test("em cada grupo entram os N mais baratos por kcal, cada um com a energia do grupo dividida por N", () => {
  const cand = (grupo, alimento, kcal = 100) => ({ grupo, alimento, kcal_100g: String(kcal), parte_comestivel: "1" });
  const preco = (alimento, p) => ({ alimento, preco: String(p), gramas: "100", situacao: "encontrado" });
  const candidatos = [
    cand("amilaceos", "arroz"), cand("amilaceos", "farinha"), cand("amilaceos", "macarrao"),
    cand("hortalicas", "a"), cand("hortalicas", "b"), cand("hortalicas", "c"),
    cand("frutas", "banana"), cand("frutas", "laranja"),
    cand("origem_animal", "ovo"), cand("origem_animal", "leite"),
    cand("leguminosas", "feijao"), cand("leguminosas", "soja"),
    cand("oleos", "soja_oleo"),
  ];
  const precos = [preco("arroz", 1), preco("farinha", 2), preco("macarrao", 3), preco("a", 1), preco("b", 1), preco("c", 1),
    preco("banana", 1), preco("laranja", 1), preco("ovo", 1), preco("leite", 1), preco("feijao", 5), preco("soja", 4), preco("soja_oleo", 1),
    { ...preco("arroz", 0.5), situacao: "nao_localizado" }];
  const r = cestaDoLugar(candidatos, precos);
  assert.deepEqual(r.faltas, []);
  assert.deepEqual(r.escolhidos.filter((e) => e.grupo === "amilaceos").map((e) => e.alimento), ["arroz", "farinha"]);
  assert.deepEqual(r.escolhidos.filter((e) => e.grupo === "leguminosas").map((e) => e.alimento), ["soja"]);
  quase(r.custoDia, 580 * 0.01 + 580 * 0.02 + 110 * 0.01 + 160 * 0.01 + 300 * 0.01 + 300 * 0.04 + 300 * 0.01);
});

test("grupo com menos alimentos com preço que o pedido vai para as faltas", () => {
  const r = cestaDoLugar([{ grupo: "oleos", alimento: "x", kcal_100g: "900" }], []);
  assert.ok(r.faltas.some((f) => /óleos/.test(f)));
  assert.ok(r.faltas.some((f) => /amiláceos: 0 de 2/.test(f)));
});

test("energia da família em múltiplos de 2.330 kcal", () => {
  const e = [{ pessoa: "adulto", kcal: "2330" }, { pessoa: "crianca_2", kcal: "1088" }, { pessoa: "crianca_8", kcal: "1764" }];
  quase(fatorEnergia("adulto1", e), 1);
  quase(fatorEnergia("ref4", e), (2 * 2330 + 1088 + 1764) / 2330);
  assert.throws(() => fatorEnergia("ref4", e.slice(0, 1)), /crianca_2/);
});
