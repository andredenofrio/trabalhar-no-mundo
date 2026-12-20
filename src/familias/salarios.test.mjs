// Testes do salário líquido por composição (E98, tarefa 1.4.2; regras em docs/familias.md, "Salário líquido por
// composição"). Valores calculados à mão com os salários dos testes de src/salarios/: R$ 3.004,76 (São Paulo),
// 12.577 元 (Xangai) e US$ 77.148 (Nova York).
// Rodar: node --test "src/familias/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { anoTrabalhadorBR, casoBR, casoBRCasa } from "../salarios/impostos_br.mjs";
import { casoCN, casoCNCasa } from "../salarios/impostos_cn.mjs";
import { federalUS, federalUSCasa, situacaoUS, eitc, fica } from "../salarios/impostos_us.mjs";
import { novaYork, minnesota, creditoFamiliaMN, indiana, texas } from "../salarios/impostos_us_estados.mjs";
import { familiasSalarios, casaDoTipo, premiosDaCesta, COLUNAS_FAMILIAS_SALARIOS } from "./salarios.mjs";
import { tiposDeCasa } from "./cesta.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ler = (rel) => readObjects(fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/^﻿/, ""));
const perto = (a, b, tol = 0.01) => assert.ok(Math.abs(a - b) <= tol, `${a} não está perto de ${b}`);
const casa = (adultos, trabalhadores, filhos) => ({ adultos, trabalhadores, filhos });

// --- Brasil ---------------------------------------------------------------------------------------------------
// Imposto de um trabalhador com m = 3.004,76 e k dependentes: 112,63 (0), 98,41 (1), 65,50 (2), 0 (3 ou mais).
const m = 3004.76;

test("Brasil: o imposto de um trabalhador cai com os dependentes", () => {
  [112.63, 98.41, 65.5, 0, 0].forEach((v, k) => perto(anoTrabalhadorBR(m, k).imposto, v));
});

test("Brasil: adulto sozinho com filhos deduz os filhos; com 3 filhos não paga imposto", () => {
  perto(casoBRCasa(m, casa(1, 1, 1)).imposto, 98.41);
  perto(casoBRCasa(m, casa(1, 1, 2)).imposto, 65.5);
  perto(casoBRCasa(m, casa(1, 1, 3)).imposto, 0);
});

test("Brasil: casal sem filhos com 1 salário deduz o cônjuge sem renda; com 2 salários, ninguém é dependente", () => {
  perto(casoBRCasa(m, casa(2, 1, 0)).imposto, 98.41);
  perto(casoBRCasa(m, casa(2, 2, 0)).imposto, 2 * 112.63);
  perto(casoBRCasa(m, casa(2, 2, 0)).bruto, 2 * anoTrabalhadorBR(m, 0).bruto);
});

test("Brasil: com 2 salários e 4 filhos, a divisão de menor imposto é 3 para um e 1 para o outro", () => {
  // 4 + 0: 0 + 112,63; 3 + 1: 0 + 98,41; 2 + 2: 65,50 + 65,50
  perto(casoBRCasa(m, casa(2, 2, 4)).imposto, 98.41);
  perto(casoBRCasa(m, casa(2, 2, 1)).imposto, 98.41 + 112.63);
  perto(casoBRCasa(m, casa(2, 2, 3)).imposto, 112.63); // 3 + 0: 0 + 112,63; 2 + 1: 65,50 + 98,41
});

test("Brasil: os casos de hoje continuam iguais", () => {
  assert.deepEqual(casoBR(m, "ref4", 2), casoBRCasa(m, casa(2, 2, 2)));
  assert.deepEqual(casoBR(m, "ref4", 1), anoTrabalhadorBR(m, 3));
  assert.throws(() => casoBRCasa(m, casa(1, 2, 0)));
});

// --- China ----------------------------------------------------------------------------------------------------
// Xangai: renda 150.924, contribuições 23.393,22, base antes das deduções especiais 67.530,78; moradia 12.000.
const w = 12577;

test("China: criança de 0 a 2 e de 6 a 11 deduzem o mesmo (2.000 元 por mês)", () => {
  // 67.530,78 - 12.000 - 24.000 = 31.530,78 a 3%
  perto(casoCNCasa("CN-SH", w, casa(1, 1, 1)).imposto, 945.92);
  perto(casoCNCasa("CN-SH", w, casa(1, 1, 3)).imposto, 0);
});

test("China: casal sem filhos; com 1 salário, a moradia fica com quem trabalha; com 2, com um dos dois", () => {
  perto(casoCNCasa("CN-SH", w, casa(2, 1, 0)).imposto, 3033.08); // 55.530,78: 10% - 2.520
  perto(casoCNCasa("CN-SH", w, casa(2, 2, 0)).imposto, 3033.08 + 4233.08); // 67.530,78: 10% - 2.520
  perto(casoCNCasa("CN-SH", w, casa(2, 2, 0)).contribuicoes, 2 * 23393.22);
});

test("China: com 2 salários, as deduções se dividem para o menor imposto (1 e 4 filhos)", () => {
  // 1 filho: 24.000 + 12.000 de moradia; o melhor deixa as duas bases na faixa de 10%: 43.530,78 e 55.530,78
  perto(casoCNCasa("CN-SH", w, casa(2, 2, 1)).imposto, 1833.08 + 3033.08);
  // 4 filhos: 96.000 + 12.000; as duas bases ficam abaixo de 36.000 e tudo paga 3%: 3% x (2 x 67.530,78 - 108.000)
  perto(casoCNCasa("CN-SH", w, casa(2, 2, 4)).imposto, 0.03 * (2 * 67530.78 - 108000));
});

test("China: os casos de hoje continuam iguais", () => {
  assert.deepEqual(casoCN("CN-SH", w, "ref4", 2), casoCNCasa("CN-SH", w, casa(2, 2, 2)));
  assert.deepEqual(casoCN("CN-SH", w, "adulto1", 1, "aluguel"), casoCNCasa("CN-SH", w, casa(1, 1, 0), "aluguel"));
});

// --- EUA, federal ---------------------------------------------------------------------------------------------
const wUS = 77148;

test("EUA: situação da declaração: adulto sozinho com filhos é chefe de família", () => {
  assert.equal(situacaoUS(casa(1, 1, 0)), "solteiro");
  assert.equal(situacaoUS(casa(1, 1, 2)), "chefe");
  assert.equal(situacaoUS(casa(2, 1, 0)), "casal");
});

test("EUA: chefe de família com 1 filho: dedução de 23.625 e faixas próprias", () => {
  // 77.148 - 23.625 = 53.523: 1.700 + 12% x 36.523 = 6.082,76; menos 2.200 de crédito por filho
  const r = federalUSCasa(wUS, casa(1, 1, 1));
  perto(r.imposto, 3882.76);
  perto(r.reembolsavel, 0);
  perto(r.eitc, 0);
});

test("EUA: EITC de 2025 com 3 ou mais filhos (máximo 8.046; acaba em 61.555 ou 68.675)", () => {
  perto(eitc(20000, 20000, "chefe", 3), 8046);
  perto(eitc(10000, 10000, "chefe", 4), 4500); // 45% da renda do trabalho
  perto(eitc(61555, 61555, "chefe", 3), 0);
  perto(eitc(68675, 68675, "casal", 4), 0);
  perto(eitc(40000, 40000, "chefe", 4), 8046 - 0.2106 * (40000 - (61555 - 8046 / 0.2106)));
});

test("EUA: chefe de família com 4 filhos e salário baixo: crédito reembolsável e EITC", () => {
  // 30.000 - 23.625 = 6.375: imposto 637,50, zerado pelo crédito de 8.800; reembolsável: min(6.800; 15% x 27.500 =
  // 4.125, maior que a FICA menos o EITC; 8.162,50); EITC: 8.046 - 21,06% x (30.000 - 23.349,87)
  const r = federalUSCasa(30000, casa(1, 1, 4));
  perto(r.imposto, 0);
  perto(r.reembolsavel, 4125);
  perto(r.eitc, 8046 - 0.2106 * (30000 - (61555 - 8046 / 0.2106)));
});

test("EUA: casal sem filhos com 2 planos individuais (E102): cada um abate o próprio prêmio", () => {
  const r = federalUSCasa(wUS, casa(2, 2, 0), { premios: [2163, 2163] });
  perto(r.agi, 2 * wUS - 4326);
  perto(r.contribuicoes, 2 * fica(wUS - 2163));
  perto(r.imposto, 11157 + 0.22 * (2 * wUS - 4326 - 31500 - 96950));
  // o caso de hoje: o plano da família sai de um salário só
  assert.deepEqual(federalUS(wUS, "ref4", 2, { antesDoImposto: 6000 }), federalUSCasa(wUS, casa(2, 2, 2), { premios: [6000] }));
});

// --- EUA, estados ---------------------------------------------------------------------------------------------
test("Nova York, chefe de família com 1 criança de 0 a 2 anos", () => {
  // tributável 77.148 - 11.200 - 1.000 = 64.948; estado 901 + 5,5% x 44.048 = 3.323,64; crédito por filho
  // 1.000 - 2 x 16,50 = 967; cidade 2.176 + 3,876% x 4.948, menos 63 e 25 + 0,228% x 50.548
  const r = novaYork(wUS, "chefe", 1, 0, [wUS]);
  perto(r.imposto, 3323.64 - 967 + (2176 + 0.03876 * 4948 - 63 - (25 + 0.00228 * 50548)));
  perto(r.transferencia, 0);
});

test("Nova York: criança de 0 a 2 anos dá crédito maior que a de 6 a 11 (1.000 contra 330)", () => {
  const b = novaYork(wUS, "chefe", 1, 0, [wUS]), e = novaYork(wUS, "chefe", 0, 1, [wUS]);
  perto(e.imposto - b.imposto, 1000 - 330);
});

test("Nova York, casal sem filhos com 1 salário", () => {
  // tributável 61.098; estado 1.202 + 5,5% x 33.198; cidade 1.545 + 3,819% x 16.098, menos 125 e 37 + 0,228% x 39.498
  perto(novaYork(wUS, "casal", 0, 0, [wUS]).imposto, 3027.89 + 1545 + 0.03819 * 16098 - 125 - (37 + 0.00228 * 39498));
});

test("Nova York: crédito de moradia pelo número de pessoas e crédito por filho reembolsável", () => {
  // casal sem filhos, renda 21.000: 2 pessoas, estado 70 e cidade 20; tributável 4.950: estado 198 - 70
  perto(novaYork(21000, "casal", 0, 0, [21000]).imposto, 128);
  // chefe de família com 3 filhos e renda de 15.000: o crédito por filho (2 x 1.000 + 330) vira dinheiro
  const r = novaYork(15000, "chefe", 2, 1, [15000]);
  perto(r.imposto, 0);
  perto(r.transferencia, 2330);
});

test("Minnesota: a regra reproduz a tabela oficial de renda máxima do crédito por filho", () => {
  // Tabela de us-mndor-ctc: renda acima da qual o crédito (arredondado ao dólar) acaba, com renda do trabalho de pelo
  // menos US$ 9.480. Na renda da tabela sobram de 50 a 60 centavos; um dólar acima, menos de 50.
  const tabela = { 1: [55649, 49689], 2: [70232, 64272], 3: [84815, 78855], 4: [99399, 93439], 8: [157732, 151772] };
  for (const [n, [casal, outros]] of Object.entries(tabela)) for (const [renda, sit] of [[casal, "casal"], [outros, "chefe"], [outros, "solteiro"]]) {
    const c = creditoFamiliaMN(renda, sit, Number(n));
    assert.ok(c >= 0.5 && c < 0.65, `${n} filhos, ${sit}, ${renda}: ${c}`);
    assert.ok(creditoFamiliaMN(renda + 1, sit, Number(n)) < 0.5);
  }
});

test("Minnesota, chefe de família com 4 filhos: o crédito zera o imposto e a sobra entra no líquido", () => {
  // tributável 70.266 - 22.500 - 4 x 5.200 = 26.966 a 5,35% = 1.442,68; crédito 7.000 + 379,20 - 12% x (70.266 - 31.950)
  const r = minnesota(70266, "chefe", 4);
  perto(r.imposto, 0);
  perto(r.transferencia, 7379.2 - 0.12 * (70266 - 31950) - 0.0535 * 26966);
  // sem filhos, o crédito da família que trabalha (até 379,20) acaba pouco acima de 31.950
  perto(minnesota(40000, "solteiro", 0).transferencia, 0);
});

test("Indiana: chefe de família tem a isenção de 1 contribuinte e as dos filhos; Texas sem imposto", () => {
  perto(indiana(50000, "chefe", 2).imposto, 0.051 * (50000 - 1000 - 2 * 2500));
  perto(indiana(50000, "chefe", 4).imposto, 0.051 * (50000 - 1000 - 4 * 2500));
  assert.equal(texas().imposto, 0);
});

// --- A tabela -------------------------------------------------------------------------------------------------
const rows = familiasSalarios(ROOT);
const pega = (lugar, familia, variante = "") => rows.find((r) => r.lugar === lugar && r.familia === familia && r.variante === variante);
const liquido = (lugar, familia) => Number(pega(lugar, familia).salario_mensal_liquido);

test("tabela: 45 tipos em cada lugar, com a variante aluguel onde a cesta de hoje a tem; out/ igual ao script", () => {
  const comAluguel = new Set(ler("data/basket.csv").filter((r) => r.variante === "aluguel").map((r) => r.recorte));
  const lugares = ler("contract/lugares.csv");
  assert.equal(rows.length, lugares.reduce((s, L) => s + 45 * (comAluguel.has(L.lugar) ? 2 : 1), 0));
  assert.equal(fs.readFileSync(path.join(ROOT, "out", "familias_salarios.csv"), "utf8"), toCSV(rows, COLUNAS_FAMILIAS_SALARIOS));
});

test("tabela: os três tipos de hoje saem iguais a data/wages.csv", () => {
  const wages = ler("data/wages.csv").filter((x) => x.grupo === "referencia");
  const cols = ["salario_mensal_bruto", "descontos_pct", "salario_mensal_liquido", "horas_mes", "salario_hora_liquido"];
  let n = 0;
  for (const [id, fam, t] of [["a2t2b1e1", "ref4", 2], ["a2t1b1e1", "ref4", 1], ["a1t1b0e0", "adulto1", 1]])
    for (const wg of wages.filter((x) => x.familia === fam && Number(x.trabalhadores) === t)) {
      const r = pega(wg.recorte, id, wg.variante);
      if (!r) continue;
      for (const c of cols) assert.equal(r[c], wg[c], `${wg.recorte} ${id} ${wg.variante} ${c}`);
      n++;
    }
  assert.ok(n >= 3 * 15);
});

test("tabela: o bruto não muda com a família, e uma criança a mais nunca baixa o líquido", () => {
  for (const L of new Set(rows.map((r) => r.lugar))) assert.equal(new Set(rows.filter((r) => r.lugar === L).map((r) => r.salario_mensal_bruto)).size, 1, L);
  for (const r of rows) for (const [db, de] of [[1, 0], [0, 1]]) {
    const s = pega(r.lugar, `a${r.adultos}t${r.trabalhadores}b${Number(r.criancas_0_2) + db}e${Number(r.criancas_6_11) + de}`, r.variante);
    if (s) assert.ok(Number(s.salario_mensal_liquido) >= Number(r.salario_mensal_liquido) - 0.005, `${r.lugar} ${r.familia} -> ${s.familia}`);
  }
});

test("tabela: criança de 0 a 2 e de 6 a 11 valem o mesmo, menos em Nova York", () => {
  for (const L of ["BR-SP", "CN-SH", "US-MED", "US-RICO", "US-RURAL"]) assert.equal(liquido(L, "a1t1b1e0"), liquido(L, "a1t1b0e1"), L);
  assert.ok(liquido("US-NY", "a1t1b1e0") > liquido("US-NY", "a1t1b0e1"));
});

test("tabela: adulto sozinho com filhos, casal sem filhos, 3 e 4 filhos", () => {
  for (const L of ["BR-SP", "CN-SH", "US-NY", "US-MED", "US-RICO", "US-POBRE", "US-RURAL"]) {
    assert.ok(liquido(L, "a1t1b0e2") > liquido(L, "a1t1b0e0"), `${L}: filhos do adulto sozinho`);
    // o cônjuge sem renda é dependente no Brasil e muda a declaração nos EUA; na China, não há dedução pelo cônjuge
    if (L === "CN-SH") assert.equal(liquido(L, "a2t1b0e0"), liquido(L, "a1t1b0e0"));
    else assert.ok(liquido(L, "a2t1b0e0") > liquido(L, "a1t1b0e0"), `${L}: cônjuge sem renda`);
    assert.ok(liquido(L, "a2t1b0e4") >= liquido(L, "a2t1b0e3") && liquido(L, "a2t1b0e3") >= liquido(L, "a2t1b0e2"), `${L}: 3 e 4 filhos`);
  }
  // EUA: com 3 ou mais filhos, o EITC é o da tabela de 3 filhos; no Texas (US-MED), o adulto sozinho com 4 filhos recebe
  assert.ok(liquido("US-MED", "a1t1b0e4") > liquido("US-MED", "a1t1b0e2"));
});

test("tabela: casal sem filhos com os 2 trabalhando nos EUA: 2 planos individuais onde saem mais baratos (E102)", () => {
  const t = tiposDeCasa().find((x) => x.id === "a2t2b0e0");
  assert.deepEqual(casaDoTipo(t), { adultos: 2, trabalhadores: 2, filhos: 0, menores4: 0, de4a16: 0 });
  const plano = (custo, trabalhadores, quantidade, unidade = "por mês") => ({ item: "saude", variante: "", requisito: "Parte do trabalhador no plano de saúde do empregador", custo_mensal: String(custo), trabalhadores, quantidade, unidade });
  const linhas = [plano(372.83, "1", "1"), plano(360.5, "2", "2", "planos")];
  assert.deepEqual(premiosDaCesta(linhas, 2), [360.5 * 6, 360.5 * 6]);
  assert.deepEqual(premiosDaCesta(linhas, 1), [372.83 * 12]);
});
