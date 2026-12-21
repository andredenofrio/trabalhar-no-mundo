// Testes da conta do Brasil com valores calculados à mão para m = R$ 3.004,76 (mediana da RAIS 2025 em São Paulo).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { readObjects } from "../dlh/csv.mjs";
import { inss, anoTrabalhadorBR, casoBR, casoBRCasa, beneficiosBR, salarioDoMes } from "./impostos_br.mjs";

const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const m = 3004.76;

test("INSS por faixa", () => {
  perto(inss(1518), 113.85);
  perto(inss(m), 253.98); // 113,85 + 114,83 + 25,31
  perto(inss(10000), inss(8157.41)); // teto
});

test("adulto sozinho: 13º com imposto à parte e ajuste anual pelo desconto simplificado", () => {
  const r = anoTrabalhadorBR(m, 0);
  // terço de férias de 78,2% das pessoas: 0,782 x 3.004,76 / 3 = 783,24 (E141)
  perto(r.bruto, 39845.12); // 13 x 3.004,76 + 783,24
  perto(r.contribuicoes, 3395.79);
  // ajuste: (36.840,36 - 7.368,07) x 7,5% - 2.135,04 = 75,38; 13º: (3.004,76 - 253,98) x 7,5% - 182,16 = 24,15
  perto(r.imposto, 99.53);
  perto(r.liquido, 36349.8);
});

test("família com 1 trabalhador: 3 dependentes zeram o imposto nesse salário", () => {
  perto(casoBR(m, "ref4", 1).imposto, 0);
});

test("família com 2 trabalhadores: os filhos ficam com um só, que dá menos imposto", () => {
  const r = casoBR(m, "ref4", 2);
  perto(r.imposto, 51.09 + 99.53); // 2 dependentes num, nenhum no outro
  perto(r.bruto, 2 * 39845.12);
});

test("salário-família e abono do PIS: os limites de 2025 (E139)", () => {
  assert.deepEqual(beneficiosBR(1906.04, 2), { salarioFamilia: 1560, abono: 1518 }); // 12 × R$ 65 × 2 filhos
  assert.deepEqual(beneficiosBR(1906.05, 2), { salarioFamilia: 0, abono: 1518 });
  assert.deepEqual(beneficiosBR(2874, 2), { salarioFamilia: 0, abono: 1518 });
  assert.deepEqual(beneficiosBR(2874.01, 2), { salarioFamilia: 0, abono: 0 });
  assert.equal(beneficiosBR(1518, 0).salarioFamilia, 0);
});

test("Bom Jardim: pai e mãe recebem os dois benefícios, e o líquido sobe só por eles", () => {
  const w = 1836.11, r = casoBR(w, "ref4", 2), sem = anoTrabalhadorBR(w, 0);
  perto(r.beneficios, 2 * (1560 + 1518)); // 6.156 por ano, 256,50 por mês de cada um
  perto(r.liquido, 2 * sem.liquido + 6156); // nesse salário não há imposto
  perto(casoBR(w, "ref4", 1).beneficios, 3078);
  perto(casoBR(w, "adulto1", 1).beneficios, 1518);
  perto(casoBRCasa(w, { adultos: 2, trabalhadores: 2, filhos: 0 }).beneficios, 3036);
});

test("o terço de férias sai da média da RAIS e entra uma vez só no ano (E141)", () => {
  const rais = 2895.47, w = salarioDoMes(rais); // Capivari
  perto(w, 2833.91);
  perto(anoTrabalhadorBR(w, 0).bruto, 12 * rais + w); // a média da RAIS vezes 12, mais o 13º
  assert.equal(beneficiosBR(w, 2).abono, 1518); // sem o terço, fica abaixo de R$ 2.874
});

test("acima dos limites nada muda", () => assert.equal(casoBR(m, "ref4", 2).beneficios, 0));

test("data/wages.csv traz os benefícios de cada caso, e zero fora do Brasil", () => {
  const ler = (f) => readObjects(fs.readFileSync(new URL(`../../${f}`, import.meta.url), "utf8")), linhas = ler("data/wages.csv");
  const rais = new Map(ler("src/salarios/rais/rais2025_resumo.csv").map((r) => [r.lugar, Number(r.mediana_rem_media_mensal)]));
  for (const r of linhas) {
    assert.ok(r.beneficios_mensal !== undefined && r.beneficios_mensal !== "", `${r.recorte}: sem beneficios_mensal`);
    const n = Number(r.trabalhadores), esperado = r.recorte.startsWith("BR") ? casoBR(salarioDoMes(rais.get(r.recorte)), r.familia, n).beneficios / n / 12 : 0;
    perto(Number(r.beneficios_mensal), esperado);
  }
});

test("caso inválido", () => assert.throws(() => casoBR(m, "adulto1", 2)));
