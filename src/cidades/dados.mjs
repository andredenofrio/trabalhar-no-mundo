// Dados da página das cidades (tarefa 1.5.8, E126): os 18 lugares do estudo, em dinheiro e em horas, com a casa comprada
// ou alugada, a creche paga ou pública, o ônibus e, no Brasil, o preço da casa e o juro. A página guarda as partes da
// conta e refaz a soma com `conta` (src/cidades/conta.js, a mesma função no gerador e no navegador); aqui, cada
// combinação é comparada com o motor do estudo (out/dlh.csv, out/familias_horas.csv e src/alavancas/contas.mjs).
import { readObjects } from "../dlh/csv.mjs";
import fs from "node:fs";
import path from "node:path";
import { calcular } from "../alavancas/contas.mjs";
import { privado, outroLugar } from "../site/comum.mjs";
import { conta } from "./conta.mjs";
import { nomeDaFonte } from "./itens.mjs";
import { caminhos } from "./caminho.mjs";
import { posses } from "./posse.mjs";
import { DONO_PREFIXO } from "../cesta/montar.mjs";
import { montar as montarSalarios } from "../salarios/salarios.mjs";
import { beneficiosBR, salarioDoMes } from "../salarios/impostos_br.mjs";
import { viagensDeTrabalhoMes } from "../salarios/ferias.mjs";
import { DIAS_UTEIS_MES } from "../cesta/contas.mjs";
import { premiosDaCesta, jurosDaCesta, predialDaCesta } from "../familias/salarios.mjs";
import { motorDaPagina, faixaDe } from "./salario.mjs";

export const TIPOS = [["maior_metropole", "Maior cidade"], ["rico", "Cidade rica"], ["media_alta", "Renda média-alta"], ["mediana", "Cidade do meio"], ["pobre", "Cidade pobre"], ["rural", "No campo"]];
// Nome curto e o lugar por extenso, em português.
export const NOMES = {
  "BR-SP": ["São Paulo", "São Paulo"], "BR-RICO": ["Belo Horizonte", "Minas Gerais"], "BR-MEDALTA": ["Palhoça", "Santa Catarina"], "BR-MED": ["Capivari", "São Paulo"], "BR-POBRE": ["Itacoatiara", "Amazonas"], "BR-RURAL": ["Bom Jardim", "Pernambuco"],
  "CN-SH": ["Xangai", "上海"], "CN-RICO": ["Hangzhou", "杭州, Zhejiang"], "CN-MEDALTA": ["Lishui", "丽水, Zhejiang"], "CN-MED": ["Zhengzhou", "郑州, Henan"], "CN-POBRE": ["Hengshui", "衡水, Hebei"], "CN-RURAL": ["Tancheng", "郯城, Shandong"],
  "US-NY": ["Nova York", "região metropolitana"], "US-RICO": ["Minneapolis", "condado de Hennepin, Minnesota"], "US-MEDALTA": ["Butler", "condado da Pensilvânia"], "US-MED": ["Fort Worth", "condado de Tarrant, Texas"], "US-POBRE": ["Beaumont", "condado de Jefferson, Texas"], "US-RURAL": ["Fountain", "condado de Indiana"],
};
// As partes da conta e os itens da cesta que entram em cada uma.
export const PARTES = [["casa", ["moradia"]], ["outros", ["outros"]], ["lazer", ["lazer"]], ["comida", ["comida"]], ["creche", ["creche"]], ["contas", ["energia", "agua", "comunicacao"]], ["onibus", ["transporte"]], ["saude", ["saude"]], ["escola", ["educacao"]]];
const TIPO_DADO = { observado: "lido na fonte", conta_propria: "conta do estudo", estimativa_terceiros: "estimativa de terceiros", hipotese: "hipótese", estimativa_oficial: "estimativa oficial" };

// Tabelas de energia dos alimentos e normas: não são de onde vem o preço.
const NORMA = /^cesta-(kcal|fao|norma|uk-ndss|oms|who)|^cesta-usda/;
// O nome de uma cidade do registro das fontes: um lugar do estudo ("CN-RICO") ou outro ("outro:Dezhou 德州").
const cidadeDe = (x) => (NOMES[x] ? NOMES[x][0] : x.replace(/^outro:/, "").replace(/\s*\(.*$/, "").replace(/\s*[\u4e00-\u9fff]+/g, "").replace(/, (Minnesota|Indiana|Nova Jersey)$/, "").replace(/^Região Metropolitana do /, "").trim());

export function dadosDasCidades(root) {
  const ler = (rel) => readObjects(fs.readFileSync(path.join(root, rel), "utf8").replace(/^\uFEFF/, ""));
  const lugares = ler("contract/lugares.csv"), basket = ler("data/basket.csv"), dlh = ler("out/dlh.csv"), fam = ler("out/familias_horas.csv"), famCesta = ler("out/familias_cesta.csv").filter((r) => r.familia === "a1t1b0e0");
  const { lugares: L } = calcular(root);
  const wages = ler("data/wages.csv"), lugarDaFonte = new Map(ler("data/lugar_das_fontes.csv").map((r) => [r.fonte_id, r.lugar_da_fonte]));
  const fontes = new Map();
  for (const f of fs.readdirSync(path.join(root, "data")).filter((x) => /^fontes(_.+)?\.csv$/.test(x)).sort()) for (const r of ler(`data/${f}`)) if (!fontes.has(r.fonte_id)) fontes.set(r.fonte_id, r);
  const c2 = (x) => Math.round(x * 100) / 100, quitadas = montarSalarios({ quitada: true }).linhas, cam = caminhos(root), posse = posses(root);
  // Parte das moradias que é apartamento (IBGE, Censo 2022, tabela 9803), nas cidades do Brasil.
  const censo = JSON.parse(fs.readFileSync(path.join(root, "src/cidades/brutos/ibge_9803_censo2022_tipo_domicilio.json"), "utf8"))[0].resultados;
  const MUN = { "BR-SP": "3550308", "BR-RICO": "3106200", "BR-MEDALTA": "4211900", "BR-MED": "3510401", "BR-POBRE": "1301902", "BR-RURAL": "2602209" };
  const moradias = (cat, mun) => Number(censo.find((r) => r.classificacoes[0].categoria[cat]).series.find((x) => x.localidade.id === mun).serie["2022"]);
  let conferidas = 0;
  const cidades = [], pagina = motorDaPagina(root);
  // O que a página precisa para refazer a conta com outro salário (E144). Brasil: a passagem cheia do mês de trabalho de cada um e a
  // parte do ano trabalhada. EUA: os juros da casa, o imposto predial e o plano de saúde, no ano.
  const doSalario = (l, p) => {
    const da = (familia) => basket.filter((r) => r.recorte === l.id && r.familia === familia);
    if (p === "US") l.eua = Object.fromEntries([["f", "ref4", 2], ["a", "adulto1", 1]].map(([g, familia, n]) => { const ls = da(familia); return [g, { juros: jurosDaCesta(ls, l.id), predial: predialDaCesta(ls), premio: premiosDaCesta(ls, n).reduce((t, x) => t + x, 0) }]; }));
    if (p === "BR") {
      const o = da("ref4").find((r) => r.item === "transporte" && !r.variante && r.trabalhadores === "2"), ano = viagensDeTrabalhoMes("BR") / (2 * DIAS_UTEIS_MES), cheia = /resto da passagem \(R\$ ([\d.]+) por mês\)/.exec(o.limites);
      if (!cheia && !/a passagem fica abaixo de/.test(o.limites)) throw new Error(`cidades: ${l.id}: passagem ilegível`);
      l.vt = { passagem: cheia ? Number(cheia[1]) : Number(o.custo_mensal) / 2 / ano, ano };
    }
    l.faixa = { f: faixaDe(l.id, "f"), a: faixaDe(l.id, "a") };
    // Com o salário do estudo, a conta refeita pela página tem de dar a do estudo, em cada casa e em cada mudança.
    for (const g of ["f", "a"]) for (const m of [0, 1, 2]) {
      const k = (g === "a" ? "s" : "") + ["c", "a", "d"][m];
      if (!l[k]) continue;
      const refeita = pagina.comSalario(pagina.MOTOR, l, g, m, l.sal.mes);
      for (const o of [0, 1]) for (const [b, j] of p === "BR" && g === "f" && !m ? [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2]] : [[0, 0]]) {
        const est = { g, m, c: 0, o, b, j }, x = conta(l, est), y = conta({ trab: l.trab, [k]: refeita }, est);
        if (Math.abs(x.total - y.total) > 0.03 || Math.abs(x.renda / y.renda - 1) > 1e-4) throw new Error(`cidades: ${l.id} ${JSON.stringify(est)}: com o salário do estudo, a página refaz ${y.total.toFixed(3)} horas e R$ ${y.renda.toFixed(2)}, e o estudo dá ${x.total.toFixed(3)} e ${x.renda.toFixed(2)}`);
        conferidas++;
      }
      // Na faixa inteira, a conta tem de rodar e dar renda positiva.
      const [de, ate] = l.faixa[g];
      for (let i = 0; i <= 60; i++) { const w = de * (ate / de) ** (i / 60), r = pagina.comSalario(pagina.MOTOR, l, g, m, w); if (!(r.renda > 0.3 * w && r.hora > 0)) throw new Error(`cidades: ${l.id} ${k}: salário ${w.toFixed(0)} dá renda ${r.renda}`); }
      const f = pagina.queFecha(pagina.MOTOR, conta, l, { g, m, c: 0, o: 0, b: 0, j: 0 }, l.faixa[g]);
      if (!(f > 0)) throw new Error(`cidades: ${l.id} ${k}: nenhum salário da faixa fecha a conta`);
    }

    return l;
  };
  for (const p of ["BR", "CN", "US"]) for (const [tipo] of TIPOS) {
    const l = lugares.find((r) => r.pais === p && r.tipo === tipo), id = l.lugar;
    if (!NOMES[id]) throw new Error(`cidades: sem nome para ${id}`);
    const linhas = basket.filter((r) => r.recorte === id && r.familia === "ref4" && (!r.trabalhadores || r.trabalhadores === "2") && r.item !== "reserva" && !/^Reserva de 5%/.test(r.requisito));
    const caso = (variante, cenario) => dlh.find((r) => r.recorte === id && r.familia === "ref4" && r.trabalhadores === "2" && r.variante === variante && r.cenario === cenario);
    const efetivas = (variante) => {
      const daV = variante ? linhas.filter((r) => r.variante === variante) : [], troca = new Set(daV.map((r) => r.item));
      return [...linhas.filter((r) => !r.variante && !troca.has(r.item)), ...daV];
    };
    // A casa sem prestação (E128): da casa comprada `v` ficam só os custos de quem é dono, sem o abatimento do fundo, que é da
    // prestação. O salário líquido é refeito pelo gerador do estudo, sem o desconto de imposto dos juros. A soma é conferida por
    // outro caminho: o custo da casa comprada, já igual ao do estudo, menos a prestação com a reserva dela, mais o abatimento.
    const semPrestacao = (v, casa, n) => {
      const mor = basket.filter((r) => r.recorte === id && r.familia === casa && r.item === "moradia" && !r.variante && (!r.trabalhadores || r.trabalhadores === String(n)));
      const dono = mor.filter((r) => r.requisito.startsWith(DONO_PREFIXO)), prest = mor.filter((r) => /^Prestação/.test(r.requisito));
      const s = quitadas.find((r) => r.recorte === id && r.familia === casa && r.trabalhadores === n);
      if (dono.length !== 1 || prest.length !== 1 || mor.length !== 2 || !s) throw new Error(`cidades: ${id}/${casa}: a casa comprada devia ter uma prestação, uma linha de custos de quem é dono e o salário sem prestação`);
      const d = { hora: Number(s.salario_hora_liquido), renda: c2(n * Number(s.salario_mensal_liquido)), fundo: 0, partes: { ...v.partes, casa: c2(Number(dono[0].custo_mensal)) } };
      // Condomínio dentro dos custos, no Brasil: onde ele entra, a página mostra também a conta de uma casa sem ele; é zero em
      // Capivari, pelos anúncios, e em Itacoatiara e Bom Jardim (E129).
      if (p === "BR") { const k = /condomínio ([\d.]+)/.exec(dono[0].limites); if (!k) throw new Error(`cidades: ${id}/${casa}: custos de quem é dono sem o condomínio separado`); d.cond = c2(Number(k[1])); if (!d.cond !== ["BR-MED", "BR-POBRE", "BR-RURAL"].includes(id)) throw new Error(`cidades: ${id}: condomínio ${d.cond}; reler os textos da casa`); }
      const g = { g: n === 1 ? "a" : "f", c: 0, o: 0, b: 0, j: 0 }, l1 = n === 1 ? { trab: 1, sc: v, sd: d } : { trab: 1, c: v, d };
      const antes = conta(l1, { ...g, m: 0 }), depois = conta(l1, { ...g, m: 2 }), esperado = antes.custo - 1.05 * Number(prest[0].custo_mensal) + v.fundo;
      if (Math.abs(depois.custo - esperado) > 0.03 || Math.abs(depois.total - esperado / d.hora) > 0.01) throw new Error(`cidades: ${id}/${casa} sem prestação: ${depois.custo.toFixed(2)} por mês, e pela casa comprada dá ${esperado.toFixed(2)}`);
      if (!(d.hora <= v.hora + 1e-9) || (p === "BR" && d.hora !== v.hora)) throw new Error(`cidades: ${id}/${casa}: hora sem prestação ${d.hora}, comprada ${v.hora}`);
      conferidas++;
      return d;
    };
    // Uma versão da conta (casa comprada ou alugada): o valor da hora, a renda e cada parte em dinheiro por mês.
    const versao = (variante) => {
      const com = caso(variante, "com_creche"), sem = caso(variante, "sem_creche");
      if (!com) return null;
      const ls = efetivas(variante), partes = Object.fromEntries(PARTES.map(([k, itens]) => [k, c2(ls.filter((r) => itens.includes(r.item)).reduce((t, r) => t + Number(r.custo_mensal), 0))]));
      const v = { hora: Number(com.salario_hora_liquido), renda: Number(com.renda_familia), fundo: Number(com.abatimento_fundo), partes };
      if (!variante && L[id]) v.casa = Object.fromEntries(Object.entries(L[id].casaCombos).map(([k, [mor, ab]]) => [k, [c2(mor), c2(ab)]]));
      const trab = 2 * Number(com.horas_mes);
      const confere = (est, esperado, oque) => {
        const h = conta({ trab, [variante ? "a" : "c"]: v }, { m: variante ? 1 : 0, c: 0, o: 0, b: 0, j: 0, ...est }).total;
        if (Math.abs(h - esperado) > 0.05) throw new Error(`cidades: ${id} ${variante || "compra"} ${oque}: ${h.toFixed(2)} horas, e o estudo dá ${esperado}`);
        conferidas++;
      };
      confere({}, Number(com.dlh_horas), "com creche"); confere({ c: 1 }, Number(sem.dlh_horas), "sem creche");
      if (L[id]) {
        if (variante) for (const [k, x] of Object.entries(L[id].aluguel)) confere({ c: Number(k[0]), o: Number(k[1]) }, x.h, `combinação ${k}`);
        else for (const [k, x] of Object.entries(L[id].combos)) confere({ c: Number(k[0]), o: Number(k[1]), b: Number(k[2]), j: Number(k[3]) }, x.h, `combinação ${k}`);
      }
      return v;
    };
    // De onde vem cada parte: até 3 fontes de preço das linhas que mais pesam, a data, o tipo de dado e, pelo registro do
    // estudo (data/lugar_das_fontes.csv), quanto do valor vem de outra cidade e de qual. `aluguel` e `contasA` são as
    // versões da casa alugada, e `dono`, a da casa sem prestação.
    const origemDe = (ls0) => {
      const ls = ls0.filter((r) => Number(r.custo_mensal) > 0).sort((a, b) => Number(b.custo_mensal) - Number(a.custo_mensal));
      const vistos = new Set(), fs3 = [], fora = new Map();
      let total = 0, hip = 0, deFora = 0;
      for (const r of ls) {
        const v = Number(r.custo_mensal), ids = r.fonte_id.split(";").filter((x) => !NORMA.test(x));
        total += v;
        if (r.tipo_dado === "hipotese") hip += v;
        for (const fid of ids) {
          const f = fontes.get(fid);
          if (!f || !f.link || privado(f.link) || fs3.length >= 3) continue;
          const nome = nomeDaFonte(f.instituicao);
          if (vistos.has(nome)) continue;
          vistos.add(nome); fs3.push([nome, f.link]);
        }
        // Um índice que cobre várias cidades não diz qual foi usada; aí vale a nota da linha.
        const locais = ids.flatMap((x) => (lugarDaFonte.get(x) || "").split(";")).filter((x) => x && !/^(nacional|internacional|outro:EUA)/.test(x));
        if (!locais.length) continue;
        const nota = outroLugar(r.limites), outros = [...new Set(locais)].filter((x) => x !== id);
        const de = locais.includes(id) ? [] : nota ? [nota.de] : outros.length <= 2 ? outros.map(cidadeDe) : null;
        if (!de) throw new Error(`cidades: ${id}, ${r.item}: não dá para dizer de que cidade veio (${outros.join(", ")})`);
        if (de.length) { deFora += v; for (const x of de) fora.set(x, (fora.get(x) || 0) + v); }
      }
      const anos = [...new Set(ls.flatMap((r) => String(r.periodo).split(";")).map((x) => x.slice(0, 4)).filter((x) => /^\d{4}$/.test(x)))].sort();
      return { f: fs3, t: [...new Set(ls.map((r) => TIPO_DADO[r.tipo_dado] || r.tipo_dado))], a: anos, h: total ? Math.round(100 * hip / total) : 0, e: total ? Math.round(100 * deFora / total) : 0, o: [...fora].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([x]) => x) };
    };
    const origem = Object.fromEntries(PARTES.map(([k, itens]) => [k, origemDe(efetivas("").filter((r) => itens.includes(r.item)))]));
    origem.dono = origemDe(efetivas("").filter((r) => r.requisito.startsWith(DONO_PREFIXO)));
    if (caso("aluguel", "com_creche")) { origem.aluguel = origemDe(efetivas("aluguel").filter((r) => r.item === "moradia")); origem.contasA = origemDe(efetivas("aluguel").filter((r) => PARTES.find(([k]) => k === "contas")[1].includes(r.item))); }
    const w = wages.find((r) => r.recorte === id && r.grupo === "referencia" && r.familia === "ref4" && r.trabalhadores === "2" && !r.variante), fw = fontes.get(w.fonte_ids.split(";")[0]);
    // O salário bruto por mês (no Brasil, o da carteira, sem 13º e férias) e os benefícios de quem ganha pouco (E139), para a janela da hora.
    const naCarteira = p === "BR" ? salarioDoMes(Number(ler("src/salarios/rais/rais2025_resumo.csv").find((r) => r.lugar === id).mediana_rem_media_mensal)) : 0;
    const extra = (filhos) => { if (p !== "BR") return []; const b = beneficiosBR(naCarteira, filhos); return [b.salarioFamilia ? "o salário-família" : "", b.abono ? "o abono do PIS" : ""].filter(Boolean); };
    const soma = (filhos) => { if (p !== "BR") return 0; const b = beneficiosBR(naCarteira, filhos); return c2((b.salarioFamilia + b.abono) / 12); };
    const sal = { mes: naCarteira || Number(w.salario_mensal_bruto), extra: { f: extra(2), a: extra(0) }, ben: { f: soma(2), a: soma(0) } };
    origem.salario = { f: [[nomeDaFonte(fw.instituicao), fw.link]] };
    const carro = linhas.some((r) => r.item === "transporte" && !r.variante && /^Carro/.test(r.requisito));
    // O adulto sozinho, com as mesmas partes (out/familias_cesta.csv); sem criança, não há creche.
    const so = (variante) => {
      const r = fam.find((x) => x.lugar === id && x.familia === "a1t1b0e0" && x.cenario === "sem_creche" && x.variante === variante);
      if (!r) return null;
      const doTipo = famCesta.filter((x) => x.lugar === id && x.familia === "a1t1b0e0" && x.cenario === "sem_creche" && x.variante === variante);
      const v = { hora: Number(r.salario_hora_liquido), renda: Number(r.renda_familia), fundo: Number(r.abatimento_fundo), partes: Object.fromEntries(PARTES.map(([k, itens]) => [k, c2(doTipo.filter((x) => itens.includes(x.item)).reduce((t, x) => t + Number(x.custo_mensal), 0))])) };
      const h = conta({ trab: 2 * Number(r.horas_mes), [variante ? "sa" : "sc"]: v }, { g: "a", m: variante ? 1 : 0 }).total;
      if (Math.abs(h - Number(r.dlh_horas)) > 0.05) throw new Error(`cidades: ${id} adulto sozinho ${variante || "compra"}: ${h.toFixed(2)} horas, e o estudo dá ${r.dlh_horas}`);
      conferidas++;
      return v;
    };
    const c = versao(""), a = versao("aluguel"), sc = so("");
    const prest = linhas.find((r) => r.item === "moradia" && !r.variante && /^Prestação/.test(r.requisito));
    const m = /entrada de (\d+)%, juros de ([\d.]+)% ao ano.*?(\d+) meses/.exec(prest.requisito);
    if (!m) throw new Error(`cidades: ${id}: financiamento ilegível`);
    // Tamanho do lugar medido e parte do país que vive em lugar de renda menor (o começo da faixa do percentil, contract/lugares.csv).
    const pop = Number(l.populacao), pos = Number((/^[\d]+(,\d+)?/.exec(l.percentil) || [""])[0].replace(",", "."));
    if (!(pop > 1000) || !(pos > 0 && pos < 100)) throw new Error(`cidades: ${id}: população ou percentil ilegível`);
    cidades.push(doSalario({ id, pais: p, tipo, pop, pos: Math.round(pos), cam: cam[id] === null ? null : Math.round(cam[id] * 10) / 10, posse: posse[id], sal, nome: NOMES[id][0], onde: NOMES[id][1], trab: 2 * Number(caso("", "com_creche").horas_mes), c, a, d: semPrestacao(c, "ref4", 2), sc, sa: so("aluguel"), sd: semPrestacao(sc, "adulto1", 1), ...(p === "BR" ? { apto: Math.round(1000 * moradias("3247", MUN[id]) / moradias("2932", MUN[id])) / 10 } : {}), carro, fin: [Number(m[1]), Number(m[2]), Number(m[3])], origem }, p));
  }
  if (cidades.length !== 18) throw new Error(`cidades: ${cidades.length} lugares, eram 18`);
  return { cidades, conferidas };
}
