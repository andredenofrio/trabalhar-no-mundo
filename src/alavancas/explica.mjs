// Os "i" da página visual: um para cada número, com o que entra, de onde vem o preço, a conta e o cuidado ao ler (E124).
// Os valores, as datas, os tipos de dado e as fontes saem das linhas da cesta de Palhoça (data/basket.csv, refeitas em
// contas.mjs) e do salário (data/wages.csv); aqui só se escreve o contexto. A janela é um `popover` do próprio
// navegador: abre sem JavaScript, fecha com Esc, no botão ou tocando fora.
import fs from "node:fs";
import path from "node:path";
import { readObjects } from "../dlh/csv.mjs";
import { PARAMS } from "./contas.mjs";

const n = (x, casas = 0) => Number(x).toLocaleString("pt-BR", { minimumFractionDigits: casas, maximumFractionDigits: casas });
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const reais = (x) => `R$ ${n(x)}`;
const TIPO = { observado: "preço ou valor lido na fonte", conta_propria: "conta do estudo", estimativa_terceiros: "estimativa de terceiros", hipotese: "hipótese: vem de outro lugar", estimativa_oficial: "estimativa oficial" };
const MES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const quando = (p) => [...new Set(String(p || "").split(";").filter(Boolean).map((x) => { const [a, m] = x.split("-"); return m ? `${MES[Number(m) - 1]} de ${a}` : a; }))].join(" e ");

// O nome de cada fonte em palavras comuns; o título completo está na página do método, com o mesmo endereço.
const NOME = {
  "br-ibge-pnadc-microdados-2025": ["IBGE", "PNAD Contínua de 2025, horas trabalhadas"],
  "br-mte-rais-2025-vinculos": ["Ministério do Trabalho", "RAIS de 2025, salário dos empregos com carteira e dos servidores"],
  "br-palhoca-zap-venda-2q": ["ZAP Imóveis", "apartamentos de 2 quartos à venda em Palhoça, lidos em 20/12/2026"],
  "br-palhoca-zap-aluguel": ["ZAP Imóveis", "apartamentos para alugar em Palhoça, lidos em 20/12/2026"],
  "br-lei-8692-art25": ["Lei 8.692/1993, art. 25", "o teto de 12% ao ano"],
  "br-caixa-cota": ["Caixa", "entrada mínima de 20%, outubro de 2025"],
  "br-palhoca-siconfi-iptu-2025": ["Tesouro Nacional", "IPTU que Palhoça arrecadou em 2025"],
  "uk-lboro-mis-2024": ["Universidade de Loughborough (Reino Unido)", "lista do padrão de vida mínimo de 2024, em inglês"],
  "cesta-br-nacional-158-161": ["Atacadão", "exemplo de preço da lista: fralda de calça"],
  "br-palhoca-147-1": ["Booksy", "corte de cabelo feminino em Florianópolis"],
  "br-palhoca-181-6": ["Numbeo", "mensalidade de academia em Florianópolis"],
  "br-palhoca-186-8": ["Beto Carrero World", "entrada do passeio de um dia"],
  "cesta-fao-coahd-2023": ["FAO", "como se monta a cesta saudável, em inglês"],
  "cesta-fao-who-unu-2004": ["FAO, OMS e ONU", "energia de que cada idade precisa, em inglês"],
  "br-palhoca-comida-arroz": ["Giassi", "exemplo de preço da cesta: arroz de 5 kg"],
  "br-palhoca-melhorescola": ["Melhor Escola", "mensalidade média das escolas particulares de Palhoça"],
  "br-palhoca-aneel-celesc": ["ANEEL", "tarifa de luz da Celesc"],
  "br-palhoca-aneel-samp-celesc": ["ANEEL", "consumo médio das casas da Celesc em 2025"],
  "br-anp-lpc": ["ANP", "preço do botijão por cidade"],
  "br-palhoca-casan-2025": ["CASAN", "tabela de água e esgoto de 2025"],
  "br-anatel-buscaofertas": ["Anatel", "Busca Ofertas, planos de celular e internet"],
  "br-palhoca-decreto-3787": ["Prefeitura de Palhoça", "decreto da passagem de 02/11/2025, na imagem publicada pelo Diário do Transporte"],
  "br-planalto-lei7418": ["Lei 7.418/1985", "vale-transporte"],
  "br-palhoca-ibge-pof-6715-sc": ["IBGE", "Pesquisa de Orçamentos Familiares 2017-2018, Santa Catarina"],
};

export function gerarExplicacoes(root, { P, areaM2, entradaPct, jurosHoje, fecha, fontes: daPaginaToda }) {
  const cat = new Map();
  for (const f of ["data/fontes.csv", "data/fontes_salarios.csv", "data/fontes_cesta.csv"]) for (const r of readObjects(fs.readFileSync(path.join(root, f), "utf8"))) if (!cat.has(r.fonte_id)) cat.set(r.fonte_id, r);
  const W = P.salario, hora = Number(W.salario_hora_liquido);
  const daItem = (itens) => P.linhas.filter((r) => itens.includes(r.item));
  const link = (id) => { const f = daPaginaToda.get(id) || cat.get(id); if (!f) throw new Error(`explicação sem fonte: ${id}`); const [quem, oque] = NOME[id] || [f.instituicao, f.titulo]; return `<li>${esc(quem)}: <a href="${esc(f.link)}">${esc(oque)}</a></li>`; };
  // Uma tabela com as linhas da cesta: o que é, quanto por mês, de quando é o preço e que tipo de dado é.
  const tabela = (linhas, nomes, resto = "") => {
    const corpo = linhas.map((r, i) => `<tr><td>${esc(nomes ? nomes[i] : r.requisito)}<small>${r.nota || [quando(r.periodo), TIPO[r.tipo_dado]].filter(Boolean).join("; ")}</small></td><td>${reais(r.custo_mensal)}</td></tr>`).join("");
    return `<table><thead><tr><th scope="col">O que entra</th><th scope="col">Por mês</th></tr></thead><tbody>${corpo}${resto}</tbody></table>`;
  };
  const maiores = (item, q) => {
    const ls = daItem([item]).sort((a, b) => Number(b.custo_mensal) - Number(a.custo_mensal)), outros = ls.slice(q);
    return { q: ls.length, html: tabela(ls.slice(0, q), ls.slice(0, q).map((r) => r.requisito.replace("Passeio de um dia em família (entrada e comida) (família)", "Passeio de um dia em família, só as entradas")), `<tr><td>Os outros ${n(outros.length)} itens</td><td>${reais(outros.reduce((t, r) => t + Number(r.custo_mensal), 0))}</td></tr>`) };
  };
  const virou = (valor, h, extra = "") => `<p class="conta">${extra}${reais(valor)} por mês ÷ R$ ${n(hora, 2)} por hora = <b>${n(h)} horas</b></p>`;
  const soma = (itens) => daItem(itens).reduce((t, r) => t + Number(r.custo_mensal), 0);
  const pt = P.partes;
  const confere = (id, valor, h) => { if (Math.abs(valor / hora - h) > 0.05) throw new Error(`explicação de ${id}: ${valor / hora} horas, e a página diz ${h}`); };
  const DE_2025 = "Preço de outro ano volta para dinheiro de 2025 pela inflação oficial (IPCA).";
  const promo = daItem(["outros"]).filter((r) => /preço de promoção/.test(r.limites));
  if (promo.length < 50) throw new Error("explicação de outros: sumiu a marca de preço de promoção");
  const lz = maiores("lazer", 6), ou = maiores("outros", 6);
  const comida = daItem(["comida"]).map((r) => r.requisito.split(" (")[0].split(",")[0]);
  const moradia = daItem(["moradia"]), prest = moradia.find((r) => /^Prestação/.test(r.requisito)), dono = moradia.find((r) => !/^Prestação/.test(r.requisito));
  const partesDono = Object.fromEntries([...dono.limites.matchAll(/(imposto predial|condomínio) ([\d.]+)/g)].map((m) => [m[1], Number(m[2])]));
  const passagem = Number(/patrão paga o resto da passagem \(R\$ ([\d.]+) por mês\)/.exec(daItem(["transporte"])[0].limites)[1]);
  const passo = (id, valorH) => `<p class="conta">${id}: menos <b>${n(valorH)} horas</b></p>`;

  // id, título, corpo, cuidado, fontes
  const X = [
    ["trabalho", `Os dois trabalham ${n(P.trabalhadas)} horas`, `<p>Numa semana de trabalho são ${n(P.jornada.horasSemana, 1)} horas de cada um. Na média do ano, sem as férias, dá ${n(P.trabalhadas / 2, 1)} por mês. É a média de 2025 do IBGE para quem tem carteira ou é servidor e trabalha em tempo integral.</p>
<p>A hora vale R$ ${n(hora, 2)} na mão. O salário é o do meio entre os empregos de Palhoça de 40 a 44 horas por semana. Com 13º e um terço de férias, dá ${reais(W.salario_mensal_bruto)} por mês. Sem INSS e imposto de renda, e com o abono do PIS, ficam ${reais(W.salario_mensal_liquido)}.</p>`,
    "As horas são a média do Brasil, não de Palhoça. As férias descontadas são as do direito: 30 dias para quem tem 1 ano ou mais no emprego, 78% de quem tem carteira ou é servidor. Quem vende 10 dias descansa menos. O salário conta os empregos que ficam na cidade, não os de quem mora lá e trabalha fora. O abono é de um salário mínimo por ano, para quem ganhou até R$ 2.874 em média em 2025 e tem 5 anos de cadastro: o salário do meio de Palhoça, R$ 2.683 sem o terço de férias, fica perto desse limite.", ["br-ibge-pnadc-microdados-2025", "br-mte-rais-2025-vinculos", "br-mte-abono-2027"]],
    ["total", `O básico de quem compra a casa custa ${n(P.comCreche.horas)} horas`, `<p>É a soma das nove partes do capítulo 1: quanto a família gastaria por mês para viver com dignidade, dividido pelo que uma hora de trabalho deixa na mão.</p>${virou(P.custoTotal - P.fgtsMes, P.comCreche.horas, `${reais(P.custoTotal)} menos ${reais(P.fgtsMes)} do FGTS: `)}
<p>A regra do básico é a mesma no Brasil, na China e nos Estados Unidos. Muda o que é próprio de cada lugar: os preços, os alimentos comuns, o consumo de luz e o jeito de financiar a casa.</p>`,
    "Não é o que as famílias gastam hoje. É o que precisariam gastar para ter tudo o que está na lista.", []],
    ["total-aluguel", `O básico de quem aluga custa ${n(P.aluguel["00"].h)} horas`, `<p>É a mesma lista de quem compra, com o aluguel no lugar da prestação. Tudo o mais fica igual, menos a reserva de 5%, que acompanha o total.</p>${virou(P.aluguel["00"].h * hora, P.aluguel["00"].h)}`,
    "Quem aluga não tem o alívio do FGTS nesta conta, porque o fundo paga prestação, não aluguel.", ["br-palhoca-zap-aluguel"]],
    ["casa", `A casa comprada: ${n(pt.moradia)} horas`, `<p>Um apartamento de 2 quartos e ${n(areaM2)} m², pago em ${/(\d+) meses/.exec(prest.requisito)[1]} meses, com ${n(entradaPct)}% de entrada e juro de ${n(jurosHoje)}% ao ano mais a TR, o teto do financiamento comum.</p>
${tabela([prest, { ...dono, custo_mensal: partesDono["condomínio"], periodo: "2026-12" }, { ...dono, custo_mensal: partesDono["imposto predial"], nota: "2025; o que a cidade arrecadou dividido pelas moradias, com comércio e terrenos no meio" }], ["Prestação média, com os seguros", "Condomínio", "IPTU"], `<tr><td>Parte da prestação que o FGTS paga<small>8% do salário dos dois, depositados pelo patrão</small></td><td>− ${reais(P.fgtsMes)}</td></tr>`)}
${virou(soma(["moradia"]) - P.fgtsMes, pt.moradia)}
<p>O preço por m² é o do meio de 2.598 anúncios de apartamento de 2 quartos em Palhoça, lidos em um dia.</p>`,
    `A prestação é a média do financiamento inteiro, descontada a inflação; a primeira é de ${reais(P.prestacao1.hoje)}. A entrada fica fora. Anúncio costuma pedir mais do que o preço fechado.`, ["br-palhoca-zap-venda-2q", "br-lei-8692-art25", "br-caixa-cota", "br-palhoca-siconfi-iptu-2025"]],
    ["outros", `Roupa e coisas da casa: ${n(pt.outros)} horas`, `<p>Uma lista de ${n(ou.q)} itens: roupa, calçado, higiene, limpeza, móveis, eletrodomésticos e celular. Cada um tem uma quantidade e um tempo de troca, tirados da lista britânica do padrão de vida mínimo (MIS 2024) para uma família igual. O preço é o do produto mais barato que atende, em lojas on-line que entregam em todo o Brasil.</p>${ou.html}${virou(soma(["outros"]), pt.outros)}`,
    `A lista nasceu no Reino Unido. ${n(promo.length)} dos ${n(ou.q)} itens, ${reais(promo.reduce((t, r) => t + Number(r.custo_mensal), 0))} por mês, têm preço de promoção, visto em novembro de 2026. Fora da promoção, eles custam mais. O corte de cabelo feminino é de Florianópolis.`, ["uk-lboro-mis-2024", "cesta-br-nacional-158-161", "br-palhoca-147-1"]],
    ["lazer", `Lazer: ${n(pt.lazer)} horas`, `<p>São ${n(lz.q)} itens, também da lista britânica (MIS 2024): atividade física, sair, dinheiro para gastar nas férias, brinquedos e presentes. O direito ao lazer está na Declaração Universal dos Direitos Humanos.</p>${lz.html}${virou(soma(["lazer"]), pt.lazer)}`,
    "Academia, cinema, comer fora, saída do casal e dinheiro das férias usam preços de Florianópolis, em geral mais caros, porque Palhoça não tinha preço publicado. A hospedagem das férias ficou fora, porque só entra o que tem preço nos três países. O lanche do passeio e os cursos das crianças ficaram fora por falta de preço.", ["uk-lboro-mis-2024", "br-palhoca-181-6", "br-palhoca-186-8"]],
    ["comida", `Comida: ${n(pt.comida)} horas`, `<p>A cesta saudável da FAO: seis grupos de alimentos, na quantidade de energia que cada pessoa da casa precisa. Em cada grupo entram os alimentos comuns mais baratos do lugar. Em Palhoça, foram: ${comida.join(", ")}.</p>${virou(soma(["comida"]), pt.comida)}<p>Os preços são os da loja on-line do Giassi, rede com supermercado em Palhoça, sempre o preço cheio, não o de promoção.</p>`,
    "É o mais barato que ainda é saudável: não tem carne, café, tempero nem comida pronta. São preços de um dia só e de uma rede só.", ["cesta-fao-coahd-2023", "cesta-fao-who-unu-2004", "br-palhoca-comida-arroz"]],
    ["creche", `Creche: ${n(pt.creche)} horas`, `<p>Uma mensalidade em escola particular para a criança de 2 anos. É a média de todas as escolas particulares de Palhoça num site de bolsas de estudo.</p>${virou(Number(daItem(["creche"]).find((r) => !/^Reserva/.test(r.requisito)).custo_mensal), pt.creche)}<p>Quem tem vaga na creche pública não paga. Por isso a página mostra as duas contas, com e sem creche paga.</p>`,
    "A média junta todas as idades e já vem com desconto de bolsa. Uma creche particular em tempo integral deve custar mais.", ["br-palhoca-melhorescola"]],
    ["contas", `Luz, água, gás e internet: ${n(pt.energia + pt.agua + pt.comunicacao)} horas`, `${tabela(daItem(["energia", "agua", "comunicacao"]), daItem(["energia", "agua", "comunicacao"]).map((r) => (/^Luz/.test(r.requisito) ? "Luz: 246 kWh, o consumo médio de uma casa da Celesc" : /^Gás/.test(r.requisito) ? "Gás: um botijão a cada 45 dias" : /^100 litros/.test(r.requisito) ? "Água e esgoto: 100 litros por pessoa por dia" : /^Celular/.test(r.requisito) ? "Celular com internet: o plano mais barato, um por adulto" : /^Internet/.test(r.requisito) ? "Internet da casa: o plano mais barato" : (() => { throw new Error(`conta sem nome: ${r.requisito}`); })())))}
${virou(soma(["energia", "agua", "comunicacao"]), pt.energia + pt.agua + pt.comunicacao)}`,
    "O consumo de luz é a média de quase todo o Estado, porque o de Palhoça não foi achado. O preço do gás é o de São José, cidade vizinha.", ["br-palhoca-aneel-celesc", "br-palhoca-aneel-samp-celesc", "br-anp-lpc", "br-palhoca-casan-2025", "br-anatel-buscaofertas"]],
    ["reserva", `Reserva para imprevistos: ${n(pt.reserva)} ou ${n(P.partesAluguel.reserva)} horas`, `<p>São 5% sobre todo o resto, para o que não se prevê: um conserto, um remédio, um mês pior. Quando uma conta sai da lista, a reserva dela sai junto.</p>${virou(pt.reserva * hora, pt.reserva, "Comprando: ")}${virou(P.partesAluguel.reserva * hora, P.partesAluguel.reserva, "Alugando: ")}`,
    "Os 5% seguem o WageIndicator, que estuda salário digno. Não medem o que as famílias guardam.", []],
    ["onibus", `Ônibus: ${n(pt.transporte)} horas`, `<p>Ida e volta ao trabalho nos dias úteis, para os dois, fora das férias. A passagem no cartão é de R$ 6,23. Quem tem carteira paga até 6% do salário; o resto, o patrão paga pelo vale-transporte. Sem o vale, cada um gastaria ${reais(passagem)} num mês de trabalho.</p>${virou(soma(["transporte"]), pt.transporte)}`,
    "É o ônibus da cidade. Quem trabalha em Florianópolis ou São José usa a linha entre cidades, que é mais cara. Passeio e consulta médica de ônibus ficam fora.", ["br-palhoca-decreto-3787", "br-planalto-lei7418"]],
    ["saude", `Saúde: ${n(pt.saude)} horas`, `<p>A conta supõe que a família usa o SUS. Entra o que as famílias ainda gastam por fora.</p>${tabela(daItem(["saude"]).map((r) => ({ ...r, nota: "IBGE, 2017 e 2018; média por pessoa, ajustada pela idade e pela inflação" })), ["Remédio, dentista, consulta: média de Santa Catarina"])}${virou(soma(["saude"]), pt.saude)}`,
    "O IBGE mediu esses gastos em 2017 e 2018; o estudo trouxe o valor para 2025 pela inflação. Mostra o que as famílias gastam, não o que precisariam gastar. A média soma o que elas recebem de graça.", ["br-palhoca-ibge-pof-6715-sc"]],
    ["escola", `Escola: ${n(pt.educacao)} ${Math.round(pt.educacao) === 1 ? "hora" : "horas"}`, `<p>A conta supõe que a criança de 8 anos estuda em escola pública, sem mensalidade. Entra o material que a família compra.</p>${tabela(daItem(["educacao"]).map((r) => ({ ...r, nota: "IBGE, 2017 e 2018; ajustado pela inflação" })), ["Livros e material da criança de 8 anos"])}${virou(soma(["educacao"]), pt.educacao)}`,
    "O IBGE mediu esse gasto em 2017 e 2018; o estudo trouxe o valor para 2025 pela inflação. A média junta famílias sem criança na escola e o que elas recebem de graça, então quem tem criança na escola deve gastar mais.", ["br-palhoca-ibge-pof-6715-sc"]],
    ["a-creche", "Se a creche fosse pública", `<p>A mensalidade sai da conta, e a reserva de 5% dela também. O resto fica igual.</p>${passo("Em Palhoça", P.creche.menos)}`,
    "Supõe vaga de graça e em tempo integral. Não conta quanto a prefeitura gasta para abrir a vaga.", ["br-palhoca-melhorescola"]],
    ["a-onibus", "Se o ônibus fosse de graça", `<p>Sai da conta só o que o trabalhador paga hoje, até 6% do salário, com a reserva de 5% em cima. O que o patrão paga pelo vale-transporte não é alívio da família.</p>${passo("Em Palhoça", P.onibus.menos)}`,
    "Para quem não tem carteira e paga a passagem inteira, o alívio seria maior.", ["br-palhoca-decreto-3787", "br-planalto-lei7418"]],
    ["a-obra", "Se a casa saísse pelo custo da obra", `<p>O preço do apartamento passa de ${reais(P.casa)} para ${reais(P.obra)}, e o financiamento é refeito com a mesma entrada, o mesmo prazo e o mesmo juro.</p>
<p>Os ${reais(P.obra)} são o custo médio do m² de construção em Santa Catarina, R$ ${n(PARAMS.sinapi["BR-MEDALTA"], 2)} em dezembro de 2025, vezes ${n(areaM2 / PARAMS.parteInterna)} m² construídos: os ${n(areaM2)} m² de dentro do apartamento mais paredes e áreas comuns.</p>${passo("Em Palhoça, sozinha", P.custo.menos)}`,
    "Ninguém vende casa a esse preço. O IBGE conta só material e mão de obra: terreno, projeto, imposto e lucro ficam fora. Que 75% da área construída fica dentro do apartamento é hipótese do estudo.", ["br-ibge-sinapi-2296"]],
    ["a-juro", `Se o juro caísse para ${n(PARAMS.jurosFaixa3, 1)}%`, `<p>É a mesma casa e o mesmo contrato, com juro de ${n(PARAMS.jurosFaixa3, 1)}% ao ano no lugar de ${n(jurosHoje)}%. Os ${n(PARAMS.jurosFaixa3, 1)}% são o juro da Faixa 3 do Minha Casa, Minha Vida desde dezembro de 2026.</p>${passo("Em Palhoça, sozinha", P.juros.menos)}`,
    `A casa de Palhoça passa do teto de preço dessa faixa, ${reais(PARAMS.tetoFaixa3)}. É uma conta, não um contrato que a família consiga hoje.`, ["br-mte-fgts-2026-12", "br-secom-mcmv-2026-04", "br-lei-8692-art25"]],
    ["aluguel", `A casa alugada: ${n(P.partesAluguel.moradia)} horas`, `<p>Um apartamento de 2 quartos e ${n(areaM2)} m², do mesmo tamanho do comprado. O aluguel por m² é o do meio de 471 anúncios de apartamento de 2 quartos em Palhoça.</p>
${tabela(P.linhasAluguel, ["Aluguel", "Condomínio e IPTU, os mesmos da casa comprada"])}${virou(P.linhasAluguel.reduce((t, r) => t + Number(r.custo_mensal), 0), P.partesAluguel.moradia)}`,
    "Anúncio mostra o preço de quem está alugando agora, não o de quem já mora há anos. Nenhuma pesquisa achada diz em quantos contratos o IPTU fica com quem aluga; o estudo conta que fica.", ["br-palhoca-zap-aluguel", "br-planalto-lei8245", "br-quintoandar-iptu-2026"]],
    ["salario", "Quanto o salário teria de subir", `<p>É o que falta para a renda dos dois cobrir o básico. Hoje o básico come ${n(P.comCreche.pct)}% do que cai na mão, então faltam ${n(P.aumento.comCreche)}%. Com creche pública, ônibus de graça e a casa pelo custo da obra a ${n(PARAMS.jurosFaixa3, 1)}% de juro, come ${n(P.pacoteCusto.pct, 1)}%, e ${P.aumento.pacoteCusto < 2 ? "falta" : "faltam"} ${n(P.aumento.pacoteCusto, 1)}%.</p><p>Isso é comprando a casa. Alugando, faltam ${n(P.aluguel["00"].p - 100)}% hoje e ${n(P.aluguel["11"].p - 100)}% com creche pública e ônibus de graça.</p>`,
    `É aumento no que cai na mão, com o desconto do ônibus e o FGTS parados. No salário da carteira, com tudo mudando junto, a conta fecha a partir de ${reais(fecha.compra)} por adulto para quem compra, ${n(200 * fecha.compra / P.rendaBruta - 100)}% a mais, e de ${reais(fecha.aluguel)} para quem aluga, ${n(200 * fecha.aluguel / P.rendaBruta - 100)}% a mais; o do meio em Palhoça é ${reais(P.rendaBruta / 2)}. O aumento na carteira é maior porque o INSS, o imposto e o desconto do ônibus sobem junto, e o abono do PIS acaba. Para quem compra, o FGTS também cresce e paga uma parte maior da prestação.`, ["br-mte-rais-2025-vinculos"]],
    ["lugares", "Os seis lugares", `<p>É a mesma família e a mesma lista do básico, com os preços e o salário de cada lugar. São a maior cidade do país, quatro escolhidas pela renda por pessoa (uma rica, uma do meio, uma pobre e uma rural) e Palhoça, de renda média-alta, escolhida para o estudo servir à luta na cidade.</p>
<p>As mudanças são as quatro do capítulo 2: creche pública, ônibus de graça, casa pelo custo da obra e juro de ${n(PARAMS.jurosFaixa3, 1)}%. Para quem aluga, contam as duas primeiras.</p>`,
    "Itacoatiara e Bom Jardim usam o preço da casa de Manaus e de Jaboatão dos Guararapes, porque há poucos anúncios lá. O aluguel de Capivari, Itacoatiara e Bom Jardim é o de Campinas, Manaus e Recife. Cidade maior costuma ser mais cara, então a conta dessas cidades deve estar pesada demais.", ["br-mte-rais-2025-vinculos"]],
  ];
  confere("aluguel", P.linhasAluguel.reduce((t, r) => t + Number(r.custo_mensal), 0), P.partesAluguel.moradia); confere("casa", soma(["moradia"]) - P.fgtsMes, pt.moradia); confere("total", P.custoTotal - P.fgtsMes, P.comCreche.horas);
  for (const [id, itens] of [["outros", ["outros"]], ["lazer", ["lazer"]], ["comida", ["comida"]], ["onibus", ["transporte"]]]) confere(id, soma(itens), itens.reduce((t, i) => t + pt[i], 0));
  confere("contas", soma(["energia", "agua", "comunicacao"]), pt.energia + pt.agua + pt.comunicacao); confere("saude", soma(["saude"]), pt.saude); confere("escola", soma(["educacao"]), pt.educacao);

  const titulos = new Map(X.map(([id, t]) => [id, t]));
  const botao = (id) => { if (!titulos.has(id)) throw new Error(`"i" sem explicação: ${id}`); return `<button type="button" class="i" popovertarget="x-${id}" aria-label="Como se chegou neste número: ${esc(titulos.get(id))}">i</button>`; };
  const janelas = X.map(([id, t, corpo, cuidado, fontes]) => `<div popover id="x-${id}" class="x" role="dialog" aria-labelledby="x-${id}-t">
<div class="xt"><h3 id="x-${id}-t" tabindex="-1" autofocus>${t}</h3><button type="button" class="fx" popovertarget="x-${id}" popovertargetaction="hide" aria-label="Fechar">×</button></div>
${corpo}
<p class="cuid"><b>Cuidado ao ler</b>${cuidado}</p>
${fontes.length ? `<h4>Fontes principais</h4><ul>${fontes.map(link).join("")}</ul>` : ""}
<p class="todas">${DE_2025} Todas as linhas, com fonte e data, estão na <a href="https://trabalhar-no-mundo-mocha.vercel.app/metodo.html">página do método</a>.</p>
</div>`).join("\n");
  return { botao, janelas, ids: X.map(([id]) => id) };
}
