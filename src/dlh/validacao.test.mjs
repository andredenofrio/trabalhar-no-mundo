// Testes da comparação com salários dignos publicados (leaf-1.2.1:G2).
import test from "node:test";
import assert from "node:assert/strict";
import { calcularValidacao } from "./validacao.mjs";

const dlh = [
  { recorte: "X", familia: "ref4", cenario: "sem_creche", variante: "", custo_mensal: "3200.00", trabalhadores: "1" },
  { recorte: "X", familia: "ref4", cenario: "sem_creche", variante: "", custo_mensal: "3200.00", trabalhadores: "2" },
  { recorte: "X", familia: "ref4", cenario: "com_creche", variante: "", custo_mensal: "4000.00", trabalhadores: "2" },
  { recorte: "X", familia: "ref4", cenario: "sem_creche", variante: "carro", custo_mensal: "9999.00", trabalhadores: "2" },
  { recorte: "X", familia: "adulto1", cenario: "sem_creche", variante: "", custo_mensal: "1600.00", trabalhadores: "1" },
];
const wages = [{ recorte: "X", grupo: "referencia", descontos_pct: "20" }];
const pub = (fonte_id, familia, valor) => ({ indicador: "salario_digno_publicado", lugar: "X", familia, valor: String(valor), unidade: "moeda por mês", situacao: "encontrado", fonte_id });

test("salário por trabalhador (Anker): custo da família sem creche ÷ 2 trabalhadores (E52), em bruto", () => {
  const [r] = calcularValidacao({ dlh, wages, publicados: [pub("anker-x", "", 2000)], mapa: { "anker-x": { tipo: "trabalhador", nota: "Anker para X" } } });
  // 3200 ÷ 2 = 1600 líquido; ÷ (1 − 0,20) = 2000 bruto
  assert.equal(r.valor_dwwf, "2000.00");
  assert.equal(r.diferenca_pct, "0.00");
  assert.equal(r.familia, "ref4");
  assert.equal(r.cenario, "sem_creche");
  assert.match(r.explicacao, /Anker para X/);
});

test("renda da família (MIT): família com creche, em bruto; adulto sozinho sem creche", () => {
  const rows = calcularValidacao({
    dlh, wages,
    publicados: [pub("mit-x", "ref4", 4000), pub("mit-x", "adulto1", 2500)],
    mapa: { "mit-x": { tipo: "familia", nota: "MIT para X" } },
  });
  assert.deepEqual(rows.map((r) => [r.familia, r.cenario, r.valor_dwwf, r.diferenca_pct]), [
    ["ref4", "com_creche", "5000.00", "25.00"],
    ["adulto1", "sem_creche", "2000.00", "-20.00"],
  ]);
});

test("estimativa publicada sem regra no mapa é erro, não comparação inventada", () => {
  assert.throws(() => calcularValidacao({ dlh, wages, publicados: [pub("nova", "", 1)], mapa: {} }), /nova/);
});

test("linha não encontrada no inventário fica de fora", () => {
  const rows = calcularValidacao({ dlh, wages, publicados: [{ ...pub("anker-x", "", 1), situacao: "nao_localizado" }], mapa: { "anker-x": { tipo: "trabalhador", nota: "n" } } });
  assert.equal(rows.length, 0);
});

test("o custo comparado é o mesmo das horas: sem a parte da prestação que o fundo de habitação paga (E55)", () => {
  const comFundo = dlh.map((r) => (r.familia === "ref4" && r.cenario === "sem_creche" && r.trabalhadores === "2" && !r.variante ? { ...r, abatimento_fundo: "400.00" } : r));
  const [r] = calcularValidacao({ dlh: comFundo, wages, publicados: [pub("anker-x", "", 2000)], mapa: { "anker-x": { tipo: "trabalhador", nota: "Anker para X" } } });
  // (3200 − 400) ÷ 2 = 1400 líquido; ÷ (1 − 0,20) = 1750 bruto
  assert.equal(r.valor_dwwf, "1750.00");
  assert.match(r.explicacao, /fundo de habitação/);
});

test("valor publicado de outro período chega a 2025 pela inflação do país; o original fica na explicação", () => {
  const indices = [
    { pais: "BR", periodo: "2024-06", indice: "100" },
    ...Array.from({ length: 12 }, (_, i) => ({ pais: "BR", periodo: `2025-${String(i + 1).padStart(2, "0")}`, indice: "105" })),
  ];
  const p = { ...pub("anker-x", "", 2000), pais: "BR", periodo: "2024-06" };
  const [r] = calcularValidacao({ dlh, wages, publicados: [p], indices, mapa: { "anker-x": { tipo: "trabalhador", nota: "Anker para X" } } });
  // 2000 × 105 ÷ 100 = 2100; WWF 2000 → −4,76%
  assert.equal(r.valor_publicado, "2100.00");
  assert.equal(r.diferenca_pct, "-4.76");
  assert.match(r.explicacao, /2000 \(2024-06\)/);
  const [r25] = calcularValidacao({ dlh, wages, publicados: [{ ...p, periodo: "2025" }], indices, mapa: { "anker-x": { tipo: "trabalhador", nota: "Anker para X" } } });
  assert.equal(r25.valor_publicado, "2000.00");
  assert.throws(() => calcularValidacao({ dlh, wages, publicados: [{ ...p, periodo: "2023-01" }], indices, mapa: { "anker-x": { tipo: "trabalhador", nota: "n" } } }), /índice/);
});
