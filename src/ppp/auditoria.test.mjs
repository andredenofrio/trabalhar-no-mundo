// Testes da auditoria da PPC (leaf-1.2.3, E88 e E89), com uma cesta pequena feita à mão.
import test from "node:test";
import assert from "node:assert/strict";
import { calcularAuditoria, mediaAnual } from "./auditoria.mjs";

const l = (recorte, item, custo, variante = "", familia = "ref4") => ({ recorte, familia, item, custo_mensal: String(custo), variante, trabalhadores: "" });
const basket = [
  l("BR-MED", "comida", 1000), l("BR-MED", "moradia", 1000), l("BR-MED", "saude", 300), l("BR-MED", "educacao", 200),
  l("BR-MED", "creche", 9999), l("BR-MED", "comida", 9999, "", "adulto1"),
  l("CN-MED", "comida", 2000), l("CN-MED", "moradia", 2500), l("CN-MED", "saude", 400), l("CN-MED", "educacao", 100),
  l("US-MED", "comida", 600), l("US-MED", "moradia", 800), l("US-MED", "saude", 500), l("US-MED", "educacao", 100),
  l("BR-SP", "comida", 1200), l("BR-SP", "moradia", 1000), l("BR-SP", "moradia", 2000, "aluguel"),
  l("CN-SH", "comida", 2400), l("CN-SH", "moradia", 6000), l("CN-SH", "moradia", 4000, "aluguel"),
  l("US-NY", "comida", 700), l("US-NY", "moradia", 1500), l("US-NY", "energia", 100),
  l("US-NY", "moradia", 1500, "aluguel"), l("US-NY", "energia", 0, "aluguel"),
];
const ppc = [
  { pais: "BR", ano: "2021", ppc: "2", cambio: "5" }, { pais: "BR", ano: "2025", ppc: "2.5", cambio: "5" },
  { pais: "CN", ano: "2021", ppc: "4", cambio: "7" }, { pais: "CN", ano: "2025", ppc: "3.5", cambio: "7" },
  { pais: "US", ano: "2021", ppc: "1", cambio: "1" }, { pais: "US", ano: "2025", ppc: "1", cambio: "1" },
];
const mes = (pais, ano, indice) => Array.from({ length: 12 }, (_, i) => ({ pais, periodo: `${ano}-${String(i + 1).padStart(2, "0")}`, indice: String(indice) }));
const indices = [
  { pais: "BR", periodo: "2021", indice: "100" }, { pais: "BR", periodo: "2025", indice: "130" },
  { pais: "CN", periodo: "2021", indice: "100" }, { pais: "CN", periodo: "2025", indice: "100" },
  ...mes("US", 2021, 100), { pais: "US", periodo: "2025", indice: "120" },
];
const d = (recorte, horas) => ({ recorte, familia: "ref4", trabalhadores: "2", cenario: "sem_creche", variante: "", dlh_horas: String(horas) });
const dlh = [d("BR-MED", 300), d("CN-MED", 250), d("US-MED", 150), { ...d("BR-MED", 1), cenario: "com_creche" }];
const lugares = [{ lugar: "BR-MED", nome: "Capivari (SP)" }, { lugar: "BR-SP", nome: "São Paulo (capital)" }];
const rodar = () => calcularAuditoria({ basket, dlh, ppc, indices, lugares });
const h = (rows, id) => rows.filter((r) => r.hipotese === id);

test("as 7 hipóteses saem, com valores numéricos, direção e tamanho", () => {
  const rows = rodar();
  for (let i = 1; i <= 7; i++) assert.ok(h(rows, `H${i}`).length, `falta H${i}`);
  for (const r of rows) {
    for (const c of ["br", "cn", "us"]) assert.ok(Number.isFinite(Number(r[c])), `${r.hipotese} ${c}`);
    assert.ok(r.direcao && r.tamanho && r.motivo.length >= 20, r.hipotese);
  }
});

test("H1: custo local ÷ custo nos EUA, sobre a PPC de 2025; sem creche e sem o adulto sozinho", () => {
  const [r] = h(rodar(), "H1");
  // Brasil: 2500 ÷ 2000 = 1,25; ÷ 2,5 = 0,5. China: 5000 ÷ 2000 = 2,5; ÷ 3,5 = 0,7143.
  assert.equal(r.br, "0.5000");
  assert.equal(r.cn, "0.7143");
  assert.equal(r.us, "1.0000");
  assert.match(r.direcao, /Brasil: a cesta do WWF é mais barata/);
  assert.equal(r.tamanho, "Brasil −50,0%; China −28,6%");
});

test("H2: comprar contra alugar, com as contas da casa que o aluguel bruto já inclui", () => {
  const [r] = h(rodar(), "H2");
  // Brasil: 1000 ÷ 2000 = 0,5. EUA: (1500 + 100) ÷ (1500 + 0) = 1,0667. 0,5 ÷ 1,0667 = 0,4688.
  assert.equal(r.br, "0.4688");
  assert.match(r.direcao, /superestima o custo da casa comprada no Brasil/);
});

test("H3: a comida sobre a PPC geral; H5: a cesta sem saúde e educação sobre a cesta inteira", () => {
  const rows = rodar();
  // Comida: Brasil 1000 ÷ 600 ÷ 2,5 = 0,6667 (a PPC não se cancela: é a da comida sobre a geral).
  assert.equal(h(rows, "H3")[0].br, "0.6667");
  assert.match(h(rows, "H3")[0].direcao, /mais barata do que a PPC geral indica no Brasil/);
  // Sem saúde e educação: Brasil 2000 ÷ 1400 ÷ 2,5 = 0,5714; ÷ 0,5 = 1,1429.
  assert.equal(h(rows, "H5")[0].br, "1.1429");
  assert.match(h(rows, "H5")[0].tamanho, /Brasil 20,0%, China 10,0%, EUA 30,0%/);
});

test("H4: o lugar mais caro sobre o mais barato, com o nome do lugar", () => {
  const [r] = h(rodar(), "H4");
  assert.equal(r.br, "1.1364");
  assert.match(r.tamanho, /Brasil 1,14 \(Capivari sobre São Paulo\)/);
});

test("H6: a PPC de 2021 levada pela inflação relativa; a média anual pede os 12 meses", () => {
  const [r] = h(rodar(), "H6");
  // Brasil: 2 × 1,30 ÷ 1,20 ÷ 2,5 = 0,8667. China: 4 × 1 ÷ 1,2 ÷ 3,5 = 0,9524.
  assert.equal(r.br, "0.8667");
  assert.equal(r.cn, "0.9524");
  assert.match(r.direcao, /mais de 5%/);
  assert.equal(mediaAnual(indices, "US", 2021), 100);
  assert.throws(() => mediaAnual(mes("US", 2021, 100).slice(1), "US", 2021), /12 meses/);
});

test("H7: a ordem em dinheiro e em horas, lida dos números", () => {
  const rows = h(rodar(), "H7");
  assert.equal(rows.length, 3);
  assert.equal(rows[0].tamanho, "ordem pelo câmbio: EUA > China > Brasil");
  assert.equal(rows[2].tamanho, "ordem pelas horas: Brasil > China > EUA");
  assert.match(rows[0].direcao, /câmbio e PPC dão a mesma ordem em dinheiro; em horas, a ordem se inverte/);
});

test("falta de PPC ou de linha em dlh é erro, não zero", () => {
  assert.throws(() => calcularAuditoria({ basket, dlh, indices, ppc: ppc.filter((x) => x.pais !== "CN") }), /falta ppc de CN/);
  assert.throws(() => calcularAuditoria({ basket, ppc, indices, dlh: dlh.filter((x) => x.recorte !== "CN-MED") }), /falta a linha de CN-MED/);
});
