// Testes da conta do Brasil com valores calculados à mão para m = R$ 3.004,76 (mediana da RAIS 2025 em São Paulo).
import { test } from "node:test";
import assert from "node:assert/strict";
import { inss, anoTrabalhadorBR, casoBR } from "./impostos_br.mjs";

const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const m = 3004.76;

test("INSS por faixa", () => {
  perto(inss(1518), 113.85);
  perto(inss(m), 253.98); // 113,85 + 114,83 + 25,31
  perto(inss(10000), inss(8157.41)); // teto
});

test("adulto sozinho: 13º com imposto à parte e ajuste anual pelo desconto simplificado", () => {
  const r = anoTrabalhadorBR(m, 0);
  perto(r.bruto, 40063.47);
  perto(r.contribuicoes, 3421.99);
  // ajuste: (37.058,71 - 7.411,74) x 7,5% - 2.135,04 = 88,48; 13º: (3.004,76 - 253,98) x 7,5% - 182,16 = 24,15
  perto(r.imposto, 112.63);
  perto(r.liquido, 36528.84);
});

test("família com 1 trabalhador: 3 dependentes zeram o imposto nesse salário", () => {
  perto(casoBR(m, "ref4", 1).imposto, 0);
});

test("família com 2 trabalhadores: os filhos ficam com um só, que dá menos imposto", () => {
  const r = casoBR(m, "ref4", 2);
  perto(r.imposto, 65.5 + 112.63); // 2 dependentes num, nenhum no outro
  perto(r.bruto, 2 * 40063.47);
});

test("caso inválido", () => assert.throws(() => casoBR(m, "adulto1", 2)));
