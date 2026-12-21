// A conta de uma casa numa cidade, em horas de trabalho por mês somadas de quem trabalha nela. É a mesma função no gerador,
// que a confere com o motor do estudo, e no navegador (o gerador copia o texto dela para a página).
// `est`: g "f" família de 4 com dois salários, "a" adulto sozinho; m 0 casa comprada, 1 alugada, 2 sem prestação (E128); c 0 creche paga, 1 pública;
// o 0 ônibus pago, 1 de graça; b 0 preço de hoje, 1 custo da obra; j 0 juro de hoje, 1 Faixa 3 (7,5%), 2 fundo chinês (2,6%).
// Cada versão da casa traz as partes, o valor da hora e a renda: c comprada, a alugada, d sem prestação; com s, adulto sozinho.
// b e j só existem na casa comprada da família, no Brasil. Devolve null quando não há dado (aluguel em 5 cidades da China).
export function conta(l, est) {
  var so = est.g === "a", v = l[(so ? "s" : "") + ["c", "a", "d"][est.m]], trab = so ? l.trab / 2 : l.trab;
  if (!v) return null;
  var p = v.partes, casa = p.casa, fundo = v.fundo;
  if (!est.m && v.casa && (est.b || est.j)) { var k = v.casa["" + (est.b || 0) + (est.j || 0)]; casa = k[0]; fundo = k[1]; }
  var d = { casa: casa - fundo, outros: p.outros, lazer: p.lazer, comida: p.comida, creche: est.c ? 0 : p.creche, contas: p.contas, onibus: est.o ? 0 : p.onibus, saude: p.saude, escola: p.escola };
  d.reserva = 0.05 * (casa + d.outros + d.lazer + d.comida + d.creche + d.contas + d.onibus + d.saude + d.escola);
  var h = {}, total = 0, custo = 0;
  for (var i in d) { h[i] = d[i] / v.hora; total += h[i]; custo += d[i]; }
  return { dinheiro: d, horas: h, total: total, custo: custo, hora: v.hora, renda: v.renda, trab: trab, quem: so ? 1 : 2, pct: 100 * custo / v.renda };
}
