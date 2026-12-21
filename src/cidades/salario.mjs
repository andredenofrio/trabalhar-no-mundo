// O salário que a pessoa escreve na página das horas e o salário a partir do qual a conta fecha (E144). A página leva as mesmas
// funções de imposto do estudo (`textoDoMotor` copia os módulos de src/salarios) e refaz com elas tudo o que muda com o salário:
// imposto e contribuições, os benefícios de quem ganha pouco (E139), o vale-transporte (até 6% do salário) e a parte da prestação
// que o FGTS e o fundo chinês pagam (E55). Preços, casa e horas não mudam. `comSalario` e `queFecha` rodam no gerador e no
// navegador; src/cidades/dados.mjs confere que, com o salário do estudo, elas dão os números do estudo.
import fs from "node:fs";
import path from "node:path";
import { FUNDO } from "../dlh/motor.mjs";
import { VT_TETO, FATOR_13_FERIAS } from "../cesta/contas.mjs";
import { FERIAS } from "../salarios/ferias.mjs";

// `w`: salário por mês de cada adulto, antes dos descontos; no Brasil, o da carteira. Devolve a versão da conta (hora, renda, fundo e
// partes) da casa `m` (0 financiada, 1 alugada, 2 sem prestação) de `l`, para `g` "f" (casal com 2 filhos) ou "a" (adulto sozinho).
// Na China, o depósito no fundo para no piso e no teto da base dele, como o desconto do trabalhador (E146).
export function comSalario(M, l, g, m, w) {
  var so = g === "a", n = so ? 1 : 2, v = l[(so ? "s" : "") + ["c", "a", "d"][m]], casa = { adultos: n, trabalhadores: n, filhos: so ? 0 : 2 };
  if (!v) return null;
  var out = { hora: 0, renda: 0, fundo: 0, partes: Object.assign({}, v.partes) }, bruto = w, ano, r;
  if (l.pais === "BR") {
    ano = M.BR.casoBRCasa(w, casa).liquido;
    bruto = w * M.FATOR13;
    out.partes.onibus = n * l.vt.ano * Math.min(l.vt.passagem, M.VT * w);
  } else if (l.pais === "CN") {
    r = M.CN.casoCNCasa(l.id, w, casa, ["", "aluguel", "quitada"][m], true);
    ano = r.bruto - r.contribuicoes - r.imposto;
  } else {
    var u = l.eua[g], juros = m ? 0 : u.juros, a = 12 * w, ws = so ? [a] : [a, a], sit = M.US.situacaoUS(casa), agi = a * n - u.premio;
    var est = { "US-NY": function () { return M.UF.novaYork(agi, sit, so ? 0 : 1, so ? 0 : 1, ws, juros); }, "US-RICO": function () { return M.UF.minnesota(agi, sit, casa.filhos, juros); }, "US-RURAL": function () { return M.UF.indiana(agi, sit, casa.filhos, m === 1 ? 3000 : 0); }, "US-MEDALTA": function () { return M.UF.pennsylvania(agi, sit, casa.filhos, ws); } }[l.id];
    est = est ? est() : M.UF.texas();
    var fed = M.US.federalUSCasa(a, casa, { juros: juros, salt: est.imposto + (m === 1 ? 0 : u.predial), premios: [u.premio] });
    if (fed.eitc > 0 && l.id === "US-NY") throw new Error("Nova York: crédito da renda do trabalho sem a regra do estado");
    ano = a * n - fed.contribuicoes - fed.imposto - est.contribuicoes - est.imposto + fed.reembolsavel + est.transferencia + fed.eitc * (l.id === "US-RURAL" || l.id === "US-MEDALTA" ? 1.1 : 1);
  }
  out.renda = ano / 12;
  out.hora = out.renda / (n * l.trab / 2);
  var f = M.FUNDO[l.pais], base = l.pais === "CN" && M.CN.LUGARES_CN[l.id].baseFundo;
  if (base) bruto = Math.min(Math.max(w, base[0]), base[1]);
  if (f && !m) {
    var dono = l[so ? "sd" : "d"].partes.casa, paga = function (mor) { return Math.min(f.tetoDaPrestacao * (mor - dono), f.aliquota * bruto * n); };
    out.fundo = paga(v.partes.casa);
    if (v.casa) { out.casa = {}; for (var k in v.casa) out.casa[k] = [v.casa[k][0], paga(v.casa[k][0])]; }
  }
  return out;
}

// O salário a partir do qual a renda da casa sempre paga o básico, dentro da faixa que a conta aceita. Um salário menor pode fechar
// também, pelos benefícios que acabam num limite; a tela avisa quando é assim (E146). Desce do teto até achar o
// primeiro salário que não fecha e afina entre os dois. No Brasil, olha também logo acima do limite dos benefícios, onde a renda cai.
export function queFecha(M, conta, l, est, faixa) {
  var so = est.g === "a", chave = (so ? "s" : "") + ["c", "a", "d"][est.m], de = faixa[0], ate = faixa[1], q = Math.pow(ate / de, 1 / 160), ws = [], i;
  function sobra(w) { var y = { trab: l.trab }; y[chave] = comSalario(M, l, est.g, est.m, w); var r = conta(y, est); return r.renda - r.custo; }
  for (i = 0; i <= 160; i++) ws.push(de * Math.pow(q, i));
  if (l.pais === "BR") ws = ws.concat(M.CORTES).sort(function (x, y) { return x - y; });
  if (sobra(ate) < 0) return null;
  for (i = ws.length - 1; i >= 0 && sobra(ws[i]) >= 0; i--);
  if (i < 0) return de;
  var a = ws[i], b = ws[i + 1] || ate, meio;
  for (i = 0; i < 40; i++) { meio = (a + b) / 2; if (sobra(meio) < 0) a = meio; else b = meio; }
  return b;
}

// A faixa de salário que a conta aceita, por mês. EUA: até US$ 10 mil, onde param as regras levantadas (em Minnesota, a dedução
// padrão muda com renda de US$ 238.950); Nova York começa onde acaba o crédito federal da renda do trabalho, porque o do estado não
// foi levantado. Hengshui: até o teto da base do fundo; o da seguridade não tem fonte.
export function faixaDe(id, g) {
  if (id.startsWith("BR")) return [300, 100000];
  if (id.startsWith("CN")) return [2000, id === "CN-POBRE" ? 20900 : 100000];
  return [id === "US-NY" ? (g === "a" ? 1800 : 3000) : 1000, 10000];
}

// Os módulos de imposto como texto para a página: sem import, sem export e sem comentário, cada um no seu escopo.
export function textoDoMotor(root) {
  const modulo = (f, nomes, antes = "") => {
    const txt = fs.readFileSync(path.join(root, "src/salarios", f), "utf8").replace(/\r\n/g, "\n").replace(/^import .*\n/gm, "").replace(/^export const FONTES_.*\n/gm, "").replace(/^export /gm, "").replace(/^\s*\/\/.*\n/gm, "").replace(/\s\/\/ .*$/gm, "").replace(/\n{2,}/g, "\n");
    if (/\bimport\b|\bexport\b/.test(txt)) throw new Error(`salario: sobrou import ou export em ${f}`);
    return `(function(){${antes}\n${txt.trim()}\nreturn{${nomes.join(",")}}})()`;
  };
  const br = fs.readFileSync(path.join(root, "src/salarios/impostos_br.mjs"), "utf8"), corte = (nome) => Number(new RegExp(`${nome} = \\{[^}]*limite: ([\\d.]+)`).exec(br)[1]) + 0.01;
  return `var MOTOR=(function(){var US=${modulo("impostos_us.mjs", ["progressivo", "federalUSCasa", "situacaoUS"])};
return{US:US,BR:${modulo("impostos_br.mjs", ["casoBRCasa", "beneficiosBR"], `const FERIAS=${JSON.stringify({ BR: { comDireito: FERIAS.BR.comDireito } })};`)},CN:${modulo("impostos_cn.mjs", ["casoCNCasa", "LUGARES_CN"])},UF:${modulo("impostos_us_estados.mjs", ["novaYork", "minnesota", "indiana", "texas", "pennsylvania"], "const progressivo=US.progressivo;")},FUNDO:${JSON.stringify(FUNDO)},VT:${VT_TETO},FATOR13:${FATOR_13_FERIAS},CORTES:${JSON.stringify([corte("SALARIO_FAMILIA"), corte("ABONO_PIS")])}}})();
${comSalario.toString()}
${queFecha.toString()}`;
}
// O mesmo texto que vai para a página, rodado aqui: o gerador e os testes conferem o que o navegador vai rodar.
export function motorDaPagina(root) {
  return new Function(`${textoDoMotor(root)};return{MOTOR:MOTOR,comSalario:comSalario,queFecha:queFecha}`)();
}
