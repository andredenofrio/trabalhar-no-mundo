// Testes da parte federal dos EUA, com valores calculados à mão para w = US$ 77.148 (mediana de tempo integral
// da região de Nova York, ACS 2025) e para um salário baixo, em que sobra crédito por filho reembolsável.
import { test } from "node:test";
import assert from "node:assert/strict";
import { fica, federalUS, eitc } from "./impostos_us.mjs";

const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const w = 77148;

test("FICA: 7,65% abaixo do teto da previdência", () => perto(fica(w), 5901.82));

test("adulto sozinho declara como solteiro", () => {
  const r = federalUS(w, "adulto1", 1);
  // (77.148 - 15.750) = 61.398: 1.192,50 + 4.386 + 12.923 x 22% = 8.421,56
  perto(r.imposto, 8421.56);
  perto(r.reembolsavel, 0);
});

test("casal com 1 salário: o crédito por filho reduz o imposto", () => {
  const r = federalUS(w, "ref4", 1);
  // (77.148 - 31.500) = 45.648: 2.385 + 21.798 x 12% = 5.000,76; menos 4.400
  perto(r.imposto, 600.76);
  perto(r.reembolsavel, 0);
});

test("casal com 2 salários declara junto", () => {
  const r = federalUS(w, "ref4", 2);
  // 154.296 - 31.500 = 122.796: 2.385 + 8.772 + 25.846 x 22% = 16.843,12; menos 4.400
  perto(r.imposto, 12443.12);
  perto(r.contribuicoes, 2 * 5901.82);
});

test("dedução detalhada quando passa da padrão: juros mais impostos locais (E61)", () => {
  const r = federalUS(w, "adulto1", 1, { juros: 20000, salt: 5000 });
  // 77.148 - 25.000 = 52.148: 1.192,50 + 4.386 + 3.673 x 22%
  perto(r.imposto, 6386.56);
  assert.equal(r.detalhada, true);
  // abaixo da padrão do casal (31.500), fica a padrão
  perto(federalUS(w, "ref4", 1, { juros: 20000, salt: 5000 }).imposto, 600.76);
});

test("salário baixo: o crédito zera o imposto e a sobra reembolsável é paga em dinheiro (entra no líquido, E78)", () => {
  const r = federalUS(30000, "ref4", 1);
  perto(r.imposto, 0);
  // imposto bruto: (30.000 - 31.500) < 0, então 0; reembolsável: min(3.400; 15% x 27.500 = 4.125; 4.400) = 3.400
  perto(r.reembolsavel, 3400);
});

test("plano de saúde do empregador descontado antes do imposto: sai da base do imposto e da FICA (revisão 1.1.7, S10)", () => {
  const premio = 6000;
  const r = federalUS(w, "adulto1", 1, { antesDoImposto: premio });
  // (77.148 - 6.000 - 15.750) = 55.398: 1.192,50 + 4.386 + 6.923 x 22% = 7.101,56
  perto(r.imposto, 7101.56);
  perto(r.contribuicoes, fica(w - premio));
  perto(r.agi, w - premio);
  // no casal com 2 salários, o prêmio da família sai do salário de um só
  const d = federalUS(w, "ref4", 2, { antesDoImposto: premio });
  perto(d.contribuicoes, fica(w - premio) + fica(w));
  perto(d.agi, 2 * w - premio);
});

test("E78: EITC de 2025, casal com 2 filhos: máximo de 7.152 até o início da redução e zero a partir de 64.430", () => {
  perto(eitc(20000, 20000, "casal", 2), 7152);
  perto(eitc(51449, 51449, "casal", 2), 7152 - 0.2106 * (51449 - (64430 - 7152 / 0.2106)));
  perto(eitc(64430, 64430, "casal", 2), 0);
  perto(eitc(10000, 10000, "casal", 2), 4000);        // na entrada, 40% da renda do trabalho
  perto(eitc(45000, 45000, "solteiro", 0), 0);
  perto(federalUS(51449, "ref4", 1).eitc, eitc(51449, 51449, "casal", 2));
});
