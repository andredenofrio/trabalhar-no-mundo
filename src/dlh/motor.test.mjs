// Testes do motor de horas (tarefa 1.2.1, emendas E36 e E52). Rodar: node --test "src/dlh/*.test.mjs"
// Os números são de mentira: só servem para conferir as contas do PRD.
import test from "node:test";
import assert from "node:assert/strict";
import { custoMensal, linhaDlh, calcularDlh, abatimentoFundo } from "./motor.mjs";
import { parseCSV, toCSV } from "./csv.mjs";

const cesta = (recorte, familia, item, custo, variante = "") => ({ recorte, familia, item, custo_mensal: String(custo), variante });

test("um adulto: horas = custo ÷ salário; comprometimento e renda residual sobre a renda dele", () => {
  const r = linhaDlh({ custo: 1000, salarioHora: 10, horasMes: 160, trabalhadores: 1 });
  assert.equal(r.dlh_horas, 100);
  assert.equal(r.renda_familia, 1600);
  assert.equal(r.comprometimento_pct, 62.5);
  assert.equal(r.renda_residual, 600);
});

test("família: comprometimento e renda residual sobre a renda de todos os trabalhadores (PRD)", () => {
  const r = linhaDlh({ custo: 3200, salarioHora: 10, horasMes: 160, trabalhadores: 2 });
  assert.equal(r.dlh_horas, 320);
  assert.equal(r.renda_familia, 3200);
  assert.equal(r.comprometimento_pct, 100);
  assert.equal(r.renda_residual, 0);
});

test("sem creche tira a linha da creche; com creche soma", () => {
  const b = [cesta("X", "ref4", "comida", 500), cesta("X", "ref4", "creche", 300), cesta("Y", "ref4", "comida", 999)];
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "sem_creche" }), 500);
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "com_creche" }), 800);
});

test("variante troca só o item que ela tem e deixa o resto do principal", () => {
  const b = [
    cesta("X", "ref4", "comida", 500),
    cesta("X", "ref4", "transporte", 100),
    cesta("X", "ref4", "transporte", 400, "carro"),
  ];
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "sem_creche" }), 600);
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "sem_creche", variante: "carro" }), 900);
});

test("linha com trabalhadores preenchido só entra no caso com esse número de trabalhadores (E52)", () => {
  const porTrab = (custo, n) => ({ ...cesta("X", "ref4", "transporte", custo), trabalhadores: String(n) });
  const b = [cesta("X", "ref4", "comida", 500), porTrab(100, 1), porTrab(200, 2)];
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "sem_creche", trabalhadores: 1 }), 600);
  assert.equal(custoMensal(b, { recorte: "X", familia: "ref4", cenario: "sem_creche", trabalhadores: 2 }), 700);
  const rows = calcularDlh({ lugares: [{ lugar: "X" }], basket: [...b, cesta("X", "adulto1", "comida", 300)], wages: [wages("X", 10, 160)] });
  assert.deepEqual(rows.filter((r) => r.familia === "ref4" && r.cenario === "sem_creche").map((r) => r.custo_mensal), ["600.00", "700.00"]);
});

const wages = (recorte, w, h) => ({ recorte, grupo: "referencia", salario_hora_liquido: String(w), horas_mes: String(h) });

test("E52: a família sai com 1 e com 2 trabalhadores; o adulto sozinho com 1; sem número observado", () => {
  const lugares = [{ lugar: "X" }];
  const basket = [
    cesta("X", "ref4", "comida", 2000), cesta("X", "ref4", "creche", 400),
    cesta("X", "ref4", "transporte", 200), cesta("X", "ref4", "transporte", 600, "carro"),
    cesta("X", "adulto1", "comida", 700),
  ];
  const rows = calcularDlh({ lugares, basket, wages: [wages("X", 10, 160)] });
  const chaves = rows.map((r) => [r.recorte, r.familia, r.trabalhadores, r.cenario, r.variante].join("/"));
  assert.deepEqual(chaves, [
    "X/ref4/1/sem_creche/", "X/ref4/1/sem_creche/carro", "X/ref4/1/com_creche/", "X/ref4/1/com_creche/carro",
    "X/ref4/2/sem_creche/", "X/ref4/2/sem_creche/carro", "X/ref4/2/com_creche/", "X/ref4/2/com_creche/carro",
    "X/adulto1/1/sem_creche/",
  ]);
  const um = rows[0], dois = rows[4];
  assert.equal(um.custo_mensal, "2200.00");
  assert.equal(um.renda_familia, "1600.00");
  assert.equal(um.comprometimento_pct, "137.50");
  assert.equal(dois.renda_familia, "3200.00");
  assert.equal(dois.comprometimento_pct, "68.75");
  assert.equal(um.dlh_horas, dois.dlh_horas);
  assert.equal(rows[8].dlh_horas, "70.00");
});

test("E59: cada caso usa a linha de wages da sua família e do seu número de trabalhadores", () => {
  const caso = (familia, n, w) => ({ recorte: "X", grupo: "referencia", familia, trabalhadores: String(n), salario_hora_liquido: String(w), horas_mes: "100" });
  const rows = calcularDlh({
    lugares: [{ lugar: "X" }],
    basket: [cesta("X", "ref4", "comida", 1200), cesta("X", "adulto1", "comida", 600)],
    wages: [caso("adulto1", 1, 6), caso("ref4", 1, 12), caso("ref4", 2, 10)],
  });
  const h = (f, n) => rows.find((r) => r.familia === f && r.trabalhadores === String(n) && r.cenario === "sem_creche").salario_hora_liquido;
  assert.deepEqual([h("adulto1", 1), h("ref4", 1), h("ref4", 2)], ["6", "12", "10"]);
  assert.equal(rows.find((r) => r.familia === "ref4" && r.trabalhadores === "2" && r.cenario === "sem_creche").renda_familia, "2000.00");
  assert.throws(() => calcularDlh({ lugares: [{ lugar: "X" }], basket: [cesta("X", "ref4", "comida", 1), cesta("X", "adulto1", "comida", 1)], wages: [caso("adulto1", 1, 6), caso("ref4", 1, 12)] }), /ref4\/2/);
});

test("lugar sem cesta ou sem salário de referência é erro", () => {
  assert.throws(() => calcularDlh({ lugares: [{ lugar: "X" }], basket: [], wages: [wages("X", 10, 160)] }), /cesta/);
  assert.throws(() => calcularDlh({ lugares: [{ lugar: "X" }], basket: [cesta("X", "ref4", "comida", 1)], wages: [] }), /salário/);
});

test("cenário do lado do salário: outro grupo de wages vira variante, com a cesta principal", () => {
  const rows = calcularDlh({
    lugares: [{ lugar: "X" }],
    basket: [cesta("X", "ref4", "comida", 1600), cesta("X", "ref4", "transporte", 900, "carro"), cesta("X", "adulto1", "comida", 800)],
    wages: [wages("X", 10, 160), { recorte: "X", grupo: "horas_lei", salario_hora_liquido: "8", horas_mes: "100" }],
  });
  const so = rows.filter((r) => r.variante === "horas_lei");
  assert.deepEqual(so.map((r) => `${r.familia}/${r.trabalhadores}/${r.cenario}`), [
    "ref4/1/sem_creche", "ref4/1/com_creche", "ref4/2/sem_creche", "ref4/2/com_creche", "adulto1/1/sem_creche",
  ]);
  assert.equal(so[0].custo_mensal, "1600.00");
  assert.equal(so[0].salario_hora_liquido, "8");
  assert.equal(so[0].dlh_horas, "200.00");
  assert.equal(so[2].renda_familia, "1600.00");
  const ordem = rows.filter((r) => r.familia === "ref4" && r.trabalhadores === "1" && r.cenario === "sem_creche").map((r) => r.variante);
  assert.deepEqual(ordem, ["", "carro", "horas_lei"]);
});

test("grupo de salário com o mesmo nome de uma variante da cesta é erro", () => {
  assert.throws(() => calcularDlh({
    lugares: [{ lugar: "X" }],
    basket: [cesta("X", "ref4", "comida", 1), cesta("X", "ref4", "comida", 2, "carro"), cesta("X", "adulto1", "comida", 1)],
    wages: [wages("X", 10, 160), { recorte: "X", grupo: "carro", salario_hora_liquido: "8", horas_mes: "100" }],
  }), /carro/);
});

test("E60: a variante da cesta usa a linha de wages da mesma variante; sem ela, a de variante vazia", () => {
  const caso = (familia, n, w, variante = "", grupo = "referencia") => ({ recorte: "X", grupo, familia, trabalhadores: String(n), variante, salario_hora_liquido: String(w), horas_mes: "100" });
  const rows = calcularDlh({
    lugares: [{ lugar: "X" }],
    basket: [
      cesta("X", "ref4", "comida", 1000), cesta("X", "ref4", "moradia", 500), cesta("X", "ref4", "moradia", 700, "aluguel"),
      cesta("X", "ref4", "transporte", 300, "carro"),
      cesta("X", "adulto1", "comida", 400), cesta("X", "adulto1", "moradia", 300), cesta("X", "adulto1", "moradia", 350, "aluguel"),
    ],
    // A linha `aluguel` vem antes da vazia de propósito: o principal não pode pegá-la.
    wages: [
      caso("ref4", 1, 11, "aluguel"), caso("ref4", 1, 10), caso("ref4", 2, 9), caso("adulto1", 1, 8),
      caso("ref4", 2, 7, "aluguel"), caso("ref4", 1, 5, "", "horas_lei"), caso("ref4", 2, 5, "", "horas_lei"), caso("adulto1", 1, 5, "", "horas_lei"),
    ],
  });
  const w = (f, n, v) => rows.find((r) => r.familia === f && r.trabalhadores === String(n) && r.cenario === "sem_creche" && r.variante === v).salario_hora_liquido;
  assert.deepEqual([w("ref4", 1, ""), w("ref4", 1, "aluguel"), w("ref4", 1, "carro"), w("ref4", 1, "horas_lei")], ["10", "11", "10", "5"]);
  assert.deepEqual([w("ref4", 2, ""), w("ref4", 2, "aluguel"), w("ref4", 2, "carro")], ["9", "7", "9"]);
  assert.deepEqual([w("adulto1", 1, ""), w("adulto1", 1, "aluguel")], ["8", "8"]);
  const al = rows.find((r) => r.familia === "ref4" && r.trabalhadores === "1" && r.cenario === "sem_creche" && r.variante === "aluguel");
  assert.equal(al.custo_mensal, "1700.00");
  assert.equal(al.dlh_horas, (1700 / 11).toFixed(2));
});

test("E55: FGTS paga até 80% da prestação com 8% do salário; o fundo chinês, até a prestação inteira com 10%", () => {
  assert.equal(abatimentoFundo({ pais: "BR", prestacao: 1000, bruto: 3000, trabalhadores: 1 }), 240);
  assert.equal(abatimentoFundo({ pais: "BR", prestacao: 1000, bruto: 6000, trabalhadores: 2 }), 800); // 960 passa de 80% de 1.000
  assert.equal(abatimentoFundo({ pais: "CN", prestacao: 2000, bruto: 8000, trabalhadores: 2 }), 1600);
  assert.equal(abatimentoFundo({ pais: "CN", prestacao: 1000, bruto: 8000, trabalhadores: 2 }), 1000);
  assert.equal(abatimentoFundo({ pais: "US", prestacao: 1000, bruto: 8000, trabalhadores: 2 }), 0);
});

test("E55 no motor: o fundo abate a prestação no caminho do financiamento, não no aluguel", () => {
  const caso = (familia, n, v = "") => ({ recorte: "X", grupo: "referencia", familia, trabalhadores: String(n), variante: v, salario_mensal_bruto: "3000", salario_hora_liquido: "10", horas_mes: "100" });
  const rows = calcularDlh({
    lugares: [{ lugar: "X", pais: "BR" }],
    basket: [
      cesta("X", "ref4", "comida", 500), cesta("X", "ref4", "moradia", 1000), cesta("X", "ref4", "moradia", 900, "aluguel"),
      cesta("X", "adulto1", "comida", 300), cesta("X", "adulto1", "moradia", 700),
    ],
    wages: [caso("ref4", 1), caso("ref4", 2), caso("adulto1", 1)],
  });
  const r = (f, n, v) => rows.find((x) => x.familia === f && x.trabalhadores === String(n) && x.cenario === "sem_creche" && x.variante === v);
  assert.equal(r("ref4", 1, "").custo_mensal, "1500.00");
  assert.equal(r("ref4", 1, "").abatimento_fundo, "240.00");
  assert.equal(r("ref4", 1, "").dlh_horas, "126.00"); // (1.500 - 240) / 10
  assert.equal(r("ref4", 2, "").abatimento_fundo, "480.00");
  assert.equal(r("ref4", 2, "").comprometimento_pct, (1020 / 2000 * 100).toFixed(2));
  assert.equal(r("ref4", 1, "aluguel").abatimento_fundo, "0.00");
  assert.equal(r("ref4", 1, "aluguel").dlh_horas, "140.00");
  assert.equal(r("adulto1", 1, "").abatimento_fundo, "240.00");
});

test("CSV: ida e volta com vírgula, aspas e quebra de linha", () => {
  const rows = [{ a: "1,5", b: 'diz "oi"', c: "linha\nnova" }];
  const text = toCSV(rows, ["a", "b", "c"]);
  assert.deepEqual(parseCSV(text), [["a", "b", "c"], ["1,5", 'diz "oi"', "linha\nnova"]]);
});
