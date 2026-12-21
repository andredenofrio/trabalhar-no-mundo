#!/usr/bin/env node
// Confere no navegador o salário editável, o salário que fecha a conta e a entrada do site (tarefa 1.5.8, E144, E145). Compara a tela
// com src/cidades/salario.mjs, que o gerador e os testes já conferem com o motor do estudo. Uso: node src/cidades/confere-salario.mjs
// (lê deploy/, montada por src/site/publicar.mjs; pede o Playwright com chromium).
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { dadosDasCidades } from "./dados.mjs";
import { conta } from "./conta.mjs";
import { motorDaPagina } from "./salario.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), U = pathToFileURL(root + path.sep).href + "deploy/";
const { cidades } = dadosDasCidades(root), P = motorDaPagina(root), ruins = [], ok = (c, m) => { if (!c) ruins.push(m); }, POR = Object.fromEntries(cidades.map((l) => [l.id, l]));
const n0 = (x) => Math.round(x).toLocaleString("pt-BR"), MOEDA = { BR: "R$ ", CN: "CN¥ ", US: "US$ " };
const est = (l, g, m, e = {}) => ({ g, m: m === 1 && !(g === "a" ? l.sa : l.a) ? 0 : m, c: 0, o: 0, b: 0, j: 0, ...e });
const horas = (l, g, m, w, e) => { const x = est(l, g, m, e), r = conta(w ? { trab: l.trab, [(g === "a" ? "s" : "") + "cad"[x.m]]: P.comSalario(P.MOTOR, l, g, x.m, w) } : l, x); return r.total / r.quem; };
const fecha = (l, g, m, e) => Math.ceil(P.queFecha(P.MOTOR, conta, l, est(l, g, m, e), l.faixa[g]) / 10 - 1e-6) * 10;
const b = await chromium.launch();
const nova = async (w, h, tema = "light") => { const pg = await (await b.newContext({ viewport: { width: w, height: h }, colorScheme: tema })).newPage(); pg.on("pageerror", (e) => ruins.push("erro: " + e)); return pg; };
const vai = async (pg, h) => { await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html#" + h); await pg.waitForTimeout(60); };
const le = (pg, x = "a") => pg.evaluate((x) => { const i = document.getElementById("sal-" + x), f = i.form, q = (s) => f.querySelector(s), on = document.querySelector("#lista .l.on"); return { v: i.value, inv: i.getAttribute("aria-invalid"), d: document.getElementById("sal-d-" + x).innerText, fecha: q(".sal-n").innerText, falta: f.querySelector(".sal-f .sal-d").innerText, horas: on.querySelector(".l-h b").innerText, tag: (on.querySelector(".tag") || {}).innerText || "", linha: [...document.querySelector(`#corpo tr[data-l="${f.dataset.cid}"]`).children].map((c) => c.textContent), foco: document.activeElement.id, corta: f.scrollWidth > f.clientWidth + 1, doc: document.documentElement.scrollWidth, r: document.querySelector(".d-r").innerText }; }, x);
const escreve = async (pg, t, x = "a") => { await pg.fill("#sal-" + x, t); await pg.press("#sal-" + x, "Enter"); };

// as 18 cidades, nos seis modos: o salário do estudo, o que fecha, um salário escrito, usar o que fecha e voltar
const umaLargura = async (w, h, modos, tema) => {
  const pg = await nova(w, h, tema); let n = 0;
  for (const [g, m] of modos) for (const l of cidades) {
    await vai(pg, `cidade/${l.id}${["~financiada", "", "~semprestacao"][m]}${g === "a" ? "~so" : ""}`);
    const q = `${w} ${l.id} ${g}${m}`, f = fecha(l, g, m), seu = Math.min(Math.round(l.sal.mes * 1.37), l.faixa[g][1]);
    let r = await le(pg);
    ok(r.v === n0(l.sal.mes) && /outro salário/.test(r.d), `${q}: começa com ${r.v}, ${r.d}`); ok(r.fecha === MOEDA[l.pais] + n0(f), `${q}: fecha com ${r.fecha}, era ${f}`);
    ok(r.linha[1] === MOEDA[l.pais] + n0(l.sal.mes) && r.linha[2] === MOEDA[l.pais] + n0(f), `${q}: tabela ${r.linha.slice(0, 4)}`);
    ok(r.falta.includes(n0(Math.abs(f - Math.round(l.sal.mes)))) && (f > l.sal.mes ? /^Faltam/ : /passa/).test(r.falta), `${q}: ${r.falta}`);
    ok(!r.corta && r.doc <= w, `${q}: bloco do salário cortado`);
    await escreve(pg, n0(seu)); r = await le(pg);
    ok(r.v === n0(seu) && r.horas === n0(horas(l, g, m, seu)) && /você escreveu/.test(r.d) && r.tag.includes("salário de " + MOEDA[l.pais] + n0(seu)), `${q}: com ${seu}, ${r.horas} horas, era ${n0(horas(l, g, m, seu))}; ${r.tag}`);
    ok(r.linha[1] === MOEDA[l.pais] + n0(seu) && /você escreveu/.test(r.linha[0]) && r.linha.includes(r.horas), `${q}: tabela com ${seu}: ${r.linha}`); ok(!r.corta && r.doc <= w && r.foco === (w >= 1000 ? "sal-a" : "ok-a"), `${q}: foco ${r.foco} ou bloco cortado`);
    await pg.click("#usa-a"); r = await le(pg); ok(r.foco === (w >= 1000 ? "sal-a" : "ok-a"), `${q}: foco depois de usar o que fecha: ${r.foco}`);
    ok(r.v === n0(f) && Math.round(horas(l, g, m, f)) <= Math.round(l.trab / 2) && /^(Bate com|Cabe)/.test(r.r) && /É o salário que está na conta/.test(r.falta), `${q}: usar o que fecha: ${r.v}, ${r.r}`);
    await pg.click("#volta-a"); r = await le(pg); ok(r.v === n0(l.sal.mes) && r.horas === n0(horas(l, g, m)) && !/salário de/.test(r.tag), `${q}: voltar ao da cidade: ${r.v}, ${r.horas}`);
    n++;
  }
  await pg.context().close(); return n;
};
// o que se escreve: formatos aceitos, avisos, o que fica pendente, a comparação, quem mora e as mudanças
const casos = async () => {
  const pg = await nova(390, 844), l = POR["BR-MEDALTA"];
  await vai(pg, "cidade/BR-MEDALTA");
  for (const [t, w] of [["4000", 4000], ["4.000", 4000], ["R$ 4.000,00", 4000], ["4000,50", 4000.5], ["4000.50", 4000.5], ["12.345,67", 12345.67]]) { await escreve(pg, t); const r = await le(pg); ok(r.horas === n0(horas(l, "f", 1, w)) && !r.inv, `formato ${t}: ${r.horas}`); }
  const antes = (await le(pg)).horas;
  for (const t of ["", "abc", "50", "2.7", "9.999.999"]) { await escreve(pg, t); const r = await le(pg); ok(r.inv === "true" && /entre R\$ 300 e R\$ 100\.000/.test(r.d) && r.horas === antes && r.foco === "sal-a", `aviso para "${t}": ${r.d}, ${r.horas}`); }
  await escreve(pg, String(Math.round(l.sal.mes))); { const r = await le(pg); ok(r.horas === n0(horas(l, "f", 1)) && /outro salário/.test(r.d), "escrever o da cidade devia voltar a ele"); }
  await pg.click("#ok-a"); ok(await pg.evaluate(() => document.activeElement.id === "sal-a"), "refazer sem mudar devia levar ao campo");
  // escrito e não enviado: o toque seguinte já leva o número junto
  await pg.fill("#sal-a", "3.500"); await pg.click("#casa-0"); { const r = await le(pg); ok(r.horas === n0(horas(l, "f", 0, 3500)) && r.v === "3.500", `pendente: ${r.horas}`); }
  await pg.click("#b-se"); await pg.click("#m-ca"); await pg.click("#m-oa"); { const r = await le(pg); ok(r.fecha === "R$ " + n0(fecha(l, "f", 0, { c: 1, o: 1 })) && r.horas === n0(horas(l, "f", 0, 3500, { c: 1, o: 1 })), `com mudanças: ${r.fecha}, ${r.horas}`); }
  // a comparação: cada campo só mexe na cidade dele, e o aviso diz de quem é o salário
  await vai(pg, "cidade/BR-MEDALTA/CN-MEDALTA"); await escreve(pg, "20.000", "b");
  { const r = await pg.evaluate(() => [[...document.querySelectorAll(".ct-f b")].map((x) => x.innerText), document.querySelector(".d-av").textContent, document.getElementById("sal-a").value, document.documentElement.scrollWidth]); ok(r[0][0] === n0(horas(l, "f", 1)) && r[0][1] === n0(horas(POR["CN-MEDALTA"], "f", 1, 20000)) && /Lishui é o que você escreveu, CN¥ 20\.000/.test(r[1]) && !/é a média, porque|provisório/.test(r[1]) && r[2] === n0(l.sal.mes) && r[3] <= 390, "comparação: " + r.join(" | ")); }
  await vai(pg, "cidade/US-NY~so"); await escreve(pg, "2.000"); ok((await le(pg)).horas === n0(horas(POR["US-NY"], "a", 1, 2000)), "Nova York, morando só, com 2.000");
  await pg.click("#quem-f"); { const r = await le(pg); ok(/não serve para a família aqui: a conta vai de US\$ 3\.000 a US\$ 10\.000/.test(r.d) && r.v === n0(POR["US-NY"].sal.mes) && r.horas === n0(horas(POR["US-NY"], "f", 1)), "fora da faixa da família, devia voltar ao da cidade: " + r.v); }
  await escreve(pg, "15.000"); ok(/entre US\$ 3\.000 e US\$ 10\.000.*não levantou/.test((await le(pg)).d), "aviso de Nova York");
  // logo abaixo do limite de um benefício, a conta pode fechar com um salário menor que o "a partir de": a tela não se contradiz
  await vai(pg, "cidade/BR-MEDALTA~semprestacao"); await pg.click("#b-se"); await pg.click("#m-ca"); await escreve(pg, "2.800");
  { const r = await le(pg), f = n0(fecha(l, "f", 2, { c: 1 })); ok(/^Cabe/.test(r.r) && r.falta === `Com este salário, a conta já fecha, por causa do abono do PIS. Acima de R$ 2.874, ele acaba, e a conta só volta a fechar em R$ ${f}.`, `limite do abono: ${r.r} | ${r.falta}`); }
  await escreve(pg, "2.890"); { const r = await le(pg); ok(/^Faltam/.test(r.falta) && !/^Cabe/.test(r.r), `acima do abono: ${r.r} | ${r.falta}`); }
  for (const x of cidades) for (const m of ["", "~financiada", "~semprestacao"]) { await vai(pg, `cidade/${x.id}${m}`); const f = Number((await le(pg)).fecha.replace(/\D/g, "")); for (const w of [f - 14, f - 6, f - 1, f]) { await escreve(pg, n0(w)); const r = await le(pg); ok(!(/^Cabe/.test(r.r) && /^Faltam/.test(r.falta)) && !(/^Faltam/.test(r.r) && /já fecha|está na conta/.test(r.falta)), `${x.id}${m} ${w}: ${r.r} | ${r.falta}`); } }
  // nada do que se escreve sai da página, e outra cidade guarda o dela
  await vai(pg, "cidade/BR-SP"); await escreve(pg, "7.777"); ok(await pg.evaluate(() => !/7\.?777/.test(location.href + JSON.stringify(history.state) + document.cookie + JSON.stringify(localStorage) + JSON.stringify(sessionStorage))), "o salário vazou para o endereço ou para a memória do navegador");
  await pg.click("#l-BR-RICO"); await pg.click("#l-BR-SP"); ok((await le(pg)).v === "7.777", "voltar à cidade devia manter o salário escrito nela");
  // as janelas, com o salário escrito, nos três países
  let j = 0;
  for (const [id, t] of [["BR-SP", "2.500"], ["BR-RURAL", "1.700"], ["CN-SH", "5.000"], ["CN-POBRE", "9.000"], ["US-RURAL", "3.000"], ["US-NY", "9.500"]]) for (const m of ["", "~financiada", "~semprestacao"]) {
    await vai(pg, "cidade/" + id + m); await escreve(pg, t);
    const r = await pg.evaluate(() => [...document.querySelectorAll(".d:not([hidden]) .i")].map((i) => { i.click(); const x = document.getElementById("x-item"), r = [i.id || i.dataset.i, x.matches(":popover-open"), x.scrollWidth <= x.clientWidth, /undefined|NaN|null|Infinity/.test(x.innerText), i.dataset.i === "salario" ? /você escreveu/.test(x.innerText) : true]; x.hidePopover(); return r; }));
    for (const x of r) { j++; ok(x[1] && x[2] && !x[3] && x[4], `${id}${m} janela ${x}`); }
  }
  await pg.context().close(); return j;
};
// larguras, com a comparação e um salário escrito nos dois lados; a entrada do site e o endereço antigo
const larguras = async () => {
  const pg = await nova(1440, 900);
  for (const [w, a] of [[320, 700], [360, 740], [768, 1000], [1000, 800], [1100, 800], [1280, 800], [1440, 900], [1859, 980], [2560, 1300]]) for (const h of ["cidade/BR-POBRE", "cidade/BR-RICO/CN-SH", "cidade/US-NY/BR-SP~so"]) {
    await pg.setViewportSize({ width: w, height: a }); await vai(pg, h); await escreve(pg, h.includes("US-NY") ? "9.999,99" : "99.999,99"); if (h.split("/").length > 2) await escreve(pg, "99.999,99", "b");
    const r = await pg.evaluate(() => ({ doc: document.documentElement.scrollWidth, corta: [...document.querySelectorAll(".sal,.sal-a,.sal-f,.sal-l,.pn-t,.ct")].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).length, campo: [...document.querySelectorAll(".sal input")].every((i) => i.scrollWidth <= i.clientWidth + 1) })); ok(r.doc <= w && !r.corta && r.campo, `${w} ${h}: ${JSON.stringify(r)}`);
  }
  await pg.goto(U + "cidades.html#cidade/BR-SP~so"); await pg.waitForTimeout(150); ok(/index\.html#cidade\/BR-SP~so$/.test(pg.url()) && !!(await pg.$("#l-BR-SP[aria-expanded=true]")), "o endereço antigo devia levar à entrada, com a cidade: " + pg.url());
  for (const f of ["index.html", "questionario.html", "metodo.html"]) { await pg.goto(U + f); const m = await pg.evaluate(() => [...document.querySelectorAll(".menu a")].map((a) => a.getAttribute("href") + (a.getAttribute("aria-current") ? "*" : ""))); ok(m.map((x) => x.replace("*", "")).join() === "index.html,questionario.html,metodo.html" && m.filter((x) => x.endsWith("*")).join() === f + "*", `menu em ${f}: ${m}`); }
  await pg.click('.menu a[href="index.html"]'); ok(!!(await pg.$("#lista .l-b")), "do método para a entrada"); await pg.click('.portas a[href="questionario.html"]'); ok(/questionario\.html$/.test(pg.url()), "da entrada para o questionário");
  await pg.context().close();
};
const [n1, n2, n3, j] = await Promise.all([umaLargura(390, 844, [["f", 1], ["a", 0], ["a", 2]], "dark"), umaLargura(1440, 900, [["f", 0], ["a", 1]]), umaLargura(1100, 800, [["f", 2]]), casos(), larguras()]);
await b.close();
if (ruins.length) { console.error(ruins.slice(0, 25).join("\n")); process.exit(1); }
console.log(`SALARIO OK (${n1 + n2 + n3} contas em 18 cidades e 6 modos, ${j} janelas)`);
