// Testes dos impostos estaduais e locais dos EUA, com valores calculados à mão (w = US$ 77.148 em Nova York;
// US$ 77.768 em Minnesota). Família de referência: filhos de 2 e 8 anos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { novaYork, minnesota, texas, indiana, pennsylvania, perdaoPA } from "./impostos_us_estados.mjs";

const perto = (a, b, tol = 0.02) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const w = 77148;

test("Nova York, solteiro", () => {
  const r = novaYork(w, "solteiro", 0, 0, [w]);
  // estado: 600 + 5,5% x 55.248 = 3.638,64; cidade: 1.813 + 3,876% x 19.148 = 2.555,18, menos 63 e 151,30
  perto(r.imposto, 3638.64 + 2340.88);
  perto(r.contribuicoes, 299.33 + 31.2);
  perto(r.transferencia, 0);
});

test("Nova York, casal com 1 salário: crédito estadual por filho cheio", () => {
  const r = novaYork(w, "casal", 1, 1, [w]);
  // tributável 59.098; estado 2.917,89 - 1.330; cidade 2.083,40 - 125 - 122,50
  perto(r.imposto, 1587.89 + 1835.9);
});

test("Nova York, casal com 2 salários: planilha de renda alta e crédito reduzido", () => {
  const r = novaYork(2 * w, "casal", 1, 1, [w, w]);
  // tributável 136.246; tabela 7.161,03; 5,5% = 7.493,53; fração 0,9329 -> 7.471,22; crédito 1.330 - 44 x 16,50 = 604
  // cidade: 3.264 + 3,876% x 46.246 = 5.056,49, menos 125 e 298,39
  perto(r.imposto, 6867.22 + 4633.1);
  perto(r.contribuicoes, 2 * (299.33 + 31.2));
});

test("Nova York com juros acima da dedução padrão: detalhada sem o imposto estadual", () => {
  const r = novaYork(w, "solteiro", 0, 0, [w], 17000);
  // tributável 60.148; estado 600 + 5,5% x 46.248 = 3.143,64; cidade 1.813 + 3,876% x 10.148 = 2.206,34,
  // menos 63 e a redução escolar 21 + 0,228% x 48.148 = 130,78
  perto(r.imposto, 3143.64 + 2012.56);
  // AGI de 250.000: a linha 46 tira 25% dos juros, 22.500; tributável 225.500; planilha 2: 8.553 + 6% x 63.950 + 333 + 807 = 13.530;
  // crédito por filho 1.330 - 16,5 x 140 = 0; cidade 3.264 + 3,876% x 135.500 = 8.515,98, menos 125 e 37 + 0,228% x 203.900 = 501,89
  perto(novaYork(250000, "casal", 1, 1, [125000, 125000], 30000).imposto, 13530 + 7889.09);
  // Solteiro com AGI de 120.000: detalhada 14.000 x (1 - 25% x 0,4) = 12.600; tributável 107.400; tabela 4.271 + 6% x 26.750 = 5.876;
  // planilha 7: 5.876 + (6.444 - 5.876) x 0,247 = 6.016,30; cidade 1.813 + 3,876% x 57.400 = 4.037,82, menos 63 e 21 + 0,228% x 95.400 = 238,51
  perto(novaYork(120000, "solteiro", 0, 0, [120000], 14000).imposto, 6016.30 + 3736.31);
});

test("Minnesota: casal com 2 filhos acima de US$ 70.232 não recebe crédito estadual", () => {
  const r = minnesota(77768, "casal", 2);
  // tributável 77.768 - 29.900 - 10.400 = 37.468, na primeira faixa: 5,35%
  perto(r.imposto, 0.0535 * 37468);
  perto(r.transferencia, 0);
});

test("Minnesota, renda mais baixa (tarefa 1.4.2): crédito por filho e da família que trabalha, reduzidos juntos", () => {
  // tributável 50.000 - 29.900 - 10.400 = 9.700: 518,95; crédito 2 x 1.750 + 4% x 9.480 - 12% x (50.000 - 37.910) = 2.428,40
  const r = minnesota(50000, "casal", 2);
  perto(r.imposto, 0);
  perto(r.transferencia, 2428.4 - 518.95);
});

test("Minnesota, solteiro", () => {
  // 77.768 - 14.950 = 62.818: 32.570 x 5,35% + 30.248 x 6,8%
  perto(minnesota(77768, "solteiro", 0).imposto, 1742.495 + 2056.864);
});

test("Texas sem imposto estadual", () => assert.equal(texas().imposto, 0));

test("Indiana: estado 3% e Fountain County 2,1% sobre a renda menos as isenções", () => {
  perto(indiana(50823, "solteiro", 0).imposto, 0.051 * 49823); // isenção de 1.000
  perto(indiana(50823, "casal", 2).imposto, 0.051 * 43823); // 2.000 + 2 x 1.000 + 2 x 1.500
  perto(indiana(101646, "casal", 2).imposto, 0.051 * 94646);
});

test("Indiana, caminho do aluguel: a dedução de até US$ 3.000 sai da mesma base", () => {
  perto(indiana(50823, "casal", 2, 3000).imposto, 0.051 * 40823);
});

test("Pensilvânia: perdão pelas tabelas 1 e 2 do Schedule SP de 2025", () => {
  assert.equal(perdaoPA(6500, "solteiro", 0), 1);
  assert.equal(perdaoPA(8750, "solteiro", 0), 0.1); // último degrau da tabela 1, sem filhos
  assert.equal(perdaoPA(8751, "solteiro", 0), 0);
  assert.equal(perdaoPA(27750, "chefe", 2), 0.1); // "single-parent, two-child family with income of up to $27,750"
  assert.equal(perdaoPA(32000, "casal", 2), 1);
  assert.equal(perdaoPA(32001, "casal", 2), 0.9);
  assert.equal(perdaoPA(34250, "casal", 2), 0.1); // "a family of four ... can earn up to $34,250"
  assert.equal(perdaoPA(34251, "casal", 2), 0);
  assert.equal(perdaoPA(53250, "casal", 4), 0.1); // último degrau da tabela 2, 4 filhos
});

test("Pensilvânia, solteiro: 3,07% e 1% sobre o salário menos o plano, US$ 52 e 0,07% do bruto", () => {
  const r = pennsylvania(72487 - 1923, "solteiro", 0, [72487]);
  // base 70.564: estado 2.166,31; município 705,64; LST 52; seguro-desemprego 50,74
  perto(r.imposto, 2166.3148 + 705.64 + 52);
  perto(r.contribuicoes, 50.7409);
  perto(r.transferencia, 0);
});

test("Pensilvânia, casal com 2 filhos e renda baixa: perdão de 100%, mas o imposto municipal fica", () => {
  const r = pennsylvania(30000 - 7115, "casal", 2, [30000]);
  perto(r.imposto, 228.85 + 52);
  perto(r.contribuicoes, 21);
});

test("Pensilvânia: a renda de elegibilidade é o bruto (o plano volta), e a LST só acima de US$ 12.000", () => {
  // bruto 32.999 > 32.000 + 750: 4 degraus, perdão de 60%; base 25.885; só o primeiro salário paga a LST
  const r = pennsylvania(33000 - 7115, "casal", 2, [21000, 12000 - 1]);
  perto(r.imposto, 0.0307 * 25885 * 0.4 + 258.85 + 52, 0.03);
});
