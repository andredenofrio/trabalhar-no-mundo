#!/usr/bin/env node
// Confere a página das cidades num navegador de verdade (tarefa 1.5.8, G4, E127): a lista e a tabela nos seis modos (família
// ou adulto sozinho, casa alugada, comprada ou sem prestação), a conta de cada cidade, os 306 pares, cada mudança só na cidade dela, as
// janelas do "i", a casa trocando também na história, o endereço e o menu. Compara a tela com src/cidades/dados.mjs, que o
// gerador já conferiu com o motor do estudo. Uso: node src/cidades/confere-tela.mjs (lê deploy/, montada por
// src/site/publicar.mjs; pede o Playwright com chromium).
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { dadosDasCidades } from "./dados.mjs";
import { conta } from "./conta.mjs";
import { viagensMes } from "./caminho.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), U = pathToFileURL(root + path.sep).href + "deploy/";
const { cidades } = dadosDasCidades(root), ruins = [], ok = (c, m) => { if (!c) ruins.push(m); };
const n0 = (x) => Math.round(x).toLocaleString("pt-BR"), POR = Object.fromEntries(cidades.map((l) => [l.id, l]));
// A mesma regra da tela: sem dado de aluguel, entra a casa comprada; as horas são de cada adulto que trabalha.
const espera = (l, g, m, e = {}) => { const tem = g === "a" ? l.sa : l.a, r = conta(l, { g, m: m === 1 && !tem ? 0 : m, c: 0, o: 0, b: 0, j: 0, ...e }); return { ...r, cada: r.total / r.quem, jornada: r.trab / r.quem }; };
const b = await chromium.launch(), pg = await (await b.newContext({ viewport: { width: 390, height: 844 }, colorScheme: "dark" })).newPage();
pg.on("pageerror", (e) => ruins.push("erro: " + e));
await pg.goto(U + "index.html");
const lista = () => pg.evaluate(() => [...document.querySelectorAll("#lista .l-b")].map((x) => [x.dataset.cidade, x.querySelector(".l-h b").innerText, !!x.querySelector(".tag")]));
// Um endereço novo traz as escolhas dele; aqui o teste leva as que já estão na tela.
const abre = (h) => pg.evaluate(async (h) => { location.hash = h.includes("~") ? h : h + (/~.*$/.exec(location.hash) || [""])[0]; await new Promise((f) => setTimeout(f, 0)); await new Promise((f) => requestAnimationFrame(f)); }, h);
ok(await pg.evaluate(() => document.querySelector("#base").innerText.includes("casa alugada") && !document.querySelector('[aria-expanded="true"].l-b')), "a página não começa no aluguel, com as cidades fechadas");

const hh = (v) => (v > 0 && v < 0.5 ? "menos de 1" : n0(v)) + " h";

// lista, tabela e a conta de cada cidade, nos seis modos
await abre("cidade/BR-MEDALTA");
const lugarDaCasa = {};
for (const [g, m] of [["f", 1], ["f", 0], ["f", 2], ["a", 2], ["a", 0], ["a", 1]]) {
  await pg.evaluate(([g, m]) => { const q = document.getElementById("quem-" + g); if (!q.checked) q.click(); const c = document.getElementById("casa-" + m); if (c.getAttribute("aria-pressed") !== "true") c.click(); }, [g, m]);
  const v = await lista(), t = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll("#corpo tr")].map((r) => [r.dataset.l, [...r.children].map((x) => x.textContent.trim())])));
  ok(v.length === 18, `lista com ${v.length} cidades`);
  let antes = Infinity;
  for (const [id, h, tag] of v) {
    const r = espera(POR[id], g, m), falta = Math.round(r.cada) - Math.round(r.jornada);
    ok(h === n0(r.cada), `${id} ${g}${m}: ${h}, era ${n0(r.cada)}`);
    ok(r.cada <= antes + 1e-9, `${id} ${g}${m}: fora de ordem`); antes = r.cada;
    { const sem = m === 1 && !(g === "a" ? POR[id].sa : POR[id].a), fora = (m !== 2 && ({ "BR-POBRE": 1, "BR-RURAL": 1 })[id]) || (m === 1 && id === "BR-MED") || (m === 2 && id === "CN-SH"); ok(tag === !!(sem || fora), `${id} ${g}${m}: etiqueta da casa`); }
    ok(t[id].includes(n0(r.cada)) && t[id].includes((falta > 0 ? "faltam " : "sobram ") + n0(Math.abs(falta))), `${id} ${g}${m}: tabela ${t[id].join("|")}`);
  }
  for (const l of cidades) {
    await abre("cidade/" + l.id);
    const r = espera(l, g, m), x = await pg.evaluate(() => { const q = document.getElementById("b-todas"); if (q) q.click(); return { hs: [...document.querySelectorAll(".d:not([hidden]) .ps > .p")].map((p) => [p.getAttribute("aria-label"), p.querySelector(".p-h").textContent]), larg: document.documentElement.scrollWidth, foco: document.activeElement.id }; });
    ok(x.hs.length === (g === "f" ? 10 : 8), `${l.id} ${g}${m}: ${x.hs.length} partes`);
    ok(x.larg <= 390, `${l.id} ${g}${m}: rolagem lateral`);
    const onde = x.hs.findIndex(([k]) => k === "Casa"); if (m === 0) lugarDaCasa[g + l.id] = onde; if (m === 2 && g === "f") ok(lugarDaCasa[g + l.id] === onde, `${l.id}: a linha da casa mudou de lugar sem prestação`);
    const casa = x.hs.find(([k]) => k === "Casa"); ok(casa && casa[1] === hh(r.horas.casa / r.quem), `${l.id} ${g}${m}: casa ${casa}`);
  }
}
await pg.evaluate(() => { document.getElementById("quem-f").click(); document.getElementById("casa-1").click(); });

// os 306 pares, com o texto da comparação
let pares = 0;
for (const x of cidades) for (const y of cidades) if (x !== y) {
  await abre(`cidade/${x.id}/${y.id}`); pares++;
  const r = await pg.evaluate(() => [[...document.querySelectorAll(".ct-f b")].map((q) => q.innerText), document.getElementById("outra").dataset.id, document.documentElement.scrollWidth, document.querySelector(".ct-f").innerText]);
  const p = n0(espera(x, "f", 1).cada), q = n0(espera(y, "f", 1).cada);
  ok((r[0][0] === p && r[0][1] === q) || (/quase as mesmas/i.test(r[3]) && r[3].includes(p) && r[3].includes(q)), `par ${x.id}/${y.id}: ${r[3]}`);
  ok(r[1] === y.id && r[2] <= 390, `par ${x.id}/${y.id}: outra ${r[1]}, largura ${r[2]}`);
}

// sem prestação (E128), cada cidade contra as duas seguintes
await pg.evaluate(() => document.getElementById("casa-2").click());
for (const [i, x] of cidades.entries()) for (const y of [cidades[(i + 1) % 18], cidades[(i + 7) % 18]]) {
  await abre(`cidade/${x.id}/${y.id}`); pares++;
  const r = await pg.evaluate(() => [document.querySelector(".ct-f").innerText, document.documentElement.scrollWidth, location.hash, document.querySelector(".p-nota").innerText]), p = n0(espera(x, "f", 2).cada), q = n0(espera(y, "f", 2).cada);
  ok(r[0].includes(p) && r[0].includes(q) && r[1] <= 390 && /~semprestacao$/.test(r[2]) && /quitada, herdada ou ganha/.test(r[3]) && !/casa financiada/.test(r[0]), `par sem prestação ${x.id}/${y.id}: ${r.join(" | ")}`);
}
for (const [id, g] of [["BR-MEDALTA", "f"], ["BR-SP", "a"], ["BR-RICO", "f"], ["BR-POBRE", "f"], ["BR-RURAL", "a"], ["BR-MED", "f"]]) {
  await pg.evaluate((g) => document.getElementById("quem-" + g).click(), g); await abre("cidade/" + id);
  const l = POR[id], v = g === "a" ? l.sd : l.d, r = espera(l, g, 2), t = await pg.evaluate(() => [...document.querySelectorAll(".p-nota")].map((x) => x.innerText).join(" ")), sem = n0((r.custo - 1.05 * v.cond) / r.hora / r.quem);
  ok(v.cond ? t.includes(`sem condomínio, seriam ${sem} horas, e não ${n0(r.cada)}`) : /Entra só o IPTU/.test(t) && !/seriam/.test(t), `${id} ${g}: casa sem condomínio: ${t}`);
}
await pg.evaluate(() => document.getElementById("quem-f").click());
await abre("cidade/BR-MEDALTA"); await pg.click("#b-se"); ok(!(await pg.$("#m-ba")) && !(await pg.$("#m-ja")) && !!(await pg.$("#m-ca")), "sem prestação, obra e juro não deviam aparecer, e a creche sim"); await pg.click("#b-se");
for (const w of [360, 320]) { await pg.setViewportSize({ width: w, height: 800 }); ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `sem prestação: rolagem lateral em ${w}`); }
await pg.setViewportSize({ width: 390, height: 844 });
await pg.evaluate(() => document.getElementById("casa-1").click());

// a parte das casas em cada situação, embaixo da escolha, e a escola pública sem virar zero
for (const [i, x] of cidades.entries()) {
  const y = cidades[(i + 5) % 18]; await abre(`cidade/${x.id}/${y.id}`);
  const r = await pg.evaluate(() => [[...document.querySelectorAll(".pos")].map((p) => [...p.children].slice(1).map((c) => c.textContent)), [...document.querySelectorAll('.p[aria-label="Escola"] .p-h')].map((p) => p.lastChild.textContent), document.querySelector('.p[aria-label="Escola"] .p-nota').innerText, [...document.querySelectorAll(".pc,.pos-n")].every((s) => s.scrollWidth <= s.clientWidth + 1) && [...document.querySelectorAll(".pos-n b")].map((n) => n.textContent).join(), document.getElementById("casa-1").textContent]);
  [x, y].forEach((l, j) => { const p = l.posse, e = p.p === undefined ? [p.a, p.c, p.d].map((v) => n0(v) + "%") : [n0(p.a) + "%", n0(p.p) + "%, as duas juntas"]; ok(r[0][j].join() === e.join() && r[4].includes(n0(p.a) + "% das casas em " + l.nome), `${l.id}: parte das casas ${r[0][j]}`); ok(r[1][j] === hh(espera(l, "f", 1).horas.escola / 2) && r[1][j] !== "0 h", `${l.id}: escola ${r[1][j]}`); });
  ok(/sem mensalidade/.test(r[2]) && r[3] === [x, y].map((l) => l.nome).join(), `${x.id}: nota da escola, largura da escolha ou nome do lugar: ${r[3]}`);
}

// o tempo até o trabalho: fora da conta, com a jornada somada, "sem dado" onde falta, e a coluna da tabela
for (const l of cidades) {
  await pg.evaluate(() => { location.hash = "cidades"; }); await abre("cidade/" + l.id);
  const r = await pg.evaluate((id) => { const f = document.querySelector(".fora"); return [f.querySelector(".p-h").innerText, f.innerText, document.documentElement.scrollWidth, [...document.querySelector(`#corpo tr[data-l="${id}"]`).children].pop().textContent, document.querySelector(".l.on .l-h b").innerText]; }, l.id), h = l.cam === null ? null : l.cam * viagensMes(l.pais) / 60;
  ok(r[2] <= 390 && r[4] === n0(espera(l, "f", 1).cada) && (h === null ? r[0] === "sem dado" && r[3] === "sem dado" && /não achou esse dado/.test(r[1]) : r[0] === n0(h) + " h" && r[3] === n0(h) && r[1].includes(n0(l.cam) + " minutos") && r[1].includes(n0(Math.round(l.trab / 2) + Math.round(h)) + " horas")), `${l.id}: tempo até o trabalho ${r.join(" | ")}`);
}
for (const vezes of [1, 2]) { await pg.evaluate(() => document.querySelector('#tabela th[data-k="caminho"] button').click()); ok((await pg.evaluate(() => [...document.querySelectorAll("#corpo tr")].slice(-3).map((x) => x.lastElementChild.textContent))).every((x) => x === "sem dado"), "sem dado devia ficar no fim da coluna do caminho, ordem " + vezes); }
await pg.evaluate(() => document.querySelector('#tabela th[data-k="caminho"] button').click());

// o seletor: as parecidas dos outros dois países no topo, as 18 cidades uma vez cada, com o tamanho, e a troca com foco e endereço
const gente = (l) => l.pop < 1e6 ? n0(l.pop / 1e3) + " mil" : (l.pop / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + (l.pop < 2e6 ? " milhão" : " milhões");
for (const l of cidades) {
  await abre(`cidade/${l.id}/${cidades.find((x) => x !== l).id}`); await pg.click("#outra");
  const r = await pg.evaluate(() => { const x = document.getElementById("x-outra"); return { aberto: x.matches(":popover-open"), larg: x.scrollWidth <= x.clientWidth, topo: [...x.querySelectorAll(".ops.duas .op")].map((o) => o.dataset.com), todas: [...x.querySelectorAll(".op")].map((o) => [o.dataset.com, o.innerText, o.scrollWidth <= o.clientWidth]) }; });
  const par2 = cidades.filter((x) => x.tipo === l.tipo && x !== l).map((x) => x.id);
  ok(r.aberto && r.larg && r.topo.join() === par2.join(), `${l.id}: seletor ${JSON.stringify(r.topo)}`);
  ok(r.todas.length === 17 && new Set(r.todas.map((x) => x[0])).size === 17 && !r.todas.some((x) => x[0] === l.id) && r.todas.every(([id, t, cabe]) => cabe && t.includes(POR[id].nome) && t.includes(gente(POR[id]))), `${l.id}: opções do seletor`);
  await pg.click(`#x-outra [data-com="${par2[1]}"]`);
  ok(await pg.evaluate((id) => document.getElementById("outra").dataset.id === id && document.activeElement.id === "outra" && location.hash.includes("/" + id) && !document.getElementById("x-outra").matches(":popover-open"), par2[1]), `${l.id}: troca pelo seletor`);
  await pg.click(`#p-${par2[0]}`); ok(await pg.evaluate((id) => document.getElementById("outra").dataset.id === id && document.activeElement.id === "p-" + id && document.activeElement.getAttribute("aria-pressed") === "true", par2[0]), `${l.id}: troca pela sugestão`);
}

// no teclado, o Tab dá a volta dentro do seletor, e em telas estreitas ele não rola para o lado
await abre("cidade/BR-MEDALTA/US-NY"); await pg.click("#outra");
for (const tecla of ["Tab", "Shift+Tab"]) for (let i = 0; i < 24; i++) { await pg.keyboard.press(tecla); ok(await pg.evaluate(() => document.getElementById("x-outra").contains(document.activeElement)), `${tecla} ${i}: o foco saiu do seletor`); }
for (const w of [360, 320]) { await pg.setViewportSize({ width: w, height: 800 }); ok(await pg.evaluate(() => { const x = document.getElementById("x-outra"); return x.scrollWidth <= x.clientWidth && document.documentElement.scrollWidth <= innerWidth; }), `seletor: rolagem lateral em ${w}`); }
await pg.keyboard.press("Escape"); ok(await pg.evaluate(() => document.activeElement.id === "outra"), "fechar o seletor devia devolver o foco"); await pg.setViewportSize({ width: 390, height: 844 });

// as mudanças: cada uma só na cidade dela, e o foco fica onde a pessoa tocou
await abre("cidade/BR-MEDALTA/BR-SP"); await pg.click("#b-se");
const P = POR["BR-MEDALTA"], Q = POR["BR-SP"], par = () => pg.evaluate(() => [...document.querySelectorAll(".ct-f b")].map((q) => q.innerText)), toca = async (id) => { await pg.click("#" + id); ok(await pg.evaluate((id) => document.activeElement.id === id, id), "foco depois de " + id); };
await toca("m-ca"); { const v = await par(); ok(v[0] === n0(espera(P, "f", 1, { c: 1 }).cada) && v[1] === n0(espera(Q, "f", 1).cada), "creche em Palhoça: " + v); }
await toca("m-ob"); { const v = await par(); ok(v[0] === n0(espera(P, "f", 1, { c: 1 }).cada) && v[1] === n0(espera(Q, "f", 1, { o: 1 }).cada), "ônibus em São Paulo: " + v); }
ok(!(await pg.$("#m-ba")), "obra não devia aparecer na casa alugada"); await toca("casa-0"); ok(!!(await pg.$("#m-ba")), "obra devia aparecer na casa comprada");
await toca("m-ba"); await pg.selectOption("#m-ja", "2"); ok((await par())[0] === n0(espera(P, "f", 0, { c: 1, b: 1, j: 2 }).cada), "obra e juro chinês em Palhoça");
await pg.click("#tudo-b"); ok((await par())[1] === n0(espera(Q, "f", 0, { c: 1, o: 1, b: 1, j: 1 }).cada), "ligar tudo em São Paulo"); await pg.click("#nada-a"); ok((await par())[0] === n0(espera(P, "f", 0).cada), "voltar para hoje em Palhoça");

// quem mora só: sem caixa vazia onde nenhuma mudança vale
await abre("cidade/US-RURAL"); await pg.click("#quem-a"); ok(!(await pg.$("#b-se")), "Fountain, morando só, não tem mudança para ligar"); await pg.click("#quem-f");

// o voltar do navegador fecha a cidade em vez de sair, e o endereço guarda as escolhas
await pg.goto(U + "index.html"); await pg.reload(); await pg.click("#l-BR-MEDALTA"); await pg.click("#casa-0"); await pg.click("#b-par");
await pg.goBack(); await pg.waitForTimeout(80); ok(await pg.evaluate(() => !document.querySelector(".ct") && !!document.querySelector("#l-BR-MEDALTA[aria-expanded=true]")), "voltar devia tirar a comparação");
await pg.goBack(); await pg.waitForTimeout(80); ok(await pg.evaluate(() => /index\.html/.test(location.href) && !document.querySelector(".l-b[aria-expanded=true]")), "voltar devia fechar a cidade");
await abre("cidade/BR-MEDALTA~comprada~so"); await pg.click('.menu a[href="metodo.html"]'); await pg.goBack(); await pg.waitForTimeout(200);
ok(await pg.evaluate(() => /comprada/.test(document.getElementById("base").innerText) && /mora só/.test(document.getElementById("base").innerText) && !!document.querySelector("#l-BR-MEDALTA[aria-expanded=true]")), "voltar do método perdeu as escolhas");
await pg.click("#quem-f"); await pg.click("#casa-1"); await pg.click("[data-fecha]"); ok(await pg.evaluate(() => !document.querySelector(".l-b[aria-expanded=true]") && document.activeElement.id === "l-BR-MEDALTA"), "fechar a cidade");

// as janelas do "i", sem nada quebrado, em pares de países diferentes
let janelas = 0;
for (const h of ["cidade/BR-MEDALTA/CN-MEDALTA", "cidade/US-RURAL/CN-POBRE", "cidade/BR-POBRE"]) for (const m of [1, 0, 2]) {
  await abre(h); await pg.evaluate((m) => { document.getElementById("casa-" + m).click(); const q = document.getElementById("b-se"); if (q && q.getAttribute("aria-expanded") === "false") q.click(); }, m);
  for (const j of await pg.evaluate(() => [...document.querySelectorAll(".d:not([hidden]) .i")].map((i) => { i.click(); const x = document.getElementById("x-item"), r = [i.getAttribute("aria-label"), x.matches(":popover-open"), x.scrollWidth <= x.clientWidth, /undefined|NaN|null/.test(x.innerText)]; x.hidePopover(); return r; }))) { janelas++; ok(j[1] && j[2] && !j[3], h + " janela " + j.join(" ")); }
}

// o "i" da saúde diz o que cada país conta e quem fica de fora, e a faixa das seis cidades é a da conta (E149)
for (const g of ["f", "a"]) {
  await abre("cidade/BR-MEDALTA/US-MEDALTA"); await pg.evaluate((g) => document.getElementById("quem-" + g).click(), g);
  const t = await pg.evaluate(() => { const x = document.getElementById("x-item"); document.querySelector('.d:not([hidden]) .i[data-i="saude"]').click(); const s = x.innerText; x.hidePopover(); return s; });
  const faixa = (p) => { const h = cidades.filter((l) => l.pais === p).map((l) => { const r = espera(l, g, 1); return r.horas.saude / r.quem; }); return `de ${n0(Math.min(...h))} a ${n0(Math.max(...h))} horas`; };
  ok(/pelo SUS/.test(t) && /plano de saúde pelo emprego/.test(t) && /Fica de fora quem não tem plano/.test(t), `saúde ${g}: o que cada país conta: ${t}`);
  for (const p of ["BR", "CN", "US"]) ok(t.includes(faixa(p)), `saúde ${g}: falta "${faixa(p)}" de ${p}`);
  // o que a releitura independente pediu: a idade do gasto do Brasil, a ajuda para comprar plano, os valores publicados e o seguro das crianças na China
  ok(/30 a 39 anos/.test(t) && /com os salários do estudo/.test(t) && /ajuda do governo federal/.test(t) && (g === "f" ? /26\.993.*6\.850/ : /9\.325.*1\.440/).test(t), `saúde ${g}: ressalvas do Brasil e dos EUA: ${t}`);
  await abre("cidade/CN-MEDALTA/BR-MEDALTA"); await pg.evaluate((g) => document.getElementById("quem-" + g).click(), g);
  const c = await pg.evaluate(() => { const x = document.getElementById("x-item"); document.querySelector('.d:not([hidden]) .i[data-i="saude"]').click(); const s = x.innerText; x.hidePopover(); return s; });
  ok(/quem não tem emprego formal, que usa outro seguro público/.test(c) && /seguro das crianças/.test(c) === (g === "f"), `saúde ${g}: ressalvas da China: ${c}`);
}
await pg.evaluate(() => document.getElementById("quem-f").click());

// voltar não desfaz a escolha da casa, nos dois sentidos, e um endereço sem marca abre no aluguel
for (const [antes, depois] of [[2, 1], [1, 2], [0, 1]]) {
  await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html"); await pg.click("#l-BR-MEDALTA"); await pg.click("#casa-" + antes); await pg.click("#b-par"); await pg.click("#casa-" + depois); await pg.goBack(); await pg.waitForTimeout(80);
  ok(await pg.evaluate((m) => !document.querySelector(".ct") && document.getElementById("casa-" + m).getAttribute("aria-pressed") === "true", depois), `voltar desfez a escolha da casa (${antes} para ${depois})`);
}
await pg.click("#casa-2"); await pg.evaluate(async () => { location.hash = "cidade/BR-SP"; await new Promise((f) => setTimeout(f, 50)); }); ok(await pg.evaluate(() => document.getElementById("casa-1").getAttribute("aria-pressed") === "true"), "endereço sem marca devia abrir no aluguel");

// o endereço guarda "sem prestação", e a história, que só tem duas versões, abre no aluguel sem perder a escolha
await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html#cidade/BR-MEDALTA~semprestacao"); await pg.waitForTimeout(100);
ok(await pg.evaluate(() => /sem prestação/.test(document.getElementById("base").innerText) && document.getElementById("casa-2").getAttribute("aria-pressed") === "true"), "endereço sem prestação");
await abre("historia"); ok(await pg.evaluate(() => [...document.querySelectorAll(".hist .modo input:checked")].every((r) => r.value === "1") && document.querySelectorAll(".hist .modo input:checked").length > 0), "a história sem prestação devia abrir no aluguel"); ok(await pg.evaluate(() => !document.getElementById("h-nota").hidden), "a história devia dizer que só tem duas versões");
await pg.click(".volta"); await pg.waitForTimeout(100); ok(await pg.evaluate(() => /sem prestação/.test(document.getElementById("base").innerText)), "voltar da história perdeu a escolha sem prestação");

// tela larga: a lista ao lado da conta, na largura toda, sem rolagem lateral, do celular ao monitor grande
for (const [w, a] of [[320, 700], [768, 1000], [999, 900], [1000, 900], [1280, 800], [1366, 768], [1859, 980], [2560, 1300]]) {
  await pg.setViewportSize({ width: w, height: a });
  for (const h of ["cidades", "cidade/BR-MEDALTA", "cidade/BR-POBRE/CN-RURAL~semprestacao", "cidade/US-NY/CN-SH~so", "historia"]) {
    await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html#" + h); await pg.waitForTimeout(60);
    const r = await pg.evaluate(() => { const c = (q) => { const e = document.querySelector(q); return e && e.offsetParent ? e.getBoundingClientRect() : null; }, d = c("#palco .d:not([hidden])"), l = c("#lista"), larg = (q) => [...document.querySelectorAll(q)].filter((e) => e.offsetParent && e.scrollWidth > e.clientWidth + 1).length; return { doc: document.documentElement.scrollWidth, aoLado: !!(d && l && d.left >= l.right - 1), d: d && [d.left, d.right], l: l && [l.left, l.right], n: document.querySelectorAll("#palco .d:not([hidden])").length, corta: larg(".p,.pc,.seg,.ct,.se,.duas>div,.carta,.lin,.passo"), se: !!document.querySelector(".se"), linhas: document.querySelectorAll("#lista .l").length }; });
    ok(r.doc <= w, `${w} ${h}: rolagem lateral, ${r.doc}`); ok(r.corta === 0, `${w} ${h}: ${r.corta} blocos cortados`);
    if (h.startsWith("cidade/")) { ok(r.n === 1 && r.linhas === 18 && r.aoLado === (w >= 1000), `${w} ${h}: conta ${r.aoLado ? "ao lado" : "dentro"} da lista`); ok(r.se === (w >= 1000), `${w} ${h}: mudanças ${r.se ? "abertas" : "fechadas"}`); if (w >= 1000) ok(r.d[1] - r.l[0] > 0.9 * Math.min(w, 2560) - 20, `${w} ${h}: usa ${Math.round(r.d[1] - r.l[0])} px`); }
  }
}
await pg.setViewportSize({ width: 1366, height: 768 }); await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html"); await pg.waitForTimeout(60);
await pg.click("#l-BR-MEDALTA"); ok(await pg.evaluate(() => { const p = document.getElementById("painel").getBoundingClientRect(); return p.top >= -1 && p.top < innerHeight * 0.6 && document.activeElement.id === "l-BR-MEDALTA"; }), "larga: a conta devia abrir à vista, com o foco na cidade");
await pg.click("#casa-2"); ok(await pg.evaluate(() => document.activeElement.id === "casa-2" && /sem prestação/.test(document.getElementById("base").innerText)), "larga: a escolha da casa devia valer na conta ao lado");
await pg.click("#m-ca"); ok(await pg.evaluate(() => document.getElementById("m-ca").getAttribute("aria-checked") === "true"), "larga: a creche pública não ligou");
await pg.click("#b-par"); ok(await pg.evaluate(() => !!document.querySelector("#painel .ct")), "larga: comparar"); await pg.click("#l-US-RURAL"); ok(await pg.evaluate(() => /Fountain/.test(document.querySelector(".pn-t").innerText) && !document.querySelector("#painel .ct")), "larga: trocar de cidade pela lista");
await pg.setViewportSize({ width: 390, height: 844 }); await pg.waitForTimeout(80); ok(await pg.evaluate(() => document.getElementById("painel").hidden && !!document.querySelector("#lista .d:not([hidden]) .ps")), "ao estreitar a tela, a conta devia voltar para dentro da lista");
await pg.click("[data-fecha]"); await pg.evaluate(() => document.getElementById("quem-f").click());

// a janela da hora diz qual é o salário
for (const [id, re] of [["BR-RURAL", new RegExp(`salário do meio.*metade paga mais.*R\\$ ${n0(POR["BR-RURAL"].sal.mes).replace(".", "\\.")} por mês.*salário-família e o abono do PIS`, "s")], ["BR-SP", /salário do meio.*o 13º e o terço de férias, e tirando/s], ["US-MEDALTA", /salário do meio.*condado/s], ["CN-MED", /É a média, não o salário do meio/s]]) { await abre("cidade/" + id); await pg.click('.d:not([hidden]) [data-i="salario"]'); const t = await pg.evaluate(() => { const x = document.getElementById("x-item"), t = x.innerText; x.hidePopover(); return t; }); ok(re.test(t) && !/undefined|NaN/.test(t), `${id}: qual é o salário: ${t.slice(0, 400)}`); }

// a história: começa no aluguel, e a casa troca nos dois sentidos; títulos, ids e endereço
await pg.goto(U + "metodo.html"); await pg.goto(U + "index.html#historia"); await pg.waitForTimeout(200);
const h = await pg.evaluate(() => { const v = () => [...document.querySelectorAll(".hist .modo input:checked")].map((r) => r.value).join(""), antes = v(); document.querySelectorAll(".hist .modo input[value='0']")[0].click(); let r = 0, n = 0; for (const i of document.querySelectorAll(".hist .i")) { if (!i.offsetParent) continue; n++; i.click(); const x = document.getElementById(i.getAttribute("popovertarget")); if (!x.matches(":popover-open") || x.scrollWidth > x.clientWidth) r++; x.hidePopover(); } return { antes, depois: v(), r, n, h1: document.querySelectorAll(".hist h1").length, larg: document.documentElement.scrollWidth, ids: document.querySelectorAll("[id]").length === new Set([...document.querySelectorAll("[id]")].map((x) => x.id)).size }; });
ok(/^1+$/.test(h.antes) && /^0+$/.test(h.depois) && h.r === 0 && h.h1 === 0 && h.larg <= 390 && h.ids, "história: " + JSON.stringify(h));
await pg.click(".volta"); await pg.waitForTimeout(100); ok(await pg.evaluate(() => !document.getElementById("v-horas").hidden && document.getElementById("base").innerText.includes("comprada")), "a casa escolhida na história não chegou à lista");
await abre("cidade/BR-SP/BR-SP"); ok(await pg.evaluate(() => !document.querySelector(".ct") && !!document.querySelector("#l-BR-SP[aria-expanded=true]")), "cidade repetida no endereço");
await abre("cidade/XX"); ok((await lista()).length === 18, "cidade que não existe no endereço");
for (const f of ["metodo.html", "questionario.html"]) { await pg.goto(U + f); ok((await pg.evaluate(() => document.querySelectorAll(".menu a").length)) === 3, "menu em " + f); await pg.click('.menu a[href="index.html"]'); await pg.waitForTimeout(100); ok((await lista()).length === 18, "do menu de " + f + " para as horas"); }
await b.close();
if (ruins.length) { console.error(ruins.slice(0, 20).join("\n")); process.exit(1); }
console.log(`TELA OK (6 modos em 18 cidades, ${pares} pares, ${janelas} janelas nas cidades, ${h.n} na história)`);
