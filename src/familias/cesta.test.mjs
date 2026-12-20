// Testes das regras por pessoa da cesta de cada tipo de casa (E98, tarefa 1.4.1; regras em docs/familias.md).
// Rodar: node --test src/familias/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects, toCSV } from "../dlh/csv.mjs";
import { composicao, quartosDa, areaNDSS, areaConstruidaCN, FAMILIAS_REF } from "../cesta/contas.mjs";
import { unidadesDaLinha, REGRAS_LISTA } from "../cesta/listas.mjs";
import { fatorEnergia } from "../cesta/comida.mjs";
import { montarCesta, criarContexto, chaveDados, COLUNAS_CESTA } from "../cesta/montar.mjs";
import { build as buildCesta } from "../cesta/build.mjs";
import { tiposDeCasa, composicoes, somaPorItem, familiasCesta, lerEntrada, ITENS_FAMILIA } from "./cesta.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const ler = (rel) => readObjects(fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/^﻿/, ""));
const comp = (adultos, b, e) => composicao({ adultos, criancas_0_2: b, criancas_6_11: e });
const [REF4, ADULTO1] = FAMILIAS_REF;
const quase = (a, b, tol = 0.02, msg = "") => assert.ok(Math.abs(Number(a) - Number(b)) <= tol, `${msg} ${a} ≠ ${b}`);

// --- Composição e quartos -------------------------------------------------------------------------------------

test("quartos = 1 para os adultos + 1 a cada 2 crianças", () => {
  assert.deepEqual([0, 1, 2, 3, 4].map(quartosDa), [1, 2, 2, 3, 3]);
  assert.equal(REF4.quartos, 2);
  assert.equal(ADULTO1.quartos, 1);
  assert.equal(comp(2, 0, 0).quartos, 1);
  assert.equal(comp(1, 1, 0).quartos, 2);
  assert.equal(comp(2, 2, 2).quartos, 3);
});

test("composição: pessoas, crianças e os casos de trabalhadores", () => {
  assert.deepEqual([REF4.pessoas, REF4.adultos, REF4.criancas_0_2, REF4.criancas_6_11, REF4.casos], [4, 2, 1, 1, [1, 2]]);
  assert.deepEqual([ADULTO1.pessoas, ADULTO1.casos], [1, [0]]);
  assert.equal(comp(2, 1, 3).id, "a2b1e3");
  assert.throws(() => comp(3, 0, 0), /adultos/);
  assert.throws(() => comp(1, -1, 0), /crianças/);
});

test("os 45 tipos de casa e as 30 composições", () => {
  const tipos = tiposDeCasa();
  assert.equal(tipos.length, 45);
  assert.equal(new Set(tipos.map((t) => t.id)).size, 45);
  assert.ok(tipos.every((t) => t.criancas_0_2 + t.criancas_6_11 <= 4));
  assert.deepEqual(tipos.find((t) => t.id === "a2t1b0e2").cenarios, ["sem_creche"]);
  assert.deepEqual(tipos.find((t) => t.id === "a1t1b1e0").cenarios, ["sem_creche", "com_creche"]);
  assert.equal(composicoes().length, 30);
});

// --- Área pela composição -------------------------------------------------------------------------------------

test("área: a menor da norma inglesa com os quartos da regra e uma vaga de cama por pessoa", () => {
  const area = (c) => areaNDSS(c.quartos, c.pessoas);
  assert.deepEqual(area(REF4), { m2: 70, quartos: 2, vagas: 4, tipo: "2b4p" });     // a de hoje da família de referência
  assert.deepEqual(area(ADULTO1), { m2: 39, quartos: 1, vagas: 1, tipo: "1b1p" });  // a de hoje do adulto sozinho
  assert.equal(area(comp(2, 0, 0)).m2, 50);  // 1b2p
  assert.equal(area(comp(1, 1, 0)).m2, 61);  // 2 quartos, 2 pessoas: a menor de 2 quartos é a 2b3p
  assert.equal(area(comp(2, 1, 0)).m2, 61);  // 2b3p
  assert.equal(area(comp(1, 2, 1)).m2, 74);  // 3b4p
  assert.equal(area(comp(2, 3, 0)).m2, 86);  // 3b5p
  assert.equal(area(comp(2, 2, 2)).m2, 95);  // 3b6p
  assert.throws(() => areaNDSS(3, 7), /norma/);
});

test("área: reproduz os insumos de hoje no Brasil e na China (área interna e construída)", () => {
  const insumos = ler("src/cesta/dados/insumos.csv");
  const valor = (codigo, lugar, familia) => Number(insumos.find((i) => i.codigo === codigo && i.lugar === lugar && i.familia === familia).valor);
  for (const [c, fam] of [[REF4, "ref4"], [ADULTO1, "adulto1"]]) {
    const m2 = areaNDSS(c.quartos, c.pessoas).m2;
    assert.equal(m2, valor("area_m2", "BR", fam));
    assert.equal(m2, valor("area_interna_m2", "CN", fam));
    assert.equal(areaConstruidaCN(m2), valor("area_m2", "CN", fam));
  }
  // Para um tipo novo, o montador calcula a área no Brasil e na China e não inventa área nos EUA.
  const ctx = criarContexto({ lugares: [], observacoes: [], indices: [], insumos });
  const c = comp(2, 2, 2), br = { lugar: "BR-SP", pais: "BR" }, cn = { lugar: "CN-MED", pais: "CN" };
  assert.equal(Number(ctx.area("area_m2", br, c).valor), 95);
  assert.equal(Number(ctx.area("area_interna_m2", cn, c).valor), 95);
  assert.equal(Number(ctx.area("area_m2", cn, c).valor), 126.67);
  assert.equal(ctx.area("area_m2", { lugar: "US-NY", pais: "US" }, c), null);
  // Mesmo tipo de casa da norma (2b4p) que a família de referência: usa o insumo de hoje.
  assert.equal(ctx.area("area_m2", cn, comp(2, 2, 0)).valor, "93.33");
});

// --- Contagem das listas por pessoa ---------------------------------------------------------------------------

const LISTAS = ler("contract/listas.csv").map((l, i) => ({ ...l, linha: String(i + 1) }));

test("listas: a regra por para_quem reproduz n_ref4 e n_adulto1 de toda linha de contract/listas.csv", () => {
  for (const l of LISTAS) {
    assert.ok(REGRAS_LISTA[l.para_quem], `sem regra para "${l.para_quem}"`);
    assert.equal(unidadesDaLinha(l, REF4), Number(l.n_ref4), `linha ${l.linha} (${l.item}, ${l.para_quem}) na família de referência`);
    assert.equal(unidadesDaLinha(l, ADULTO1), Number(l.n_adulto1), `linha ${l.linha} (${l.item}, ${l.para_quem}) no adulto sozinho`);
  }
});

test("listas: contagem por pessoa nos tipos novos", () => {
  const linha = (para_quem, n_adulto1 = "1") => ({ para_quem, n_adulto1, item: "x" });
  const c = comp(2, 2, 1); // 2 adultos, 2 crianças de 0 a 2, 1 de 6 a 11: 5 pessoas, 3 quartos
  const n = (p, n1) => unidadesDaLinha(linha(p, n1), c);
  assert.equal(n("mulher"), 1);
  assert.equal(n("homem"), 1);
  assert.equal(n("criança de 2 anos"), 2);
  assert.equal(n("criança de 8 anos"), 1);
  assert.equal(n("cada criança"), 3);
  assert.equal(n("cada pessoa"), 5);
  assert.equal(n("família"), 1.25);
  assert.equal(n("casa"), 1);
  assert.equal(n("cada cama"), 4);       // a de casal e uma por criança
  assert.equal(n("cada quarto"), 3);
  assert.equal(n("cada quarto e a sala"), 4);
  assert.equal(n("cada cômodo"), 6);     // 3 quartos, sala, cozinha e banheiro
  assert.equal(n("mulher e criança de 2 anos"), 3);
  assert.equal(n("cada adulto e a criança de 8 anos"), 3);
  assert.equal(n("casal e criança de 8 anos"), 2);
  // casal: o conjunto dos adultos vale para 1 ou 2 adultos; a saída do casal (n_adulto1 = 0) só com 2 adultos
  assert.equal(unidadesDaLinha(linha("casal", "1"), comp(1, 1, 0)), 1);
  assert.equal(unidadesDaLinha(linha("casal", "0"), comp(1, 1, 0)), 0);
  assert.equal(unidadesDaLinha(linha("casal", "0"), comp(2, 0, 0)), 1);
  // o adulto é a média de mulher e homem: o casal sem filhos leva 1 de cada
  assert.equal(unidadesDaLinha(linha("mulher"), comp(2, 0, 0)), 1);
  assert.throws(() => unidadesDaLinha({ para_quem: "avó", item: "y" }, c), /sem regra/);
});

test("listas: uma criança a mais nunca diminui a contagem de nenhuma linha", () => {
  for (const t of composicoes()) for (const [db, de] of [[1, 0], [0, 1]]) {
    if (t.criancas + 1 > 4) continue;
    const maior = comp(t.adultos, t.criancas_0_2 + db, t.criancas_6_11 + de);
    for (const l of LISTAS) assert.ok(unidadesDaLinha(l, maior) >= unidadesDaLinha(l, t), `${l.item} (${l.para_quem}): ${maior.id} < ${t.id}`);
  }
});

test("comida: calorias de cada pessoa sobre 2.330 kcal", () => {
  const e = ler("src/cesta/dados/energia_idade.csv");
  const kcal = Object.fromEntries(e.map((x) => [x.pessoa, Number(x.kcal)]));
  assert.equal(fatorEnergia(REF4, e), fatorEnergia("ref4", e));
  assert.equal(fatorEnergia(ADULTO1, e), fatorEnergia("adulto1", e));
  assert.ok(Math.abs(fatorEnergia(comp(2, 3, 1), e) - (2 * kcal.adulto + 3 * kcal.crianca_2 + kcal.crianca_8) / 2330) < 1e-12);
});

// --- Chaves dos dados e faixas do plano de saúde dos EUA ------------------------------------------------------

test("chaves dos dados: a família de referência e o adulto sozinho usam os próprios dados", () => {
  for (const o of ["moradia", "aluguel", "moradia_preco", "saude", "area_m2", "area_interna_m2", "gas_botijoes_mes", "salario"]) {
    assert.equal(chaveDados(REF4, o), "ref4", o);
    assert.equal(chaveDados(ADULTO1, o), "adulto1", o);
  }
  assert.equal(chaveDados(comp(2, 0, 0), "moradia"), "adulto1"); // 1 quarto
  assert.equal(chaveDados(comp(1, 1, 0), "moradia"), "ref4");    // 2 quartos
  assert.equal(chaveDados(comp(2, 3, 0), "aluguel"), "3_quartos");
  assert.equal(chaveDados(comp(1, 2, 2), "salario"), "adulto1");
});

test("EUA: plano do emprego pela faixa (1 pessoa individual, 2 trabalhador e mais um, 3 ou mais familiar)", () => {
  assert.equal(chaveDados(comp(1, 0, 0), "saude"), "adulto1");
  assert.equal(chaveDados(comp(2, 0, 0), "saude"), "2_pessoas");
  assert.equal(chaveDados(comp(1, 0, 1), "saude"), "2_pessoas");
  assert.equal(chaveDados(comp(1, 1, 1), "saude"), "ref4");
  assert.equal(chaveDados(comp(2, 2, 2), "saude"), "ref4");
  // Nos 5 lugares dos EUA, a parte do trabalhador sobe de faixa em faixa, e a de 2 pessoas vem da mesma pesquisa.
  const obs = [...ler("data/observacoes.csv"), ...ler("src/familias/dados/observacoes.csv")].filter((o) => o.indicador === "saude" && o.pais === "US");
  for (const lugar of ["US-NY", "US-MED", "US-RICO", "US-POBRE", "US-RURAL"]) {
    const v = (k) => obs.find((o) => o.lugar === lugar && o.familia === k);
    const [um, dois, fam] = ["adulto1", "2_pessoas", "ref4"].map(v);
    assert.ok(Number(um.valor) < Number(dois.valor) && Number(dois.valor) < Number(fam.valor), lugar);
    assert.equal(dois.fonte_id, fam.fonte_id, lugar);
  }
});

// --- Contas com os dados reais: creche, escola, saúde, gás e as famílias de hoje ------------------------------

const ENTRADA = lerEntrada(ROOT);
const PARA_TESTE = [REF4, ADULTO1, comp(2, 0, 0), comp(2, 2, 0), comp(2, 0, 3), comp(1, 1, 0), comp(2, 2, 2), comp(1, 0, 1)];
const CESTA = montarCesta({ ...ENTRADA, familias: PARA_TESTE });
const doItem = (lugar, familia, item, filtro = () => true) => CESTA.linhas.filter((r) => r.recorte === lugar && r.familia === familia && r.item === item && !r.variante && !r._reserva && filtro(r))
  .reduce((s, r) => s + Number(r.custo_mensal), 0);

test("creche: o custo da criança de 2 anos (com a refeição da China) vezes as crianças de 0 a 2 anos", () => {
  for (const { lugar } of ENTRADA.lugares) {
    const um = doItem(lugar, "ref4", "creche"), dois = doItem(lugar, "a2b2e0", "creche");
    assert.ok(um > 0, lugar);
    quase(dois, 2 * um, 0.02, `${lugar} creche de 2 crianças`);
    assert.equal(doItem(lugar, "a2b0e3", "creche"), 0, `${lugar}: sem criança de 0 a 2, sem creche`);
  }
  // Na China, a refeição entra por criança.
  const refeicao = (f) => CESTA.linhas.filter((r) => r.recorte === "CN-SH" && r.familia === f && /Refeição da creche/.test(r.requisito)).reduce((s, r) => s + Number(r.custo_mensal), 0);
  quase(refeicao("a2b2e0"), 2 * refeicao("ref4"));
});

test("escola: o custo da criança de 8 anos vezes as crianças de 6 a 11 anos", () => {
  for (const { lugar } of ENTRADA.lugares) {
    const um = doItem(lugar, "ref4", "educacao"), tres = doItem(lugar, "a2b0e3", "educacao");
    assert.ok(um > 0, lugar);
    quase(tres, 3 * um, 0.02, `${lugar} escola de 3 crianças`);
    assert.equal(doItem(lugar, "a2b2e0", "educacao"), 0, `${lugar}: sem criança de 6 a 11, sem escola`);
  }
});

test("saúde: por pessoa no Brasil e na China; nos EUA, a faixa do plano mais o bolso por pessoa", () => {
  for (const { lugar, pais } of ENTRADA.lugares) {
    const s = (f) => doItem(lugar, f, "saude");
    if (pais !== "US") { quase(s("a2b2e2"), 6 / 4 * s("ref4"), 0.03, `${lugar} saúde de 6 pessoas`); continue; }
    const plano = (f) => doItem(lugar, f, "saude", (r) => /plano de saúde do empregador/.test(r.requisito));
    const obs = (k) => Number([...ENTRADA.observacoes].find((o) => o.indicador === "saude" && o.lugar === lugar && o.familia === k).valor);
    quase(plano("adulto1"), obs("adulto1"), 0.005, lugar);
    // E102: casal sem filhos; com 1 trabalhando, o plano de trabalhador e mais um; com os 2, o mais barato entre esse
    // e o plano individual de cada um.
    const planoCasal = (t) => doItem(lugar, "a2b0e0", "saude", (r) => /plano de saúde do empregador/.test(r.requisito) && (!r.trabalhadores || r.trabalhadores === t));
    quase(planoCasal("1"), obs("2_pessoas"), 0.005, `${lugar} casal, 1 trabalhando`);
    quase(planoCasal("2"), Math.min(obs("2_pessoas"), 2 * obs("adulto1")), 0.01, `${lugar} casal, os 2 trabalhando (E102)`);
    quase(plano("a1b0e1"), obs("2_pessoas"), 0.005, lugar);
    quase(plano("a2b2e2"), obs("ref4"), 0.005, lugar);
    const bolso = (f) => s(f) - plano(f);
    quase(bolso("a2b2e2"), 6 * bolso("adulto1"), 0.05, `${lugar} bolso de 6 pessoas`); // arredondamento de cada linha vezes 6
  }
});

test("água por pessoa, celular por adulto, internet e luz por casa", () => {
  for (const { lugar } of ENTRADA.lugares) {
    // 100 litros por pessoa por dia; a conta segue as faixas da tarifa, então o custo não é proporcional, o volume é.
    const vol = (f) => Number(CESTA.linhas.find((r) => r.recorte === lugar && r.familia === f && r.item === "agua" && !r.variante)?.quantidade);
    quase(vol("a2b2e2"), vol("ref4") * 6 / 4, 1e-5, `${lugar} água`);
    assert.ok(doItem(lugar, "a2b2e2", "agua") >= doItem(lugar, "ref4", "agua"), `${lugar} conta de água`);
    const cel = (f) => doItem(lugar, f, "comunicacao", (r) => /Celular/.test(r.requisito)), net = (f) => doItem(lugar, f, "comunicacao", (r) => /Internet/.test(r.requisito));
    if (cel("ref4")) quase(cel("a1b0e1"), cel("ref4") / 2, 0.01, `${lugar} celular`);
    if (net("ref4")) assert.equal(net("a2b2e2"), net("ref4"), `${lugar} internet`);
    const luz = (f) => doItem(lugar, f, "energia", (r) => /^Luz/.test(r.requisito));
    assert.equal(luz("a2b2e2"), luz("adulto1"), `${lugar} luz`);
  }
});

test("gás de botijão no Brasil: o de hoje para 1 e 4 pessoas; nos outros tamanhos, por pessoa", () => {
  const insumos = ler("src/cesta/dados/insumos.csv");
  const ctx = criarContexto({ lugares: [], observacoes: [], indices: [], insumos });
  const br = { lugar: "BR-SP", pais: "BR" };
  assert.equal(ctx.botijoes(br, REF4).valor, "0.676");
  assert.equal(ctx.botijoes(br, ADULTO1).valor, "0.169");
  assert.equal(Number(ctx.botijoes(br, comp(2, 2, 2)).valor), 1.014);
  assert.equal(Number(ctx.botijoes(br, comp(2, 0, 0)).valor), 0.338);
});

test("transporte: por quem trabalha; o carro de US-RURAL é um por casa", () => {
  for (const { lugar } of ENTRADA.lugares) {
    const t = (f, n) => doItem(lugar, f, "transporte", (r) => !r.trabalhadores || r.trabalhadores === String(n));
    assert.equal(t("a2b2e2", 1), t("ref4", 1), `${lugar} 1 trabalhador`);
    assert.equal(t("a2b2e2", 2), t("ref4", 2), `${lugar} 2 trabalhadores`);
  }
  const fixo = (f) => doItem("US-RURAL", f, "transporte", (r) => !r.trabalhadores);
  assert.ok(fixo("ref4") > 0);
  assert.equal(fixo("a2b2e2"), fixo("ref4"));
});

// --- Soma por item e os três tipos de hoje --------------------------------------------------------------------

test("soma por item: cenário, variante, trabalhadores e a reserva sobre a creche", () => {
  const r = (item, custo, extra = {}) => ({ recorte: "X", familia: "f", item, custo_mensal: custo, variante: "", trabalhadores: "", ...extra });
  const linhas = [
    r("moradia", "100.00"), r("moradia", "20.00"), r("moradia", "90.00", { variante: "aluguel" }),
    r("energia", "10.00"), r("energia", "0.00", { variante: "aluguel" }),
    r("transporte", "5.00", { trabalhadores: "1" }), r("transporte", "10.00", { trabalhadores: "2" }),
    r("creche", "50.00"), r("creche", "2.50", { _reserva: true }),
    r("reserva", "6.50", { _reserva: true }), r("reserva", "4.50", { _reserva: true, variante: "aluguel" }),
  ];
  const sem = somaPorItem(linhas, { trabalhadores: 2, cenario: "sem_creche" });
  assert.deepEqual([sem.moradia, sem.energia, sem.transporte, sem.creche, sem.reserva], [120, 10, 10, 0, 6.5]);
  const com = somaPorItem(linhas, { trabalhadores: 1, cenario: "com_creche" });
  assert.deepEqual([com.transporte, com.creche, com.reserva], [5, 50, 9]);
  const alu = somaPorItem(linhas, { trabalhadores: 1, cenario: "com_creche", variante: "aluguel" });
  assert.deepEqual([alu.moradia, alu.energia, alu.creche, alu.reserva], [90, 0, 50, 7]);
  assert.deepEqual(Object.keys(sem), ITENS_FAMILIA);
});

test("o montador generalizado ainda escreve data/basket.csv byte a byte", () => {
  const { linhas } = buildCesta(ROOT);
  assert.equal(toCSV(linhas, COLUNAS_CESTA), fs.readFileSync(path.join(ROOT, "data/basket.csv"), "utf8"));
});

test("os três tipos de hoje saem iguais a data/basket.csv e out/dlh.csv", () => {
  const { rows, novas, erros } = familiasCesta(ROOT);
  assert.deepEqual(erros, []);
  assert.deepEqual(novas, []);
  const basket = ler("data/basket.csv"), dlh = ler("out/dlh.csv");
  const total = (l, id, c, v) => rows.filter((r) => r.lugar === l && r.familia === id && r.cenario === c && r.variante === v).reduce((s, r) => s + Number(r.custo_mensal), 0);
  let n = 0;
  for (const [id, fam, t] of [["a2t2b1e1", "ref4", 2], ["a2t1b1e1", "ref4", 1], ["a1t1b0e0", "adulto1", 1]]) {
    for (const d of dlh.filter((x) => x.familia === fam && Number(x.trabalhadores) === t && ["", "aluguel"].includes(x.variante))) {
      quase(total(d.recorte, id, d.cenario, d.variante), d.custo_mensal, 0.02, `${d.recorte} ${id} ${d.cenario} ${d.variante}`); n++;
    }
    for (const { lugar } of ENTRADA.lugares) for (const it of ITENS_FAMILIA.filter((x) => !["creche", "reserva"].includes(x))) {
      const b = basket.filter((r) => r.recorte === lugar && r.familia === fam && r.item === it && !r.variante && (!r.trabalhadores || Number(r.trabalhadores) === t)).reduce((s, r) => s + Number(r.custo_mensal), 0);
      const meu = rows.find((r) => r.lugar === lugar && r.familia === id && r.cenario === "sem_creche" && !r.variante && r.item === it);
      quase(meu.custo_mensal, b, 0.02, `${lugar} ${id} ${it}`);
    }
  }
  assert.ok(n >= 3 * 15);
});
