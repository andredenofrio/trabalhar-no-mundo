// A história das alavancas em desenhos (tarefa 1.5.6, E120), com os mesmos números de contas.mjs. É a aba "Alavancas" da
// página das cidades (E126): src/cidades/pagina.mjs junta estas peças com a tabela e a comparação.
import fs from "node:fs";
import path from "node:path";
import { readObjects } from "../dlh/csv.mjs";
import { gerarExplicacoes } from "./explica.mjs";
import { calcular, PARAMS, foraDoAbono } from "./contas.mjs";

const n = (x, casas = 0) => Number(x).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const milhares = (x) => `R$ ${n(Math.round(x / 1000))} mil`;
const LUGARES = [["BR-MEDALTA", "Palhoça"], ["BR-SP", "São Paulo"], ["BR-RICO", "Belo Horizonte"], ["BR-MED", "Capivari"], ["BR-POBRE", "Itacoatiara"], ["BR-RURAL", "Bom Jardim"]];
// Onde o índice de aluguéis ou os anúncios de venda não cobrem a cidade, o estudo usa o preço de uma cidade maior (data/observacoes.csv, coluna limites; docs/cesta.md, E71).
const ALUGUEL_DE = { "BR-MED": "Campinas", "BR-POBRE": "Manaus", "BR-RURAL": "Recife" };
const COMPRA_DE = { "BR-POBRE": "Manaus", "BR-RURAL": "Jaboatão dos Guararapes" };
const ICONE = {
  creche: '<path d="M4 9h13a7 7 0 0 1-7 7H8a4 4 0 0 1-4-4z"/><path d="M17 9V7a3 3 0 0 1 3-3"/><path d="M10 9V3a6 6 0 0 0-6 6"/><circle cx="7.5" cy="19.5" r="1.7"/><circle cx="14.5" cy="19.5" r="1.7"/>',
  onibus: '<rect x="4" y="4" width="16" height="13" rx="2"/><path d="M4 11h16M9 4v7M15 4v7"/><circle cx="8" cy="19" r="1.7"/><circle cx="16" cy="19" r="1.7"/>',
  casa: '<path d="M3 11 12 4l9 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-6h4v6"/>',
  juro: '<circle cx="8" cy="8" r="2.6"/><circle cx="16" cy="16" r="2.6"/><path d="M18 6 6 18"/>',
  hoje: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
};
const icone = (k) => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${ICONE[k]}</svg>`;

// `fecha`: o salário da carteira a partir do qual a conta de Palhoça fecha, comprando e alugando (src/cidades/salario.mjs, E144).
export function pecasDaHistoria(root, fecha) {
  const { lugares: L, jurosHoje, entradaPct, areaM2 } = calcular(root);
  const css = fs.readFileSync(path.join(root, "src/alavancas/historia.css"), "utf8").replace(/\r\n/g, "\n");
  const fontes = new Map(readObjects(fs.readFileSync(path.join(root, "src/alavancas/fontes.csv"), "utf8")).map((f) => [f.fonte_id, f]));
  const F = (id, t) => { const f = fontes.get(id); if (!f) throw new Error(`fonte sem linha: ${id}`); return `<a href="${esc(f.link)}">${t}</a>`; };
  const P = L["BR-MEDALTA"], pt = P.partes, trab = P.trabalhadas, juro = `${n(PARAMS.jurosFaixa3, 1)}%`;
  const c = (k) => P.combos[k]; // chave: creche pública, ônibus de graça, casa pelo custo da obra, juro (0 hoje, 1 Faixa 3, 2 fundo chinês)
  // Travas: a história depende destes resultados; se a conta mudar, o gerador para.
  const trava = (ok, frase) => { if (!ok) throw new Error(`história: "${frase}" não vale mais; reler`); };
  trava(Math.abs(c("0000").h - P.comCreche.horas) < 0.01 && Math.abs(c("1111").h - P.pacoteCusto.horas) < 0.01, "passos iguais aos da página de texto");
  trava(c("1111").p > 100 && c("1111").p < 105, "fica perto de fechar");
  trava(P.aumento.comCreche > 50 && P.aumento.comCreche < 55 && P.aumento.pacoteCusto < 5, "teria de subir pouco mais da metade; bastaria pouco");
  trava(2 * fecha.aluguel / P.rendaBruta > 1.85 && 2 * fecha.aluguel / P.rendaBruta < 2, "na carteira, quase o dobro para quem aluga");
  trava(L["BR-SP"].parteObra < P.parteObra && L["BR-RICO"].parteObra < P.parteObra, "em São Paulo e em Belo Horizonte, a obra é ainda menor");

  // Os "i" de cada número (E124): a explicação sai das linhas da cesta.
  const { botao, janelas, ids } = gerarExplicacoes(root, { P, L, areaM2, entradaPct, jurosHoje, fecha, fontes });

  // Os gráficos que mudam se a casa é comprada ou alugada saem nas duas versões, com um botão para trocar (E125). Quem
  // troca é o CSS; sem suporte a `:has` e na impressão, as duas aparecem, uma embaixo da outra.
  const duas = (id, grafico, compra, aluga) => `<div class="duas">
<fieldset class="modo" aria-label="A casa é alugada ou financiada, no gráfico ${grafico}"><legend>A casa é</legend><label><input type="radio" name="modo-${id}" value="1" autocomplete="off" checked><span>alugada</span></label><label><input type="radio" name="modo-${id}" value="0" autocomplete="off"><span>financiada</span></label></fieldset>
<div class="v1"><p class="vt">Com a casa alugada</p>
${aluga}
</div>
<div class="v0"><p class="vt">Com a casa financiada</p>
${compra}
</div>
</div>`;
  const A = P.aluguel, minA = Math.min(...LUGARES.map(([id]) => L[id].aluguel["11"].p)), maxA = Math.max(...LUGARES.map(([id]) => L[id].aluguel["11"].p));
  trava(LUGARES.every(([id]) => L[id].aluguel["00"].h > L[id].comCreche.horas), "alugar custa mais horas que comprar nos seis lugares");
  const EMPRESTA = "O aluguel de Capivari vem de Campinas, o de Itacoatiara, de Manaus, e o de Bom Jardim, do Recife: nessas três cidades, o aluguel de verdade deve ser mais baixo.";
  trava(LUGARES.filter(([id]) => ALUGUEL_DE[id]).map(([, nome]) => nome).join() === "Capivari,Itacoatiara,Bom Jardim" && Object.values(ALUGUEL_DE).join() === "Campinas,Manaus,Recife", "de onde vem o aluguel das três cidades");
  trava(minA > 100, "em nenhum dos seis lugares o básico cabe na renda de quem aluga");
  const AB = foraDoAbono(P);

  // 1. Para onde vão as horas. Alugando, a casa fica cinza: nenhuma das mudanças da página mexe no aluguel.
  const gruposDe = (x, casa) => [["A casa", x.moradia, casa === "casa" ? 1 : 0, casa], ["Roupa e coisas da casa", x.outros, 0, "outros"], ["Lazer", x.lazer, 0, "lazer"], ["Comida", x.comida, 0, "comida"], ["Creche", x.creche, 1, "creche"],
    ["Luz, água, gás e internet", x.energia + x.agua + x.comunicacao, 0, "contas"], ["Reserva para imprevistos", x.reserva, 0, "reserva"], ["Ônibus", x.transporte, 1, "onibus"], ["Saúde", x.saude, 0, "saude"], ["Escola", x.educacao, 0, "escola"]]
    .sort((a, b) => b[1] - a[1]);
  const grupos = gruposDe(pt, "casa"), gruposA = gruposDe(P.partesAluguel, "aluguel"), maiorGrupo = Math.max(grupos[0][1], gruposA[0][1]);
  const barrasDe = (gs) => gs.map(([nome, h, muda, id]) => `<div class="lin${muda ? " muda" : ""}"><span class="nm">${nome}${botao(id)}</span><span class="trilho"><i style="width:${(h / maiorGrupo * 100).toFixed(1)}%"></i></span><span class="vl">${n(h)} h</span></div>`).join("\n");
  const legMexer = '<div class="leg"><span><i class="a"></i>vamos mexer</span><span><i></i>fica como está</span></div>';

  // 2. Um passo de cada vez, na mesma escala.
  // A mesma escala em todos os passos, da maior conta de Palhoça, comprando ou alugando.
  const maxH = Math.ceil(Math.max(P.comCreche.horas, P.aluguel["00"].h) / 20) * 20;
  const pos = (h) => (h / maxH * 100).toFixed(2);
  const passos = [
    ["0000", "hoje", "Hoje", `Os dois trabalham ${n(trab)} horas por mês. O básico, com creche paga e a casa comprada com financiamento, custa ${n(c("0000").h)}. O salário acaba antes do mês.`],
    ["1000", "creche", "A creche vira pública", `Creche é direito. Em 2022, num caso que saiu de Santa Catarina, o ${F("br-stf-tema548", "STF decidiu")} que cada família pode exigir a vaga.`],
    ["1100", "onibus", "O ônibus fica de graça", `${F("br-usp-tarifa-zero-2026", "249 cidades")} do Brasil já fizeram isso, para quase 10 milhões de pessoas.`],
    ["1110", "casa", "A casa sai pelo custo da obra", "Só o material e a mão de obra, sem o preço do terreno, do lucro e do resto. Hoje ninguém vende casa a esse preço: a conta mostra o tamanho do que está em disputa."],
    ["1111", "juro", `O juro da casa cai de ${n(jurosHoje)}% para ${juro}`, `Os ${n(jurosHoje)}% são o teto do financiamento comum. Os ${juro} são o juro que a Faixa 3 do Minha Casa, Minha Vida ${F("br-mte-fgts-2026-12", "passou a ter em dezembro de 2026")}. Com a casa no preço de hoje, este passo tiraria ${n(P.juros.menos)} horas.`],
  ];
  const semCasa = LUGARES.filter(([id]) => L[id].custo.menos <= Math.max(L[id].creche.menos, L[id].onibus.menos, L[id].juros.menos)).map(([, nome]) => nome);
  trava(semCasa.join() === "Capivari", "a maior alavanca em cinco dos seis lugares; em Capivari, a creche");
  const soServico = 100 * (c("0000").h / c("1100").h - 1);
  const cabem = LUGARES.filter(([id]) => L[id].cabeNoPrograma).map(([, nome]) => nome);
  trava(cabem.join() === "Capivari", "só em Capivari a casa e a renda cabem no programa");
  const passosA = [["00", "hoje", "Hoje", `Os dois trabalham ${n(trab)} horas por mês. O básico, com creche paga e a casa alugada, custa ${n(A["00"].h)}. Falta mais do que para quem compra.`], ["10", ...passos[1].slice(1)], ["11", ...passos[2].slice(1)]];
  const passosDe = (lista, val, total) => lista.map(([k, ic, tit, txt], i) => {
    const h = val(k).h, antes = i ? val(lista[i - 1][0]).h : h, falta = Math.round(h) - Math.round(trab);
    return `<li class="passo">
<div class="cab">${icone(ic)}<div><div class="ti"><h3>${tit}</h3>${botao({ hoje: total, creche: "a-creche", onibus: "a-onibus", casa: "a-obra", juro: "a-juro" }[ic])}</div><p>${txt}</p></div></div>
<div class="barra" role="img" aria-label="${esc(tit)}: o básico custa ${n(h)} horas por mês; o casal trabalha ${n(trab)}.">${i ? `<span class="saiu" style="left:${pos(h)}%;width:${pos(antes - h)}%"></span>` : ""}<span class="cheio" style="width:${pos(h)}%"${i ? ` data-de="${pos(antes)}"` : ""}></span><span class="ref" style="left:${pos(trab)}%"></span></div>
<div class="num"><b>${n(h)} horas</b>${i ? `<span class="menos">menos ${n(Math.round(antes) - Math.round(h))} horas</span>` : ""}<span class="falta">${falta > 0 ? `faltam ${n(falta)}` : `sobram ${n(-falta)}`}</span></div>
</li>`;
  }).join("\n");

  // 4. Quanto do preço da casa é obra, em 100 quadradinhos.
  const obra = Math.round(P.parteObra);
  const quadros = Array.from({ length: 100 }, (_, i) => `<i${i < obra ? ' class="ob"' : ""}></i>`).join("");

  // 7. Os seis lugares: parte da renda que o básico come hoje e com as mudanças.
  const MAXP = Math.ceil(Math.max(...LUGARES.flatMap(([id]) => [L[id].comCreche.pct, L[id].aluguel["00"].p])) / 20) * 20 + 10, pp = (p) => (p / MAXP * 100).toFixed(2);
  const seisDe = (hoje, depois) => LUGARES.map(([id, nome]) => {
    const a = hoje(L[id]), b = depois(L[id]);
    // Pontos perto um do outro: o segundo número vai para baixo da linha, para os dois não se cobrirem.
    return `<div class="lin2${pp(a) - pp(b) < 20 ? " perto" : ""}"><span class="nm">${nome}</span><span class="reta" role="img" aria-label="${nome}: de ${n(a)}% para ${n(b)}% da renda"><span class="r100" style="left:${pp(100)}%"></span><span class="seg" style="left:${pp(b)}%;width:${(pp(a) - pp(b)).toFixed(2)}%"></span><span class="pt" style="left:${pp(a)}%"><em>${n(a)}%</em></span><span class="pt b" style="left:${pp(b)}%"><em>${n(b)}%</em></span></span></div>`;
  }).join("\n");
  const cartaSeis = (linhas) => `<div class="carta"><div class="leg topo"><span><i></i>hoje, com creche paga</span><span><i class="a"></i>com as mudanças</span><span><i class="l"></i>100% da renda</span></div>
${linhas}
<div class="lin2 eixo" aria-hidden="true"><span class="nm"></span><span class="reta">${[0, 50, 100, 150, 200, 250].filter((x) => x <= MAXP).map((x) => `<em style="left:${pp(x)}%">${x}%</em>`).join("")}</span></div>
</div>`;

  // 6. Quanto o que cai na mão teria de subir, na mesma escala nas duas versões.
  const sobe = { c0: P.aumento.comCreche, c1: P.aumento.pacoteCusto, a0: A["00"].p - 100, a1: A["11"].p - 100 }, maxSobe = Math.max(...Object.values(sobe));
  const cartaSal = (a, b, depois) => `<div class="carta sal" data-anima><div><div class="q"><span>Só com salário</span><b>+${n(a)}%</b></div><div class="t"><i style="width:${(a / maxSobe * 100).toFixed(1)}%"></i></div></div><div><div class="q"><span>${depois}</span><b>+${n(b, b < 1 ? 1 : 0)}%</b></div><div class="t"><i class="a" style="width:${(b / maxSobe * 100).toFixed(1)}%"></i></div></div></div>`;

  const semana = [["Antes, pela lei", "1 dia de descanso, até 44 horas", 6], ["Desde 16/12/2026", "2 dias de descanso, até 42 horas", 5], ["A partir de 16/12/2027", "2 dias de descanso, até 40 horas", 5]]
    .map(([q, h, d]) => `<div class="sem"><span><b>${q}</b><small>${h}</small></span><span class="d" role="img" aria-label="${q}: até ${d} dias de trabalho; ${h}">${["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((x, i) => `<i${i < d ? "" : ' class="f"'}>${x}</i>`).join("")}</span></div>`).join("\n");
  const tab = (cap, cab, linhas) => `<table><caption>${cap}</caption><thead><tr>${cab.map((x) => `<th scope="col">${x}</th>`).join("")}</tr></thead><tbody>${linhas.map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  const tabelas = tab("Para onde vão as horas em Palhoça, por mês", ["Parte", "Compra", "Aluguel"], [...grupos.map(([g, h]) => [g, n(h), n(gruposA.find((x) => x[0] === g)[1])]), ["Total", n(P.comCreche.horas), n(A["00"].h)]])
    + tab("Palhoça, um passo de cada vez, comprando a casa", ["Passo", "Horas por mês", "Parte da renda"], passos.map(([k, , t]) => [t, n(c(k).h), `${n(c(k).p)}%`]))
    + tab("Palhoça, um passo de cada vez, alugando", ["Passo", "Horas por mês", "Parte da renda"], passosA.map(([k, , t]) => [t, n(A[k].h), `${n(A[k].p)}%`]))
    + tab("Horas por mês comprando ou alugando, com creche paga", ["Lugar", "Compra", "Aluguel"], LUGARES.map(([id, nome]) => [nome, n(L[id].comCreche.horas), n(L[id].aluguel["00"].h)]))
    + `<p class="nota">Os dois têm condomínio e IPTU. Em Capivari, Itacoatiara e Bom Jardim entra só o IPTU, porque lá quase não há apartamento; o aluguel, porém, é de apartamentos de cidades maiores, e o condomínio deles fica fora. Preços de outra cidade, que devem ser mais caros: ${LUGARES.filter(([id]) => ALUGUEL_DE[id]).map(([id, nome]) => `${nome}, aluguel de ${ALUGUEL_DE[id]}${COMPRA_DE[id] ? ` e compra de ${COMPRA_DE[id]}` : ""}`).join("; ")}.</p>`
    + tab("Parte da renda que o básico come, comprando a casa", ["Lugar", "Hoje, com creche paga", "Com as mudanças"], LUGARES.map(([id, nome]) => [nome, `${n(L[id].comCreche.pct)}%`, `${n(L[id].pacoteCusto.pct)}%`]))
    + tab("Parte da renda que o básico come, alugando", ["Lugar", "Hoje, com creche paga", "Com creche pública e ônibus de graça"], LUGARES.map(([id, nome]) => [nome, `${n(L[id].aluguel["00"].p)}%`, `${n(L[id].aluguel["11"].p)}%`]));

  const corpo = `<div class="wrap">
<p class="eyebrow">ESTUDO TRABALHAR NO MUNDO · UMA LEITURA PARA ABRIR A CONVERSA</p>
<h1>O que precisaria acontecer para o Brasil ficar bem na foto?</h1>
<p class="lead">Imagine um casal em Palhoça com dois filhos, um de 2 anos e um de 8. Os dois têm carteira assinada e ganham o salário do meio da cidade: metade ganha mais que eles, metade ganha menos. O básico é o que a família precisa para viver com dignidade: casa, comida, saúde, escola, creche, ônibus, contas, roupa e lazer. Nesta história, as horas são a soma dos dois.</p>
<div class="dois"><div><span>Os dois trabalham${botao("trabalho")}</span><b>${n(trab)} horas</b><small>por mês, somadas; ${n(trab / 2)} de cada um</small></div><div><span>O básico custa${botao("total-aluguel")}</span><b>${n(A["00"].h)} horas</b><small class="falta-h">faltam ${n(Math.round(A["00"].h) - Math.round(trab))} horas</small><small>${n(A["00"].h / 2)} de cada um, em casa alugada; comprando, ${n(P.comCreche.horas)} dos dois</small></div></div>
<div class="leitura abono"><b>Esta conta inclui o abono do PIS</b>É um salário mínimo por ano, R$ ${n(AB.valor)}, para cada adulto. Recebe o valor cheio quem ganhou em média até R$ ${n(AB.limite)} por mês em 2025, trabalhou os 12 meses e tem 5 anos de cadastro no PIS. O salário do meio de Palhoça, R$ ${n(AB.ganha)}, fica pouco abaixo desse limite. Para o casal que não recebe o abono, o básico custa <b class="nl">${n(A["00"].h * AB.fator)} horas</b>, e não ${n(A["00"].h)}.</div>
</div>
<div class="wrap">

<section aria-labelledby="c1"><p class="cap">1. A conta de hoje</p><h2 id="c1">Para onde vão as horas do básico</h2>
<p>Cada barra é o tempo de trabalho que o casal teria de vender para pagar aquela parte da vida. Toque no <b>i</b> para ver de onde vem cada número. Em azul, as partes em que vamos mexer.</p>
${duas("c1", "das horas de cada parte", `<p class="tot">Ao todo, <b>${n(P.comCreche.horas)} horas</b> por mês</p>
<div class="carta" data-anima>
${barrasDe(grupos)}
${legMexer}</div>
<p class="nota">A casa é a prestação do financiamento, com condomínio e IPTU, já sem a parte que o FGTS paga.</p>`, `<p class="tot">Ao todo, <b>${n(A["00"].h)} horas</b> por mês</p>
<div class="carta" data-anima>
${barrasDe(gruposA)}
${legMexer}</div>
<p class="nota">A casa é o aluguel, com condomínio e IPTU. Ela fica em cinza porque nenhuma das mudanças desta página mexe direto no aluguel.</p>`)}
<p class="nota">Coisas da casa são móveis, eletrodomésticos, panelas, celular, higiene e limpeza. A reserva é de 5% sobre tudo: quando uma conta some, a reserva dela some junto. Por isso a creche, de ${n(pt.creche)} horas, alivia ${n(P.creche.menos)} quando vira pública. Os números estão arredondados: uma subtração pode dar 1 hora de diferença.</p>
</section>

<section aria-labelledby="c2"><p class="cap">2. Uma mudança de cada vez</p><h2 id="c2">E se a gente fosse mudando?</h2>
<p>A linha tracejada marca as ${n(trab)} horas que o casal trabalha. Quando a barra azul chega nela, o salário paga o básico. Acompanhe a barra encolher.</p>
<div class="leg"><span><i class="a"></i>horas que o básico custa</span><span><i class="c"></i>horas que saíram agora</span><span><i class="l"></i>${n(trab)} horas trabalhadas</span></div>
${duas("c2", "das mudanças", `<ol class="passos">
${passosDe(passos, c, "total")}
</ol>
<div class="leitura"><b>Leitura</b>Sem nenhum aumento de salário, o básico sai de ${n(c("0000").p)}% para ${n(c("1111").p, 1)}% da renda, e a conta fica perto de fechar. Isso vale para quem recebe o abono do PIS: sem ele, com as mesmas mudanças, o básico ainda come ${n(c("1111").p * AB.fator)}% da renda. Creche pública, ônibus de graça e juro menor já existem em algum canto do Brasil; falta chegar a todo mundo. A casa pelo custo da obra ainda não existe: essa é para conquistar.</div>`, `<p>Em Palhoça, o básico de quem aluga custa ${n(P.aluguel["00"].h)} horas, contra ${n(c("0000").h)} de quem compra. O aluguel, pelos anúncios da cidade, é de R$ ${n(P.aluguelMes)} por mês para ${n(areaM2)} m², em dinheiro de 2025, e condomínio e IPTU somam mais R$ ${n(P.encargosMes)}. Pela ${F("br-planalto-lei8245", "Lei do Inquilinato")}, o condomínio do mês é de quem aluga; o IPTU é do dono, mas o contrato ${F("br-quintoandar-iptu-2026", "costuma passar para quem aluga")}.</p>
<ol class="passos">
${passosDe(passosA, (k) => A[k], "total-aluguel")}
</ol>
<p class="nota">O custo da obra e o juro não mexem direto no aluguel, por isso são só duas mudanças.</p>
<p>Mesmo com creche pública e ônibus de graça, o básico ainda come ${n(P.aluguel["11"].p)}% da renda de quem aluga em Palhoça. Nos seis lugares, vai de ${n(Math.min(...LUGARES.map(([id]) => L[id].aluguel["11"].p)))}% a ${n(Math.max(...LUGARES.map(([id]) => L[id].aluguel["11"].p)))}%. ${EMPRESTA}</p>
<div class="leitura"><b>Leitura</b>Para quem aluga, falta outra alavanca, como moradia pública com aluguel barato. O estudo ainda não mede essa.</div>`)}
<p>Comprar parece mais leve do que é. As ${n(c("0000").h)} horas usam a prestação média do financiamento, descontada a inflação: a primeira é de R$ ${n(P.prestacao1.hoje)}, e a entrada, de ${milhares(P.entrada.hoje)}, fica fora. Nesta conta, o FGTS paga R$ ${n(P.fgtsMes)} por mês da prestação, ${n(P.fgtsHoras)} horas, e nada do aluguel.</p>
</section>

<section aria-labelledby="c3"><p class="cap">3. Agora é com você</p><h2 id="c3">Compare com outra cidade</h2>
<p>Escolha duas das 18 cidades do estudo, no Brasil, na China e nos Estados Unidos, ligue as mudanças em cada uma e veja onde está a diferença.</p>
<p><a class="cta" href="#cidade/BR-MEDALTA/CN-MEDALTA">Comparar Palhoça e Lishui, na China</a> <a class="cta" href="#cidade/BR-MEDALTA/BR-MED">Comparar Palhoça e Capivari</a></p>
</section>

<section aria-labelledby="c4"><p class="cap">4. Para quem compra, a alavanca mais forte em cinco dos seis lugares</p><div class="ti"><h2 id="c4">Quanto do preço da casa é casa?</h2>${botao("a-obra")}</div>
<p>Se o preço do apartamento em Palhoça fosse 100 quadradinhos, só ${obra} pagariam o ${F("br-ibge-sinapi-2296", "material e a mão de obra")}. Os outros ${100 - obra} pagam terreno, projeto, impostos, juro da construtora, corretagem e lucro. O estudo não separa quanto é cada um.</p>
<div class="carta"><div class="quadros" role="img" aria-label="${obra} de 100 quadradinhos são material e mão de obra">${quadros}</div><div class="leg"><span><i class="a"></i>material e mão de obra: ${milhares(P.obra)}</span><span><i></i>todo o resto: R$ ${n(Math.round(P.casa / 1000) - Math.round(P.obra / 1000))} mil</span></div></div>
<p>Em São Paulo e em Belo Horizonte, a parte da obra é ainda menor: ${n(L["BR-SP"].parteObra)} e ${n(L["BR-RICO"].parteObra)} quadradinhos. A exceção é Capivari, onde a casa já é mais barata: lá, quem mais alivia é a creche.</p>
<div class="leitura"><b>Leitura</b>Uma parte desse resto é renda da terra: dinheiro que se recebe por ser dono do terreno, não por trabalhar. Quem decide o que se constrói em cada bairro é a prefeitura e a Câmara, e é ali que essa disputa começa.</div>
</section>

<section aria-labelledby="c5"><p class="cap">5. Uma vitória de 2026</p><h2 id="c5">O tempo que a luta está devolvendo</h2>
<p>Em outubro de 2026, a ${F("br-planalto-ec141", "Emenda Constitucional 141")} baixou a jornada de ${PARAMS.jornadaDe} para ${PARAMS.jornadaPara} horas por semana, com dois dias de descanso e sem cortar salário.</p>
<div class="carta"><div class="semana">
${semana}
</div><div class="leg"><span><i class="a"></i>trabalho</span><span><i class="v"></i>descanso</span></div></div>
<p class="nota">Os dias são um exemplo: a folga pode cair em outros. Terceirizado de contrato público pode esperar até um ano.</p>
<p>Quando chegar a 40 horas, em dezembro de 2027, o casal pode ganhar de volta até <b>${n(P.jornada.livresCasal)} horas por mês</b>, se o tempo de trabalho cair na mesma proporção. O salário no fim do mês é o mesmo.</p>
<div class="leitura"><b>Leitura</b>A jornada menor devolve tempo de vida, mas não paga a conta. As duas lutas andam juntas: tempo livre e salário que sustente.</div>
</section>

<section aria-labelledby="c6"><p class="cap">6. E o salário?</p><div class="ti"><h2 id="c6">Quanto o que cai na mão teria de subir</h2>${botao("salario")}</div>
${duas("c6", "do aumento de salário", `<p>Só com salário, sem mais nada mudar, o que cai na mão da família de Palhoça teria de subir pouco mais da metade. Na carteira, é passar de R$ ${n(P.rendaBruta / 2)} para R$ ${n(fecha.compra)} cada um. Com as mudanças, bastaria pouco.</p>
${cartaSal(sobe.c0, sobe.c1, "Depois da creche, do ônibus e da casa")}
<div class="leitura"><b>Leitura</b>Creche e ônibus são salário que não passa pelo bolso: para essa família, valem o mesmo que um aumento de ${n(soServico)}% no que cai na mão. Com a casa mais barata, ${n(P.equivaleAumento)}%.</div>`, `<p>Só com salário, o que cai na mão da família que aluga teria de subir mais do que o de quem compra. Na carteira, é passar de R$ ${n(P.rendaBruta / 2)} para R$ ${n(fecha.aluguel)} cada um, quase o dobro. E a creche pública e o ônibus de graça, sozinhos, não fecham a conta.</p>
${cartaSal(sobe.a0, sobe.a1, "Depois da creche e do ônibus")}
<div class="leitura"><b>Leitura</b>Creche e ônibus são salário que não passa pelo bolso: para quem aluga, valem o mesmo que um aumento de ${n(100 * (A["00"].h / A["11"].h - 1))}% no que cai na mão.</div>`)}
<p>O salário também se disputa: o DIEESE calculou o mínimo necessário de dezembro de 2025 em ${F("br-dieese-sm-necessario", "R$ 7.106,83")}, quando o mínimo era de R$ 1.518,00.</p>
</section>

<section aria-labelledby="c7"><p class="cap">7. Nos seis lugares</p><div class="ti"><h2 id="c7">Onde a conta fecharia</h2>${botao("lugares")}</div>
<p>De quanto da renda o básico come hoje até quanto comeria com as mudanças. À esquerda da linha tracejada, o básico cabe na renda.</p>
${duas("c7", "dos seis lugares", `<p>Comprando a casa, contam as quatro mudanças: creche, ônibus, casa pelo custo da obra e juro menor.</p>
${cartaSeis(seisDe((x) => x.comCreche.pct, (x) => x.pacoteCusto.pct))}
<p>Em Itacoatiara e Bom Jardim o salário é o mais baixo dos seis, e sem salário melhor a conta não fecha. Em ${cabem.join(" e ")}, a casa e a renda já cabem no Minha Casa, Minha Vida: lá, o juro de ${juro} não depende de mudança nenhuma na lei.</p>`, `<p>Alugando, contam duas: creche pública e ônibus de graça.</p>
${cartaSeis(seisDe((x) => x.aluguel["00"].p, (x) => x.aluguel["11"].p))}
<p>Em nenhum dos seis lugares essas duas mudanças bastam para quem aluga: o básico ainda comeria de ${n(minA)}% a ${n(maxA)}% da renda.</p>
<p class="nota">${EMPRESTA}</p>`)}
</section>

<section aria-labelledby="c8"><p class="cap">8. De quem se cobra</p><h2 id="c8">Cada alavanca tem uma porta</h2>
<div class="quem">
<div><h3>Prefeitura e Câmara de Vereadores</h3><ul><li>vaga em creche, ${F("br-planalto-cf88", "tarefa prioritária da prefeitura")}</li><li>ônibus da cidade</li><li>uso da terra: ${F("br-planalto-lei10257", "áreas para moradia popular e imposto que sobe em terreno parado")}</li></ul></div>
<div><h3>Governo do Estado</h3><ul><li>ônibus entre cidades, para quem mora em Palhoça e trabalha em Florianópolis ou São José</li><li>piso estadual do salário</li></ul></div>
<div><h3>Governo Federal e Congresso</h3><ul><li>juro e teto do Minha Casa, Minha Vida, pelo ${F("br-agenciabrasil-fgts-2026-12", "Conselho Curador do FGTS")}, onde os trabalhadores têm assento</li><li>apoio técnico e dinheiro para a creche</li><li>salário mínimo</li><li>fiscalizar a jornada de 40 horas</li></ul></div>
</div>
</section>

<section aria-labelledby="c9"><p class="cap">9. Para a conversa</p><h2 id="c9">Três perguntas</h2>
<div class="conv"><div>Qual dessas mudanças faria mais diferença na sua casa?</div><div>Qual delas dá para conquistar aqui na cidade, e de quem se cobra?</div><div>O que já foi conquistado, como a jornada de 40 horas, e quem lutou por isso?</div></div>
</section>

<section class="pe">
<details><summary>O que estes números não dizem</summary><div>
<p><b>Quem paga.</b> Creche, ônibus de graça e terra pública custam dinheiro público, e o ônibus de graça alivia também o patrão, que paga parte da passagem. A conta mede o alívio da família, não o gasto nem o imposto que o paga, e quem paga esse imposto é outra disputa.</p>
<p><b>Quem fica de fora.</b> O casal tem carteira ou é servidor. Quem trabalha sem carteira não tem FGTS, vale-transporte nem a jornada da emenda.</p>
<p><b>A casa pelo custo da obra não existe à venda.</b> É só o ${F("br-ibge-sinapi-2025-12", "material e a mão de obra")}, pelo custo médio do estado, para ${n(areaM2 / PARAMS.parteInterna)} m² construídos, que dão ${n(areaM2)} m² por dentro numa hipótese do estudo.</p>
<p><b>A casa a ${juro} é uma conta, não um contrato.</b> No preço de hoje, a primeira prestação em Palhoça comeria ${n(100 * P.prestacao1.juros / P.rendaBruta)}% da renda bruta do casal, e a casa passa do ${F("br-secom-mcmv-2026-04", `teto de ${milhares(PARAMS.tetoFaixa3)}`)} da Faixa 3. Pelo custo da obra, comeria ${n(100 * P.prestacao1.obra / P.rendaBruta)}%.</p>
<p><b>A prestação é uma média</b> do financiamento inteiro, descontada a inflação; no começo ela pesa mais. A entrada de ${n(entradaPct)}% fica fora das horas: ${milhares(P.entrada.hoje)} em Palhoça no preço de hoje, ${milhares(P.entrada.obra)} pelo custo da obra.</p>
<p><b>O ônibus alivia pouco</b> porque o vale-transporte, conquista de 1985, já limita o gasto do trabalhador a 6% do salário.</p>
<p><b>A creche de Palhoça</b> entra pela média de todas as escolas particulares da cidade, com bolsa; uma creche em tempo integral deve custar mais, e o alívio seria maior.</p>
<p><b>O juro chinês</b> entra com a correção do contrato brasileiro e sem o teto que cada cidade chinesa põe. Mostra o tamanho da diferença, não o contrato de lá. E nenhum país é modelo: na China, a jornada de verdade é mais longa que a daqui.</p>
<p><b>O que ficou de fora.</b> Comida, roupa, lazer, luz, água e saúde também têm alavancas. As regras de dezembro de 2026 entram sobre preços e salários de 2025, e a página usa ${juro} em todos os lugares, mesmo onde a renda cabe numa faixa de juro menor.</p>
</div></details>
<details><summary>Ver os números em tabela</summary><div>${tabelas}</div></details>
<details><summary>Fontes</summary><div><ul>${[...fontes.values()].map((f) => `<li>${esc(f.instituicao)}: <a href="${esc(f.link)}">${esc(f.titulo)}</a>. Consultada em ${f.consultado_em.split("-").reverse().join("/")}.</li>`).join("\n")}</ul><p>As outras fontes (preço da casa, comida, salário, tarifa, creche) estão na <a href="https://trabalhar-no-mundo-mocha.vercel.app/metodo.html">página do método</a>.</p></div></details>
<p class="nota">As frases marcadas como leitura são interpretação; o resto sai das contas e das fontes, com dados de 2025.</p>
</section>
</div>
`;
  // Toda explicação tem pelo menos um "i" que a abre.
  for (const id of ids) if (!corpo.includes(`popovertarget="x-${id}" aria-label="Como`)) throw new Error(`explicação sem "i": ${id}`);
  return { corpo, janelas, css };
}
