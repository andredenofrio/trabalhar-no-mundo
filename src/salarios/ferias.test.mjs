// Testes das férias descontadas das horas (E135), com valores calculados à mão.
import { test } from "node:test";
import assert from "node:assert/strict";
import { FERIAS, FONTES_FERIAS, parteDeFerias, semanasDeTrabalhoMes, viagensDeTrabalhoMes } from "./ferias.mjs";

const perto = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);

test("Brasil: 30 dias corridos para os 78,2% com 1 ano ou mais no emprego", () => {
  perto(parteDeFerias("BR"), 0.0642, 0.0001); // 0,782 × 30 ÷ 365,25
});

test("EUA: dias úteis por tempo de casa, para os 93% que têm férias pagas", () => {
  // 32,2% × 11 + 20,9% × 16 + 16,1% × 18 + 10,2% × 20 = 11,824; × 0,93 = 10,996 dias; ÷ 260,89 dias úteis do ano
  perto(FERIAS.US.dias, 10.996, 0.001);
  perto(parteDeFerias("US"), 0.0421, 0.0001);
});

test("China: 10 dias úteis em média", () => {
  perto(parteDeFerias("CN"), 0.0383, 0.0001); // 10 ÷ 260,89
});

test("semanas de trabalho num mês médio: 4,348 menos as férias", () => {
  perto(semanasDeTrabalhoMes("BR"), 4.0689, 0.0002);
  perto(42.75 * semanasDeTrabalhoMes("BR"), 173.95, 0.02);
  perto(41.9 * semanasDeTrabalhoMes("US"), 174.51, 0.02);
  perto(48.6 * semanasDeTrabalhoMes("CN"), 203.22, 0.02);
  perto(viagensDeTrabalhoMes("BR"), 40.69, 0.01); // 43,48 menos 6,42%
});

test("a regra é a mesma nos três países, e um país sem regra para a conta", () => {
  assert.deepEqual(Object.keys(FERIAS).sort(), ["BR", "CN", "US"]);
  for (const p of Object.keys(FERIAS)) assert.ok(FONTES_FERIAS[p].length > 0, `${p} sem fonte`);
  assert.throws(() => parteDeFerias("XX"), /férias/);
});
