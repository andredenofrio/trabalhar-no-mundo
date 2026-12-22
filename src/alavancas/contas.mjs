// Alavancas (tarefa 1.5.6, E107): o efeito de cada mudança em horas de trabalho da família de referência do Brasil
// (2 adultos que trabalham, uma criança de 2 anos e uma de 8), refazendo a cesta em memória com o mesmo código do
// estudo (src/cesta/montar.mjs) e as mesmas horas (src/dlh/motor.mjs). Só muda o insumo da alavanca; o salário, os
// impostos e o resto da cesta ficam como em data/basket.csv e data/wages.csv. Números de 2025; regra ou taxa de outra
// data entra como está, com a data na fonte (src/alavancas/fontes.csv).
import { beneficiosBR, salarioDoMes, ABONO_PIS } from "../salarios/impostos_br.mjs";
import { semanasDeTrabalhoMes } from "../salarios/ferias.mjs";
import fs from "node:fs";
import path from "node:path";
import { readObjects } from "../dlh/csv.mjs";
import { lerEntrada } from "../familias/cesta.mjs";
import { montarCesta } from "../cesta/montar.mjs";
import { calcularDlh } from "../dlh/motor.mjs";

// Parâmetros das alavancas, cada um com a fonte em src/alavancas/fontes.csv.
export const PARAMS = {
  jurosFaixa3: 7.5,        // % ao ano, Faixa 3 do Minha Casa, Minha Vida desde 17/12/2026 [br-mte-fgts-2026-12]
  tetoFaixa3: 400000,      // R$, valor máximo do imóvel da Faixa 3 [br-secom-mcmv-2026-04]
  rendaFaixa3: [5000, 9600], // R$ por mês, renda bruta da família na Faixa 3 [br-secom-mcmv-2026-04]
  tetoFaixas12: 290000,    // R$, o maior teto de imóvel das Faixas 1 e 2 (renda até R$ 5 mil) desde 17/12/2026 [br-mte-fgts-2026-12]
  jurosFundoCN: 2.6,       // % ao ano, fundo de habitação chinês, primeira casa [cn-hz-gjj-taxa-2025, insumo gongjijin_taxa]
  // Custo médio da obra por m² em dezembro de 2025, por estado [br-ibge-sinapi-2296].
  sinapi: { "BR-SP": 1989.49, "BR-RICO": 1811.64, "BR-MEDALTA": 2139.68, "BR-MED": 1989.49, "BR-POBRE": 1892.23, "BR-RURAL": 1681.23 },
  // O SINAPI é por m² construído (com parede, corredor e escada), e a norma do estudo é a área interna. A parte interna
  // de 75% é a que o estudo usa na China (PARTE_INTERNA_CN, src/cesta/contas.mjs); aqui entra como hipótese.
  parteInterna: 0.75,
  jornadaDe: 44, jornadaPara: 40, // horas por semana na lei, Emenda Constitucional 141/2026 [br-planalto-ec141]
};
const SEMANAS_MES = semanasDeTrabalhoMes("BR"); // sem as férias pagas (E135)
const CASO = { familia: "ref4", trabalhadores: "2" };

// As duas páginas usam o mesmo resultado; a conta roda uma vez por processo.
const feito = new Map();
export function calcular(root) {
  if (!feito.has(root)) feito.set(root, contar(root));
  return feito.get(root);
}

function contar(root) {
  const ler = (rel) => readObjects(fs.readFileSync(path.join(root, rel), "utf8").replace(/^\uFEFF/, ""));
  const entrada = lerEntrada(root), wages = ler("data/wages.csv"), publicado = ler("out/dlh.csv");
  const lugares = entrada.lugares.filter((l) => l.pais === "BR");
  const rais = new Map(ler("src/salarios/rais/rais2025_resumo.csv").map((r) => [r.lugar, salarioDoMes(Number(r.mediana_rem_media_mensal))]));
  const horasSemana = Number(entrada.observacoes.find((o) => o.indicador === "horas_efetivas" && o.pais === "BR" && o.lugar === "nacional").valor);

  // Refaz a cesta e as horas com `mudaObs` e `mudaIns` (cada uma devolve a linha trocada, ou null para manter).
  const rodar = (mudaObs = () => null, mudaIns = () => null) => {
    const { linhas } = montarCesta({ ...entrada, observacoes: entrada.observacoes.map((o) => mudaObs(o) || o), insumos: entrada.insumos.map((i) => mudaIns(i) || i) });
    const dlh = calcularDlh({ lugares: entrada.lugares, basket: linhas, wages });
    return { dlh, linhas };
  };
  const eBR = (o) => o.pais === "BR" && lugares.some((l) => l.lugar === o.lugar);
  const juros = (taxa) => (o) => (eBR(o) && o.indicador === "financiamento_habitacional" ? { ...o, valor: String(taxa) } : null);
  const casaACusto = (o) => (eBR(o) && o.indicador === "moradia" ? { ...o, valor: String(PARAMS.sinapi[o.lugar] / PARAMS.parteInterna), periodo: "2025-12" } : null);
  const onibusZero = (o) => (eBR(o) && o.indicador === "transporte" && o.valor ? { ...o, valor: "0" } : null);
  const onibusZeroIns = (i) => (i.codigo === "tarifa_viagem" && String(i.lugar).startsWith("BR") ? { ...i, valor: "0" } : null);
  const junta = (...fs) => (x) => fs.reduce((a, f) => f(a) || a, x);

  const cenarios = {
    base: rodar(),
    juros: rodar(juros(PARAMS.jurosFaixa3)),
    fundo: rodar(juros(PARAMS.jurosFundoCN)),
    custo: rodar(casaACusto),
    custoFundo: rodar(junta(casaACusto, juros(PARAMS.jurosFundoCN))),
    onibus: rodar(onibusZero, onibusZeroIns),
    pacote: rodar(junta(juros(PARAMS.jurosFaixa3), onibusZero), onibusZeroIns),
    pacoteCusto: rodar(junta(casaACusto, juros(PARAMS.jurosFaixa3), onibusZero), onibusZeroIns),
  };
  // Todas as combinações da parte interativa: ônibus de graça (0/1), casa pelo custo da obra (0/1) e juro (0 = o de hoje,
  // 1 = Faixa 3, 2 = fundo chinês). A creche pública é a diferença entre os cenários com e sem creche.
  const TAXAS = [null, PARAMS.jurosFaixa3, PARAMS.jurosFundoCN];
  const combos = {}, casaDe = {};
  for (const o of [0, 1]) for (const b of [0, 1]) for (const j of [0, 1, 2]) {
    const obs = junta(b ? casaACusto : () => null, TAXAS[j] == null ? () => null : juros(TAXAS[j]), o ? onibusZero : () => null);
    const r = rodar(obs, o ? onibusZeroIns : () => null);
    combos[`${o}${b}${j}`] = r.dlh;
    if (!o) casaDe[`${b}${j}`] = r;
  }
  const itensFamilia = ler("out/familias_cesta.csv").filter((r) => r.familia === "a2t2b1e1" && r.cenario === "com_creche" && ["", "aluguel"].includes(r.variante));
  const doCaso = (dlh, lugar, cenario, variante = "") => dlh.find((x) => x.recorte === lugar && x.familia === CASO.familia && x.trabalhadores === CASO.trabalhadores && x.cenario === cenario && x.variante === variante);
  const caso = (c, lugar, cenario) => {
    const r = cenarios[c].dlh.find((x) => x.recorte === lugar && x.familia === CASO.familia && x.trabalhadores === CASO.trabalhadores && x.cenario === cenario && x.variante === "");
    return { horas: Number(r.dlh_horas), pct: Number(r.comprometimento_pct), renda: Number(r.renda_familia), horasMes: Number(r.horas_mes) };
  };
  // A base refeita precisa sair igual ao publicado; senão o efeito de cada alavanca não vale.
  for (const l of lugares) for (const cen of ["sem_creche", "com_creche"]) {
    const p = publicado.find((x) => x.recorte === l.lugar && x.familia === CASO.familia && x.trabalhadores === CASO.trabalhadores && x.cenario === cen && x.variante === "");
    const b = caso("base", l.lugar, cen);
    if (Math.abs(b.horas - Number(p.dlh_horas)) > 0.005) throw new Error(`${l.lugar}/${cen}: base refeita ${b.horas} difere de out/dlh.csv ${p.dlh_horas}`);
  }

  const linhaMoradia = (c, lugar) => cenarios[c].linhas.find((r) => r.recorte === lugar && r.familia === "ref4" && r.item === "moradia" && !r.variante && /^Prestação/.test(r.requisito));
  const precoCasa = (c, lugar) => Number(/preço do imóvel (\d+)/.exec(linhaMoradia(c, lugar).limites)[1]);
  const primeira = (c, lugar) => Number(/primeira prestação ([\d.]+)/.exec(linhaMoradia(c, lugar).limites)[1]);
  const jurosHoje = Number(entrada.observacoes.find((o) => o.indicador === "financiamento_habitacional" && o.pais === "BR").valor);
  const entradaPct = Number(/entrada de (\d+)%/.exec(linhaMoradia("base", "BR-MEDALTA").requisito)[1]);
  const areaM2 = Number(entrada.observacoes.length && cenarios.base.linhas.find((r) => r.recorte === "BR-MEDALTA" && r.familia === "ref4" && r.item === "moradia" && r.variante === "aluguel").quantidade);
  const itens = (lugar, nomes) => cenarios.base.linhas.filter((r) => r.recorte === lugar && r.familia === "ref4" && !r.variante && nomes.includes(r.item)).reduce((t, r) => t + Number(r.custo_mensal), 0);
  const horasCN = Number(entrada.observacoes.find((o) => o.indicador === "horas_efetivas" && o.pais === "CN" && o.lugar === "nacional").valor);
  const fatorJornada = PARAMS.jornadaPara / PARAMS.jornadaDe;

  const out = {};
  for (const { lugar, nome } of lugares) {
    const com = caso("base", lugar, "com_creche"), sem = caso("base", lugar, "sem_creche");
    const d = (c, cen = "com_creche") => { const x = caso(c, lugar, cen); return { horas: x.horas, pct: x.pct, menos: com.horas - x.horas }; };
    const rendaBruta = 2 * rais.get(lugar);
    const casa = precoCasa("base", lugar), obra = precoCasa("custo", lugar);
    const pac = caso("pacote", lugar, "sem_creche"), pacC = caso("pacoteCusto", lugar, "sem_creche");
    // Horas de cada parte da cesta (com creche paga); a moradia já sem a parte que o FGTS paga. A soma tem de dar o total.
    const b0 = doCaso(cenarios.base.dlh, lugar, "com_creche"), hora = Number(b0.salario_hora_liquido);
    const partes = Object.fromEntries(itensFamilia.filter((r) => r.lugar === lugar && !r.variante).map((r) => [r.item, (Number(r.custo_mensal) - (r.item === "moradia" ? Number(b0.abatimento_fundo) : 0)) / hora]));
    const soma = Object.values(partes).reduce((t, x) => t + x, 0);
    if (Math.abs(soma - com.horas) > 0.05) throw new Error(`${lugar}: as partes somam ${soma}, e o total é ${com.horas}`);
    const partesAluguel = Object.fromEntries(itensFamilia.filter((r) => r.lugar === lugar && r.variante === "aluguel").map((r) => [r.item, Number(r.custo_mensal) / hora]));
    const tabCombos = {};
    for (const [k, dlh] of Object.entries(combos)) for (const c of [0, 1]) {
      const r = doCaso(dlh, lugar, c ? "sem_creche" : "com_creche");
      tabCombos[`${c}${k}`] = { h: Number(r.dlh_horas), p: Number(r.comprometimento_pct) };
    }
    // Quem aluga (a variante `aluguel` do estudo): o preço da obra e o juro não entram; creche e ônibus, sim.
    const aluguel = {};
    for (const o of [0, 1]) for (const c of [0, 1]) {
      const r = doCaso(combos[`${o}00`], lugar, c ? "sem_creche" : "com_creche", "aluguel");
      aluguel[`${c}${o}`] = { h: Number(r.dlh_horas), p: Number(r.comprometimento_pct) };
      const pub = publicado.find((x) => x.recorte === lugar && x.familia === CASO.familia && x.trabalhadores === CASO.trabalhadores && x.cenario === (c ? "sem_creche" : "com_creche") && x.variante === "aluguel");
      if (!o && Math.abs(aluguel[`${c}0`].h - Number(pub.dlh_horas)) > 0.005) throw new Error(`${lugar}: aluguel ${aluguel[`${c}0`].h} difere de out/dlh.csv ${pub.dlh_horas}`);
    }
    if (Math.abs(Object.values(partesAluguel).reduce((t, x) => t + x, 0) - aluguel["00"].h) > 0.05) throw new Error(`${lugar}: as partes de quem aluga não somam ${aluguel["00"].h}`);
    // As linhas de quem aluga: o anúncio e, com ele, condomínio e IPTU, os mesmos da casa comprada (E123).
    const linhasAluguel = cenarios.base.linhas.filter((r) => r.recorte === lugar && r.familia === "ref4" && r.item === "moradia" && r.variante === "aluguel");
    if (linhasAluguel.length !== 2 || !/^Aluguel de/.test(linhasAluguel[0].requisito) || !/^Condomínio e IPTU de quem aluga/.test(linhasAluguel[1].requisito)) throw new Error(`${lugar}: o aluguel não é mais o anúncio e os encargos; reler a página`);
    out[lugar] = {
      // O que a casa comprada custa por mês e quanto o FGTS paga dela, por preço da casa e juro (a página das cidades refaz a conta com isto).
      casaCombos: Object.fromEntries(Object.entries(casaDe).map(([k, r]) => [k, [
        r.linhas.filter((x) => x.recorte === lugar && x.familia === "ref4" && x.item === "moradia" && !x.variante).reduce((t, x) => t + Number(x.custo_mensal), 0),
        Number(doCaso(r.dlh, lugar, "com_creche").abatimento_fundo)]])),
      partes, partesAluguel, combos: tabCombos, aluguel, linhasAluguel, aluguelMes: Number(linhasAluguel[0].custo_mensal), encargosMes: Number(linhasAluguel[1].custo_mensal),
      linhas: cenarios.base.linhas.filter((r) => r.recorte === lugar && r.familia === "ref4" && !r.variante && (!r.trabalhadores || r.trabalhadores === CASO.trabalhadores)),
      salario: ler("data/wages.csv").find((r) => r.recorte === lugar && r.grupo === "referencia" && r.familia === "ref4" && r.trabalhadores === CASO.trabalhadores && !r.variante),
      custoTotal: Number(b0.custo_mensal), fgtsMes: Number(b0.abatimento_fundo), fgtsHoras: Number(b0.abatimento_fundo) / hora,
      nome, trabalhadas: 2 * com.horasMes, comCreche: com, semCreche: sem,
      creche: { horas: sem.horas, pct: sem.pct, menos: com.horas - sem.horas },
      onibus: d("onibus"), juros: d("juros"), fundo: d("fundo"), custo: d("custo"), custoFundo: d("custoFundo"),
      pacote: { horas: pac.horas, pct: pac.pct, menos: com.horas - pac.horas },
      pacoteCusto: { horas: pacC.horas, pct: pacC.pct, menos: com.horas - pacC.horas },
      jornada: { horasSemana, nova: horasSemana * fatorJornada, livresCasal: 2 * horasSemana * (1 - fatorJornada) * SEMANAS_MES, horasNecessarias: com.horas * fatorJornada },
      aumento: { comCreche: com.pct - 100, pacote: pac.pct - 100, pacoteCusto: pacC.pct - 100 },
      casa, obra, parteObra: 100 * obra / casa, rendaBruta, faixa3: rendaBruta > PARAMS.rendaFaixa3[0] && rendaBruta <= PARAMS.rendaFaixa3[1],
      cabeNoPrograma: rendaBruta <= PARAMS.rendaFaixa3[0] ? casa <= PARAMS.tetoFaixas12 : rendaBruta <= PARAMS.rendaFaixa3[1] && casa <= PARAMS.tetoFaixa3,
      equivaleAumento: 100 * (com.horas / pacC.horas - 1),
      prestacao1: { hoje: primeira("base", lugar), juros: primeira("juros", lugar), obra: primeira("pacoteCusto", lugar) },
      entrada: { hoje: casa * entradaPct / 100, obra: obra * entradaPct / 100 }, roupaLazer: itens(lugar, ["outros", "lazer"]),
    };
  }
  return { lugares: out, horasSemana, horasCN, jurosHoje, entradaPct, areaM2 };
}

// O abono do PIS está na conta (E139), e nem todo mundo recebe: quanto as horas e a parte da renda crescem para o casal sem ele (E143).
export function foraDoAbono(P) {
  const liq = Number(P.salario.salario_mensal_liquido), ganha = P.rendaBruta / 2, b = beneficiosBR(ganha, 2);
  if (!(b.abono > 0) || b.salarioFamilia || !(ABONO_PIS.limite - ganha < 200)) throw new Error("alavancas: Palhoça devia receber só o abono do PIS e ficar perto do limite dele; reescreva o quadro do abono em src/alavancas/historia.mjs e em src/alavancas/pagina.mjs e ajuste esta trava");
  return { fator: liq / (liq - b.abono / 12), ganha, valor: ABONO_PIS.valor, limite: ABONO_PIS.limite };
}
