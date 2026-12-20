// Testes do custo mensal das listas de Outros e de Lazer e cultura (tarefa 1.1.2, E41).
// Rodar: node --test "src/cesta/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { custoMensalItem, linhasCesta, VARIANTE_LAZER } from "./listas.mjs";

test("custo mensal = preço por peça × quantidade ÷ meses × unidades da família", () => {
  // pacote de 5 calcinhas por 50: 10 por peça; 10 peças trocadas a cada 12 meses; 1 pessoa
  assert.equal(custoMensalItem({ preco: 50, pecas: 5, qtd: 10, meses: 12, n: 1 }).toFixed(4), (10 * 10 / 12).toFixed(4));
  // mensalidade de academia 100, 1 por mês, 2 adultos
  assert.equal(custoMensalItem({ preco: 100, pecas: 1, qtd: 1, meses: 1, n: 2 }), 200);
});

const lista = (linha, item, para, paises, preco_por, qtd, meses, n4, n1, lista = "outros") =>
  ({ linha, lista, item, para_quem: para, paises, preco_por, qtd_num: String(qtd), meses: String(meses), n_ref4: String(n4), n_adulto1: String(n1) });
const preco = (linha, pais, lugar, valor, pecas = 1, situacao = "encontrado") =>
  ({ linha: String(linha), pais, lugar, preco: String(valor), pecas_por_preco: String(pecas), situacao, fonte_id: `f${linha}${lugar}` });

const listas = [
  lista(1, "Calcinha", "mulher", "BR;CN;US", "pais", 10, 12, 1, 0.5),
  lista(2, "Casaco de inverno", "mulher", "CN;US", "pais", 1, 36, 1, 0.5),
  lista(3, "Cinema", "cada adulto", "BR;CN;US", "cidade", 1, 1, 2, 1, "lazer"),
  lista(4, "Fralda de calça", "criança de 2 anos", "BR;CN;US", "pais", 4, 1 / 30.44, 1, 0),
];
const lugares = [{ lugar: "BR-SP", pais: "BR" }];

test("bem com preço do país vale em todos os lugares do país; serviço usa o preço da cidade", () => {
  const precos = [preco(1, "BR", "nacional", 60, 6), preco(3, "BR", "BR-SP", 30), preco(3, "BR", "BR-MED", 15), preco(4, "BR", "nacional", 80, 40)];
  const { rows, faltas } = linhasCesta({ listas, precos, lugares });
  assert.deepEqual(faltas, []);
  const ref4 = rows.filter((r) => r.familia === "ref4" && !r.variante);
  assert.deepEqual(ref4.map((r) => r.requisito), ["Calcinha (mulher)", "Cinema (cada adulto)", "Fralda de calça (criança de 2 anos)"]);
  // E84: a linha de Lazer comum entra também na variante do Lazer completo
  assert.ok(rows.some((r) => r.familia === "ref4" && r.variante === "lazer_completo" && r.requisito.startsWith("Cinema")));
  const cinema = ref4.find((r) => r.requisito.startsWith("Cinema"));
  assert.equal(cinema.item, "lazer");
  assert.equal(cinema.custo_mensal, "60.00");
  assert.equal(cinema.fonte_id, "f3BR-SP");
  const calcinha = ref4.find((r) => r.requisito.startsWith("Calcinha"));
  assert.equal(calcinha.preco_unit, "10.00");
  assert.equal(calcinha.custo_mensal, (10 * 10 / 12).toFixed(2));
});

test("item fora do país não entra; família com zero unidades não ganha linha", () => {
  const precos = [preco(1, "BR", "nacional", 60, 6), preco(3, "BR", "BR-SP", 30), preco(4, "BR", "nacional", 80, 40)];
  const { rows } = linhasCesta({ listas, precos, lugares });
  assert.ok(!rows.some((r) => r.requisito.startsWith("Casaco")));
  assert.ok(!rows.some((r) => r.familia === "adulto1" && r.requisito.startsWith("Fralda")));
  const sozinha = rows.find((r) => r.familia === "adulto1" && r.requisito.startsWith("Calcinha"));
  assert.equal(sozinha.custo_mensal, (10 * 10 / 12 * 0.5).toFixed(2));
});

test("sem preço encontrado, a linha vai para as faltas com o motivo, e não vira zero", () => {
  const precos = [preco(1, "BR", "nacional", 60, 6), preco(3, "BR", "BR-SP", 0, 1, "indisponivel")];
  const { rows, faltas } = linhasCesta({ listas, precos, lugares });
  assert.ok(!rows.some((r) => r.requisito.startsWith("Cinema")));
  assert.deepEqual(faltas.map((f) => [f.lugar, f.linha, f.motivo]), [
    ["BR-SP", 3, "indisponivel"], ["BR-SP", 4, "sem preço"],
  ]);
});

test("várias partes do mesmo item: corte de cabelo usa a média; os outros somam; parte faltando vira falta", () => {
  const corte = lista(5, "Corte de cabelo", "cada adulto e a criança de 8 anos", "BR;CN;US", "cidade", 1, 1, 3, 1);
  const ativ = lista(6, "Duas atividades", "criança de 8 anos", "BR;CN;US", "cidade", 2, 1, 1, 0, "lazer");
  const passeio = lista(7, "Passeio", "família", "BR;CN;US", "cidade", 1, 12, 1, 0.25, "lazer");
  const precos = [
    preco(5, "BR", "BR-SP", 50), preco(5, "BR", "BR-SP", 35), preco(5, "BR", "BR-SP", 20),
    preco(6, "BR", "BR-SP", 200), preco(6, "BR", "BR-SP", 0, 1, "nao_localizado"),
    preco(7, "BR", "BR-SP", 250), preco(7, "BR", "BR-SP", 180),
  ];
  const { rows, faltas } = linhasCesta({ listas: [corte, ativ, passeio], precos, lugares });
  const c = rows.find((r) => r.familia === "ref4" && r.requisito.startsWith("Corte"));
  assert.equal(c.preco_unit, "35.00");
  const p = rows.find((r) => r.familia === "ref4" && r.requisito.startsWith("Passeio"));
  assert.equal(p.preco_unit, "430.00");
  assert.deepEqual(faltas.map((f) => [f.linha, f.motivo]), [[6, "parcial"]]);
});

test("a conta de cada linha fecha: quantidade × preço por peça = custo mensal", () => {
  const precos = [preco(1, "BR", "nacional", 60, 6), preco(3, "BR", "BR-SP", 30), preco(4, "BR", "nacional", 80, 40)];
  for (const r of linhasCesta({ listas, precos, lugares }).rows) {
    const conta = Number(r.quantidade) * Number(r.preco_unit);
    assert.ok(Math.abs(conta - Number(r.custo_mensal)) <= 0.01 * Math.max(1, Number(r.custo_mensal)), `${r.requisito}: ${conta} ≠ ${r.custo_mensal}`);
  }
});

test("E84: linha de Lazer sem preço em algum país fica só na variante do Lazer completo", () => {
  const dois = [{ lugar: "BR-SP", pais: "BR" }, { lugar: "US-MED", pais: "US" }];
  const ferias = lista(5, "Férias", "família", "BR;CN;US", "cidade", 1, 12, 1, 0, "lazer");
  const precos = [preco(3, "BR", "BR-SP", 30), preco(3, "US", "US-MED", 12), preco(5, "US", "US-MED", 1200), preco(5, "BR", "BR-SP", 0, 1, "nao_localizado")];
  const { rows } = linhasCesta({ listas: [listas[2], ferias], precos, lugares: dois });
  const de = (lugar, req) => rows.filter((r) => r.recorte === lugar && r.familia === "ref4" && r.requisito.startsWith(req)).map((r) => r.variante).sort();
  assert.deepEqual(de("US-MED", "Cinema"), ["", VARIANTE_LAZER]);
  assert.deepEqual(de("US-MED", "Férias"), [VARIANTE_LAZER]);
  assert.deepEqual(de("BR-SP", "Férias"), []);
});
