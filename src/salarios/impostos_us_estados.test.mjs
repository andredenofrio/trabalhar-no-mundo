// Testes dos impostos estaduais e locais dos EUA, com valores calculados à mão (w = US$ 77.148 em Nova York;
// US$ 77.768 em Minnesota). Família de referência: filhos de 2 e 8 anos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { novaYork, minnesota, texas, indiana } from "./impostos_us_estados.mjs";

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
  assert.throws(() => novaYork(250000, "casal", 1, 1, [125000, 125000], 30000));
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
