// O salário escrito na página e o que faz a conta fechar (E144). Valores calculados à mão, e a comparação com o motor das famílias
// (src/familias/salarios.mjs) em salários que não são os do estudo. O gerador já confere os 18 salários do estudo.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readObjects } from "../dlh/csv.mjs";
import { contaUS } from "../familias/salarios.mjs";
import { dadosDasCidades } from "./dados.mjs";
import { conta } from "./conta.mjs";
import { motorDaPagina, textoDoMotor } from "./salario.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const { cidades } = dadosDasCidades(root), { MOTOR, comSalario, queFecha } = motorDaPagina(root), POR = Object.fromEntries(cidades.map((l) => [l.id, l]));
const perto = (a, b, tol, oque = "") => assert.ok(Math.abs(a - b) <= tol, `${oque}: ${a}, e era ${b}`);

test("Palhoça, casal com R$ 4.000 na carteira de cada um", () => {
  const r = comSalario(MOTOR, POR["BR-MEDALTA"], "f", 1, 4000);
  // terço de férias de quem tem direito: 78,2% de 1.333,33 = 1.042,67 (E141); INSS do mês 373,41 e das férias 515,57:
  // 11 x 373,41 + 515,57 + 373,41 (13º) = 4.996,49 por ano de cada um
  // imposto anual: 49.042,67 - 20% = 39.234,13: 15% - 4.679,03 = 1.206,09 de cada um; 13º dos dois 242,78 (sem abono nem salário-família)
  perto(r.renda, (2 * 53042.67 - 2 * 4996.49 - 2 * 1206.09 - 242.78) / 12, 0.05, "renda");
  perto(r.hora, r.renda / 2 / 173.95, 0.001, "hora");
  // vale-transporte: 6% de 4.000 = 240, menos que a passagem de 435,38; o ano sem os 6,423% de férias
  perto(r.partes.onibus, 2 * 240 * 0.93577, 0.05, "ônibus");
});
test("Palhoça financiada: o FGTS paga 8% do salário com 13º e férias, até 80% da prestação", () => {
  const l = POR["BR-MEDALTA"], prest = l.c.partes.casa - l.d.partes.casa;
  perto(comSalario(MOTOR, l, "f", 0, 4000).fundo, Math.min(0.8 * prest, 2 * 0.08 * 53042.67 / 12), 0.01, "FGTS");
  perto(comSalario(MOTOR, l, "f", 0, 90000).fundo, 0.8 * prest, 0.01, "teto do FGTS");
});
test("o abono e o salário-família acabam nos limites deles", () => {
  const l = POR["BR-RURAL"], mao = (w) => comSalario(MOTOR, l, "f", 1, w).renda;
  perto(mao(2874) - mao(2874.02), 2 * 1518 / 12, 0.1, "abono");
  perto(mao(1906.04) - mao(1906.05), 2 * 2 * 65, 0.05, "salário-família");
});
test("Xangai: abaixo do piso e acima do teto, a contribuição sai do piso e do teto", () => {
  const l = POR["CN-SH"];
  perto(comSalario(MOTOR, l, "a", 2, 5000).renda, 5000 - 7460 * 0.105 - 5000 * 0.05, 0.01, "piso");
  // 600.000 - 60.000 - 69.381,72 = 470.618,28: 30% - 52.920 = 88.265,48
  perto(comSalario(MOTOR, l, "a", 2, 50000).renda, (600000 - 69381.72 - 88265.48) / 12, 0.01, "teto");
  // o fundo paga da prestação 10% do salário de cada um, com o mesmo teto: 2 x 10% de 37.302; abaixo do piso, 10% de 2.690
  perto(comSalario(MOTOR, l, "f", 0, 60000).fundo, 7460.4, 0.01, "fundo no teto");
  perto(comSalario(MOTOR, l, "f", 0, 2000).fundo, 538, 0.01, "fundo no piso");
});
test("EUA: igual ao motor das famílias em seis salários, na casa financiada e na alugada", () => {
  const basket = readObjects(fs.readFileSync(path.join(root, "data/basket.csv"), "utf8"));
  let n = 0;
  for (const l of cidades.filter((x) => x.pais === "US")) for (const [g, familia, t] of [["f", "ref4", { id: "a2t2b1e1", adultos: 2, trabalhadores: 2, criancas_0_2: 1, criancas_6_11: 1 }], ["a", "adulto1", { id: "a1t1b0e0", adultos: 1, trabalhadores: 1, criancas_0_2: 0, criancas_6_11: 0 }]]) for (const m of [0, 1]) for (const w of [1800, 3000, 4200, 6800, 8700, 10000]) {
    if (w < l.faixa[g][0]) continue;
    const r = contaUS({ lugar: l.id }, 12 * w, t, m ? "aluguel" : "", basket.filter((x) => x.recorte === l.id && x.familia === familia));
    perto(comSalario(MOTOR, l, g, m, w).renda, (r.bruto - r.descontos) / 12, 0.001, `${l.id} ${g}${m} ${w}`); n++;
  }
  assert.ok(n > 130, `só ${n} casos`);
});
test("o salário que fecha: nele e em tudo acima a conta fecha; logo abaixo, não", () => {
  for (const l of cidades) for (const g of ["f", "a"]) for (const m of [0, 1, 2]) {
    const k = (g === "a" ? "s" : "") + "cad"[m];
    if (!l[k]) continue;
    for (const x of [{}, { c: 1, o: 1 }, ...(l.pais === "BR" && g === "f" && !m ? [{ c: 1, o: 1, b: 1, j: 1 }] : [])]) {
      const est = { g, m, c: 0, o: 0, b: 0, j: 0, ...x }, f = queFecha(MOTOR, conta, l, est, l.faixa[g]);
      const sobra = (w) => { const r = conta({ trab: l.trab, [k]: comSalario(MOTOR, l, g, m, w) }, est); return r.renda - r.custo; };
      assert.ok(f, `${l.id} ${k}: nenhum salário fecha`);
      if (f > l.faixa[g][0]) assert.ok(sobra(f * 0.999) < 0, `${l.id} ${k} ${JSON.stringify(x)}: ${f} não é o menor`);
      for (let i = 0; i <= 1500; i++) { const w = f * (l.faixa[g][1] / f) ** (i / 1500); assert.ok(sobra(w) > -0.01, `${l.id} ${k} ${JSON.stringify(x)}: fecha em ${f}, mas não em ${w}`); }
    }
  }
});
test("o texto das contas na página não leva comentário nem nome interno", () => {
  assert.ok(!/\bDLH\b|\bDWI\b|DWWF|import |export |^\s*\/\//m.test(textoDoMotor(root)));
});
