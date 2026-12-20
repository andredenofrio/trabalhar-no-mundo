// Testes da conta da China, com valores calculados à mão para Xangai (w = 12.577 元 por mês).
import { test } from "node:test";
import assert from "node:assert/strict";
import { casoCN, salarioPonderado } from "./impostos_cn.mjs";

const perto = (a, b, tol = 0.02) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const w = 12577;
const contrib = 12 * w * 0.155; // 8% + 2% + 0,5% + 5% = 23.393,22

test("adulto sozinho, caminho do financiamento: juros de 12.000 por ano", () => {
  const r = casoCN("CN-SH", w, "adulto1", 1);
  perto(r.contribuicoes, contrib);
  // 150.924 - 60.000 - 23.393,22 - 12.000 = 55.530,78: 10% - 2.520
  perto(r.imposto, 3033.08);
});

test("família com 1 salário: filhos e juros", () => {
  // 55.530,78 - 48.000 = 7.530,78 a 3%
  perto(casoCN("CN-SH", w, "ref4", 1).imposto, 225.92);
});

test("família com 2 salários: a divisão de menor imposto", () => {
  // cada um: 67.530,78 antes das deduções especiais; 60.000 a dividir em partes de 12.000;
  // o melhor é 36.000 para um (31.530,78 a 3%) e 24.000 para o outro (43.530,78: 10% - 2.520)
  perto(casoCN("CN-SH", w, "ref4", 2).imposto, 945.92 + 1833.08);
});

test("caminho do aluguel: 1.500 por mês nas capitais", () => {
  // 150.924 - 60.000 - 23.393,22 - 18.000 = 49.530,78
  perto(casoCN("CN-SH", w, "adulto1", 1, "aluguel").imposto, 2433.08);
  assert.throws(() => casoCN("CN-POBRE", 6990, "adulto1", 1, "aluguel"));
});

test("salário fora da base: a conta para", () => assert.throws(() => casoCN("CN-SH", 50000, "adulto1", 1)));

test("E75: salário ponderado pelo emprego das unidades não privadas e privadas", () => {
  perto(salarioPonderado({ naoPrivadas: 100000, privadas: 60000, empregNaoPrivadas: 1, empregPrivadas: 1 }), 80000);
  perto(salarioPonderado({ naoPrivadas: 100000, privadas: 60000, empregNaoPrivadas: 3, empregPrivadas: 1 }), 90000);
  perto(salarioPonderado({ naoPrivadas: 100000, privadas: 60000, empregNaoPrivadas: 5, empregPrivadas: 0 }), 100000);
  assert.throws(() => salarioPonderado({ naoPrivadas: 1, privadas: 1, empregNaoPrivadas: 0, empregPrivadas: 1 }), /E75/);
});
