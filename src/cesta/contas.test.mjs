// Testes das contas da cesta (tarefa 1.1.2). Rodar: node --test "src/cesta/*.test.mjs"
import test from "node:test";
import assert from "node:assert/strict";
import { fatorInflacao, contaTarifa, taxaMensal, prestacaoPrice, prestacaoSac, linhasReserva, custoCarroMes, valeTransporte, salarioBasicoBR, prestacaoCombinada, deflatoresMensais, fluxoPrice, fluxoSac, somaFluxos, mediaReal, seguroHipotecaUS, segurosSFH, comSeguros, fluxoSacTR, trMensal, DIAS_MES, DIAS_UTEIS_MES } from "./contas.mjs";

const quase = (a, b, tol = 0.005) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test("inflação: leva o mês, o ano ou um mês ainda sem índice para a média de 2025", () => {
  const idx = [];
  for (let m = 1; m <= 12; m++) idx.push({ pais: "BR", periodo: `2024-${String(m).padStart(2, "0")}`, indice: "100" });
  for (let m = 1; m <= 12; m++) idx.push({ pais: "BR", periodo: `2025-${String(m).padStart(2, "0")}`, indice: String(105 + m) }); // média 111,5
  idx.push({ pais: "BR", periodo: "2026-01", indice: "123" });
  quase(fatorInflacao(idx, "BR", "2024").fator, 1.115);
  quase(fatorInflacao(idx, "BR", "2024-06-15").fator, 1.115);
  quase(fatorInflacao(idx, "BR", "2025").fator, 1);
  quase(fatorInflacao(idx, "BR", "2025-03").fator, 1); // dentro do ano de referência não se corrige
  const f = fatorInflacao(idx, "BR", "2026-11");
  quase(f.fator, 111.5 / 123);
  assert.match(f.aviso, /2026-11.*2026-01/);
  assert.throws(() => fatorInflacao(idx, "US", "2024"), /US/);
  // média anual publicada vale no lugar da média dos meses (EUA sem outubro de 2025)
  const us = [{ pais: "US", periodo: "2025", indice: "110" }, { pais: "US", periodo: "2024-05", indice: "100" }];
  quase(fatorInflacao(us, "US", "2024-05").fator, 1.1);
  // mês sem índice mensal, mas com média anual publicada (China): usa a média do ano
  const cn = [{ pais: "CN", periodo: "2024", indice: "100" }, { pais: "CN", periodo: "2025", indice: "102" }, { pais: "CN", periodo: "2026-01", indice: "104" }];
  const f2 = fatorInflacao(cn, "CN", "2024-10");
  quase(f2.fator, 1.02);
  assert.match(f2.aviso, /média de 2024/);
  quase(fatorInflacao(cn, "CN", "2026-11").fator, 102 / 104);
});

test("água em faixas: a conta de 10 m³ da Copasa bate com a do inventário (R$ 103,045)", () => {
  const copasa = [
    { componente: "agua", tipo: "fixo", preco: "22.60", unidade: "m3" },
    { componente: "agua", tipo: "faixa", de: "0", ate: "5", preco: "2.34", unidade: "m3" },
    { componente: "agua", tipo: "faixa", de: "5", ate: "10", preco: "4.987", unidade: "m3" },
    { componente: "agua", tipo: "faixa", de: "10", ate: "15", preco: "7.727", unidade: "m3" },
    { componente: "esgoto", tipo: "fixo", preco: "16.71", unidade: "m3" },
    { componente: "esgoto", tipo: "faixa", de: "0", ate: "5", preco: "1.73", unidade: "m3" },
    { componente: "esgoto", tipo: "faixa", de: "5", ate: "10", preco: "3.690", unidade: "m3" },
    { componente: "esgoto", tipo: "faixa", de: "10", ate: "15", preco: "5.718", unidade: "m3" },
  ];
  quase(contaTarifa(copasa, 10), 103.045);
  quase(contaTarifa(copasa, 12), 103.045 + 2 * (7.727 + 5.718));
});

test("água com mínimo até 10 m³ e faixa acima (Sabesp); unidades dos EUA; taxa percentual", () => {
  const sabesp = [
    { componente: "agua", tipo: "minimo", de: "0", ate: "10", preco: "40.42", unidade: "m3" },
    { componente: "agua", tipo: "faixa", de: "10", ate: "20", preco: "6.40", unidade: "m3" },
  ];
  quase(contaTarifa(sabesp, 3), 40.42);
  quase(contaTarifa(sabesp, 12.5), 40.42 + 2.5 * 6.40);
  quase(contaTarifa([{ componente: "agua", tipo: "faixa", de: "0", ate: "", preco: "10", unidade: "ccf" }], 2.8316846592), 10);
  quase(contaTarifa([{ componente: "agua", tipo: "faixa", de: "1", ate: "", preco: "5", unidade: "kgal" }], 3.785411784 * 3), 10);
  const mpls = [
    { componente: "agua", tipo: "fixo", preco: "10", unidade: "ccf" },
    { componente: "agua", tipo: "faixa", de: "0", ate: "", preco: "4", unidade: "ccf" },
    { componente: "agua", tipo: "percentual", preco: "10", unidade: "ccf" },
  ];
  quase(contaTarifa(mpls, 2.8316846592 * 2), 10 + 8 + 0.8);
  const ny = [{ componente: "agua_esgoto", tipo: "faixa", de: "0", ate: "", preco: "12", unidade: "ccf" }, { componente: "agua_esgoto", tipo: "piso", preco: "38", unidade: "ccf" }];
  quase(contaTarifa(ny, 2.8316846592), 38);
  quase(contaTarifa(ny, 2.8316846592 * 4), 48);
});

test("financiamento: Price e SAC", () => {
  quase(prestacaoPrice(100000, 0.005, 360), 599.55);
  quase(prestacaoPrice(1200, 0, 12), 100);
  const s = prestacaoSac(120000, 0.01, 120);
  quase(s.primeira, 2200);
  quase(s.media, 1605);
  quase(taxaMensal(12, "nominal"), 0.01);
  quase(taxaMensal(12.6825, "efetiva"), 0.01, 1e-6);
  assert.throws(() => taxaMensal(5, "outra"), /convenção/);
});

test("reserva de 5%: comum, por número de trabalhadores, da creche e refeita em cada variante", () => {
  const l = (item, custo, extra = {}) => ({ recorte: "X", familia: "ref4", item, custo_mensal: String(custo), variante: "", trabalhadores: "", ...extra });
  const linhas = [
    l("comida", 1000), l("moradia", 2000), l("creche", 400),
    l("transporte", 100, { trabalhadores: "1" }), l("transporte", 200, { trabalhadores: "2" }),
    l("moradia", 1500, { variante: "aluguel" }),
  ];
  const r = linhasReserva(linhas, { recorte: "X", familia: "ref4" });
  const v = (variante, item, trabalhadores = "") => r.find((x) => x.variante === variante && x.item === item && x.trabalhadores === trabalhadores)?.valor;
  quase(v("", "reserva"), 150);
  quase(v("", "reserva", "1"), 5);
  quase(v("", "reserva", "2"), 10);
  quase(v("", "creche"), 20);
  quase(v("aluguel", "reserva"), 125);
  quase(v("aluguel", "reserva", "2"), 10);
  assert.equal(v("aluguel", "creche"), undefined);
});

test("mês médio de 30,44 dias", () => quase(DIAS_MES, 30.4375));

test("carro da reserva da E9: prestação, seguro e taxas por casa; combustível e manutenção por trabalhador", () => {
  const base = { preco: 100000, entradaPct: 0, jurosAnualPct: 12, convencao: "nominal", prazoMeses: 60,
    consumoKmPorLitro: 10, precoLitro: 6, seguroAno: 2400, taxasAno: 1200, manutencaoPorKm: 0.1 };
  const um = custoCarroMes({ ...base, trabalhadores: 1 });
  const km1 = 2 * 10 * DIAS_UTEIS_MES;
  quase(um.kmMes, km1);
  quase(um.prestacao, 2224.44);
  quase(um.combustivel, km1 / 10 * 6);
  quase(um.seguro, 200);
  quase(um.taxas, 100);
  quase(um.manutencao, km1 * 0.1);
  const dois = custoCarroMes({ ...base, trabalhadores: 2 });
  quase(dois.prestacao, um.prestacao); // um carro por casa
  quase(dois.combustivel, 2 * um.combustivel);
  quase(dois.manutencao, 2 * um.manutencao);
  // entrada e imposto na compra mudam só o valor financiado
  const comImposto = custoCarroMes({ ...base, entradaPct: 20, impostoCompraPct: 7, trabalhadores: 1 });
  quase(comImposto.prestacao, prestacaoPrice(100000 * 1.07 * 0.8, 0.01, 60));
  assert.throws(() => custoCarroMes({ ...base, consumoKmPorLitro: 0, trabalhadores: 1 }), /consumo/);
});

test("vale-transporte no Brasil: o trabalhador paga a passagem até 6% do salário básico (Lei 7.418/1985)", () => {
  quase(valeTransporte(238.70, 3004.76), 180.29);
  quase(valeTransporte(100, 3004.76), 100);
  // o bruto de data/wages.csv soma o 13º e o terço de férias de 78,2% (E57, E141): básico = bruto × 12 ÷ 13,2607
  quase(salarioBasicoBR(3320.43), 3004.76, 0.01);
});

test("E55: empréstimo combinado na China, a parte do fundo até o teto à taxa dele e o resto à comercial", () => {
  const i26 = 0.026 / 12, i31 = 0.031 / 12;
  const r = prestacaoCombinada(2000000, 1300000, i26, i31, 360);
  quase(r.fundo, prestacaoPrice(1300000, i26, 360));
  quase(r.comercial, prestacaoPrice(700000, i31, 360));
  quase(r.prestacao, r.fundo + r.comercial);
  // abaixo do teto, tudo pelo fundo
  const s = prestacaoCombinada(800000, 1300000, i26, i31, 360);
  quase(s.prestacao, prestacaoPrice(800000, i26, 360));
  quase(s.comercial, 0);
});

test("E70: deflator mês a mês pela inflação esperada de cada ano do financiamento", () => {
  const proj = [{ pais: "BR", ano: "2027", inflacao_pct: "0" }, { pais: "BR", ano: "2026", inflacao_pct: "12" }, { pais: "US", ano: "2026", inflacao_pct: "50" }];
  const d = deflatoresMensais(proj, "BR", 36);
  assert.equal(d.length, 36);
  quase(d[0], Math.pow(1.12, 1 / 12), 1e-9);
  quase(d[11], 1.12, 1e-9); // o 1º ano do financiamento usa a projeção de 2026
  quase(d[23], 1.12, 1e-9); // 2027 a 0%
  quase(d[35], 1.12, 1e-9); // depois do último ano projetado, repete o último
  assert.throws(() => deflatoresMensais(proj, "CN", 12), /sem CN/);
});

test("E70: média real das prestações e dos juros", () => {
  const P = 100000, i = 0.01, n = 120, sem = Array(n).fill(1);
  const price = mediaReal(fluxoPrice(P, i, n), sem);
  quase(price.prestacao, prestacaoPrice(P, i, n));
  quase(price.jurosAno, (prestacaoPrice(P, i, n) * n - P) / (n / 12), 0.01);
  const sac = mediaReal(fluxoSac(P, i, n), sem);
  quase(sac.prestacao, prestacaoSac(P, i, n).media);
  quase(fluxoSac(P, i, n)[0].prestacao, prestacaoSac(P, i, n).primeira);
  // com inflação, a prestação constante vale menos a cada mês
  const proj = [{ pais: "US", ano: "2026", inflacao_pct: "12" }, { pais: "US", ano: "2027", inflacao_pct: "0" }];
  const r = mediaReal(Array(24).fill({ prestacao: 100, juros: 0 }), deflatoresMensais(proj, "US", 24));
  let soma = 12 * 100 / 1.12;
  for (let t = 1; t <= 12; t++) soma += 100 / Math.pow(1.12, t / 12);
  quase(r.prestacao, soma / 24, 1e-9);
  quase(r.nominal, 100);
  // empréstimo combinado: soma das duas partes mês a mês
  const c = somaFluxos(fluxoPrice(1300000, 0.026 / 12, 360), fluxoPrice(700000, 0.031 / 12, 360));
  quase(c[0].prestacao, prestacaoCombinada(2000000, 1300000, 0.026 / 12, 0.031 / 12, 360).prestacao);
  assert.throws(() => mediaReal(fluxoPrice(P, i, n), [1]), /meses/);
});

test("E72: seguro da hipoteca nos EUA até o saldo chegar a 78% do valor, com renovação depois do 10º ano", () => {
  const valor = 100000, emprestimo = 97000, i = 0.066 / 12, fl = fluxoPrice(emprestimo, i, 360);
  const pmi = seguroHipotecaUS(fl, { emprestimo, valor, taxaAnoPct: 0.7, renovacaoAnoPct: 0.2 });
  quase(pmi[0], 97000 * 0.007 / 12);
  quase(pmi[119], 97000 * 0.007 / 12);                      // 10º ano: taxa cheia sobre o empréstimo original
  const fim = fl.findIndex((x) => x.saldo <= 78000);
  assert.ok(fim > 120 && fim < 180, `fim em ${fim}`);         // perto do 12º ano com 3% de entrada e 6,6%
  quase(pmi[fim - 1], 97000 * 0.002 / 12);                  // depois do 10º ano, a renovação
  assert.equal(pmi[fim], 0);
  assert.equal(pmi.at(-1), 0);
  const c = comSeguros(fl, pmi);
  quase(c[0].prestacao, fl[0].prestacao + pmi[0]);
  quase(mediaReal(c, Array(360).fill(1)).seguro, pmi.reduce((s, x) => s + x, 0) / 360);
});

test("E72: seguros do financiamento no Brasil sobre o saldo (MIP) e sobre o valor do imóvel (DFI)", () => {
  const fl = fluxoSac(120000, 0.01, 120);
  const s = segurosSFH(fl, { mipMesPct: 0.02, dfiMesPct: 0.01, valor: 150000, administracao: 25 });
  quase(s[0], 120000 * 0.0002 + 150000 * 0.0001 + 25);
  quase(s[119], 1000 * 0.0002 + 150000 * 0.0001 + 25);
});

test("E73: SAC do SFH com TR: saldo corrigido antes dos juros e amortização pelo saldo corrigido ÷ meses que faltam", () => {
  const sem = fluxoSacTR(120000, 0.01, 120, Array(120).fill(0));
  quase(sem[0].prestacao, prestacaoSac(120000, 0.01, 120).primeira);
  quase(sem.reduce((s, x) => s + x.prestacao, 0) / 120, prestacaoSac(120000, 0.01, 120).media);
  const tr = trMensal(120, 12, 0);
  quase(tr[0], Math.pow(1.12, 1 / 12) - 1, 1e-12);
  assert.equal(tr[12], 0);
  const com = fluxoSacTR(120000, 0.01, 120, tr);
  quase(com[0].saldo, 120000 * (1 + tr[0]));
  quase(com[0].juros, com[0].saldo * 0.01);
  quase(com[0].prestacao, com[0].saldo / 120 + com[0].juros);
  quase(com[11].correcao, 1.12, 1e-9);
  quase(com.at(-1).saldo - com.at(-1).prestacao + com.at(-1).juros, 0, 1e-6); // quita no fim
  // o seguro de danos incide sobre o valor corrigido pela TR
  const s = segurosSFH(com, { dfiMesPct: 0.01, valor: 150000 });
  quase(s[11], 150000 * 1.12 * 0.0001);
});
