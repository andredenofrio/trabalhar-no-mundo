// A página das cidades no navegador (E127): um caminho só, a partir da pergunta "quantas horas eu preciso trabalhar para ter
// uma vida digna?". Primeiro as 18 cidades em barras; tocar numa abre as partes da conta; dentro dela, as mudanças e a
// comparação com outra cidade; no fim, a tabela e a história de Palhoça. CIDADES, TIPOS, ITENS, TEXTOS, MORADIA, as funções conta,
// comSalario e queFecha e as de imposto (MOTOR) vêm do gerador (src/cidades/pagina.mjs). As horas são de cada adulto que trabalha.
(function () {
  var PAIS = { BR: "Brasil", CN: "China", US: "Estados Unidos" }, COR = { BR: "var(--br)", CN: "var(--cn)", US: "var(--us)" }, MOEDA = { BR: "R$ ", CN: "CN¥ ", US: "US$ " };
  var ORD = { BR: 0, CN: 1, US: 2 }, NOMETIPO = {}, POR = {};
  TIPOS.forEach(function (t) { NOMETIPO[t[0]] = t[1]; });
  CIDADES.forEach(function (c, i) { POR[c.id] = c; c.ordem = i; });
  function novo() { return { c: 0, o: 0, b: 0, j: 0 }; }
  // Quem mora e a casa (1 alugada, 0 comprada, 2 sem prestação): valem para a página inteira.
  var base = { g: "f", m: 1 }, PAGA = { 1: "casa alugada", 0: "casa comprada com financiamento" };
  var aberta = null, par = null;                     // a cidade aberta e a que entra na comparação
  var muda = { a: novo(), b: novo() }, verSe = null, verTodas = false;   // verSe e avAberto nulos: abertos na tela larga, fechados na estreita
  var ordem = { chave: null, dir: "asc" };
  var meu = {}, caiu = {}, fechaDe = {};                        // o salário que a pessoa escreveu, por cidade (E144): só na memória da página

  function $(id) { return document.getElementById(id); }
  function todos(q, f, em) { [].forEach.call((em || document).querySelectorAll(q), f); }
  function n0(x) { return Math.round(x).toLocaleString("pt-BR"); }
  function n1(x) { return x.toLocaleString("pt-BR", { minimumFractionDigits: 1, maximumFractionDigits: 1 }); }
  // Menos de meia hora não vira "0": parece que faltou o dado.
  function pouco(v) { return v > 0 && v < 0.5; }
  function pc(x) { return n0(Math.round(x * 100) / 100); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function din(l, x, c) { return MOEDA[l.pais] + x.toLocaleString("pt-BR", { minimumFractionDigits: c || 0, maximumFractionDigits: c || 0 }); }
  function bandeira(p) { return '<svg class="flag" role="img" aria-label="' + PAIS[p] + '"><use href="#f-' + p + '"/></svg>'; }
  function botaoI(k, que, rotulo, lado, id) { return '<button type="button" class="i"' + (id ? ' id="' + id + '"' : "") + ' data-i="' + k + '" data-que="' + que + '"' + (lado ? ' data-lado="' + lado + '"' : "") + ' aria-label="' + esc(rotulo) + '">i</button>'; }

  // ---------- a conta ----------
  function semAluguel(l) { return !(base.g === "a" ? l.sa : l.a); }
  // Onde não há dado de aluguel, a cidade entra com a casa comprada, e a tela avisa.
  function casaDe(l) { return base.m === 1 && semAluguel(l) ? 0 : base.m; }
  function trocada(l) { return casaDe(l) !== base.m; }
  // A história de Palhoça trata do preço e do juro da casa: tem só alugada e comprada.
  function marcaHist() {
    var m = base.m === 2 ? 1 : base.m;
    todos(".hist .modo input", function (r) { r.checked = r.value === String(m); });
    $("h-nota").hidden = base.m !== 2;
  }
  function vale(l, k) {
    if (k === "c") return base.g === "f";
    if (k === "o") return !l.carro;
    return l.pais === "BR" && base.g === "f" && !casaDe(l);
  }
  function estado(l, e) {
    var x = { g: base.g, m: casaDe(l), c: 0, o: 0, b: 0, j: 0 };
    if (e) ["c", "o", "b", "j"].forEach(function (k) { if (vale(l, k)) x[k] = e[k]; });
    return x;
  }
  // A conta com o salário que a pessoa escreveu naquela cidade; sem ele, a do estudo.
  function contaDe(l, x) {
    if (!meu[l.id]) return conta(l, x);
    var y = { trab: l.trab };
    y[(x.g === "a" ? "s" : "") + ["c", "a", "d"][x.m]] = comSalario(MOTOR, l, x.g, x.m, meu[l.id]);
    return conta(y, x);
  }
  // O salário a partir do qual a conta fecha, arredondado para cima de 10 em 10.
  function fecha(l, e) {
    var x = estado(l, e), k = [l.id, x.g, x.m, x.c, x.o, x.b, x.j].join();
    if (!(k in fechaDe)) { var w = queFecha(MOTOR, conta, l, x, l.faixa[x.g]); fechaDe[k] = w && Math.ceil(w / 10 - 1e-6) * 10; }
    return fechaDe[k];
  }
  function faz(l, e, doEstudo) {
    var x = estado(l, e), r = doEstudo ? conta(l, x) : contaDe(l, x);
    r.cada = r.total / r.quem;                       // horas de cada adulto que trabalha
    r.jornada = r.trab / r.quem;
    r.est = x;
    return r;
  }
  // A casa vem quase toda de outra cidade (Itacoatiara, Bom Jardim e, no aluguel, Capivari): a lista e a linha da casa dizem.
  function casaDeFora(l) { var o = origem(l, "casa"); return o && o.e >= 50 && o.o.length ? o.o[0] : ""; }
  function etiqueta(l) {
    if (trocada(l)) return "casa financiada";
    var de = casaDeFora(l);
    return de ? (casaDe(l) === 2 ? "taxa do prédio de " : ["preço de ", "aluguel de "][casaDe(l)]) + de : "";
  }
  function nomeItem(k) { return ITENS[k][0]; }
  function daFamilia(k) { return k === "creche" || k === "escola"; }
  function falta(r) { return Math.round(r.cada) - Math.round(r.jornada); }
  function ligadas(l, e) { return ["c", "o", "b", "j"].filter(function (k) { return vale(l, k) && e[k]; }).length; }
  function lado(x) {
    var l = POR[x === "a" ? aberta : par];
    return { x: x, l: l, e: muda[x], cor: x === "b" && l.pais === POR[aberta].pais ? "var(--par)" : COR[l.pais] };
  }

  // ---------- nível 1: quantas horas, em cada cidade ----------
  // Na tela larga, a lista fica à esquerda, e a conta da cidade aberta ocupa o resto; na estreita, a conta abre dentro da lista.
  var largo = window.matchMedia("(min-width:1000px)");
  largo.addEventListener("change", function () { lista(); });
  function lista() {
    guarda();
    // A ordem é a do salário de cada cidade: escrever outro muda a barra, não o lugar dela.
    var rs = CIDADES.map(function (l) { return { l: l, r: faz(l), o: faz(l, null, true).cada }; }).sort(function (x, y) { return y.o - x.o; });
    // A escala cobre a maior barra e a maior jornada: a linha tracejada fica sempre dentro da tela.
    var mx = 1.02 * Math.max.apply(null, rs.map(function (x) { return Math.max(x.r.cada, x.r.jornada); }));
    $("base").textContent = base.g === "f" ? "Horas por mês de cada adulto, numa família de 4 com dois salários. Elas pagam " + (base.m === 2 ? "comida, saúde, creche, ônibus, contas, roupa, lazer e os custos de uma casa sem prestação" : PAGA[base.m] + ", comida, saúde, creche, ônibus, contas, roupa e lazer") + ", com o salário de cada cidade." : "Horas por mês de um adulto que mora só. Elas pagam " + (base.m === 2 ? "comida, saúde, ônibus, contas, roupa, lazer e os custos de uma casa sem prestação" : PAGA[base.m] + ", comida, saúde, ônibus, contas, roupa e lazer") + ", com o salário de cada cidade.";
    var seus = Object.keys(meu).map(function (id) { return POR[id].nome; });
    if (seus.length) $("base").textContent += " Em " + lista2(seus) + ", com o salário que você escreveu.";
    var fora = "";
    $("lista").innerHTML = rs.map(function (x) {
      var l = x.l, on = l.id === aberta, h = x.r, r = on ? faz(l, muda.a) : h, f = falta(r), tag = [etiqueta(l), meu[l.id] ? "salário de " + din(l, meu[l.id]) : ""].filter(Boolean).join(", ");
      return '<li class="l' + (on ? " on" : "") + '" style="--k:' + COR[l.pais] + '"><h2><button type="button" class="l-b" id="l-' + l.id + '" data-cidade="' + l.id + '" aria-expanded="' + on + '" aria-controls="d-' + l.id + '">' +
        '<span class="l-t">' + bandeira(l.pais) + "<b>" + esc(l.nome) + "</b>" + (tag ? '<span class="tag">' + esc(tag) + "</span>" : "") + '<span class="l-h"><b>' + n0(r.cada) + "</b> horas</span></span>" +
        '<span class="barra" aria-hidden="true"><span class="era" style="width:' + (h.cada / mx * 100).toFixed(2) + '%"></span><span class="eh" style="width:' + (r.cada / mx * 100).toFixed(2) + '%"></span><span class="jor" style="left:' + (r.jornada / mx * 100).toFixed(2) + '%"></span></span>' +
        '<span class="so-leitor">' + (f > 0 ? "Faltam " + n0(f) : "Sobram " + n0(-f)) + " horas para a jornada de " + n0(r.jornada) + ".</span></button></h2>" + (on && largo.matches ? '<button type="button" class="pula" data-pula>Ir para a conta de ' + esc(l.nome) + "</button>" : "") +
        dentro(l, h, r, on) + "</li>";
    }).join("");
    function dentro(l, h, r, on) {
      var conta = '<div class="d" id="d-' + l.id + '"' + (on ? "" : " hidden") + ">" + (on ? detalhe(l, h, r) : "") + "</div>";
      if (!on || !largo.matches) return conta;
      fora = '<div class="pn-t"><h2>' + bandeira(l.pais) + " " + esc(l.nome) + "</h2>" + campo(lado("a")) + '<span class="l-h"><b>' + n0(r.cada) + "</b> horas por mês" + (r.quem === 2 ? "<br>de cada adulto" : "") + "</span></div>" + conta;
      return "";
    }
    $("painel").innerHTML = fora;
    $("painel").hidden = !fora;
    $("palco").classList.toggle("aberto", !!fora);
    tabela();
  }

  // Onde a conta inclui o abono do PIS ou o salário-família (E139), quantas horas dá para quem não recebe (E143).
  function lista2(xs) { return xs.join(", ").replace(/, ([^,]*)$/, " e $1"); }
  function benef(l) {
    if (!meu[l.id]) return { extra: l.sal.extra[base.g], mes: l.sal.ben[base.g] };
    var b = l.pais === "BR" ? MOTOR.BR.beneficiosBR(meu[l.id], base.g === "f" ? 2 : 0) : { salarioFamilia: 0, abono: 0 };
    return { extra: [b.salarioFamilia ? "o salário-família" : "", b.abono ? "o abono do PIS" : ""].filter(Boolean), mes: (b.salarioFamilia + b.abono) / 12 };
  }
  function semBeneficio(l, r) { var b = benef(l).mes, mao = r.renda / r.quem; return b ? r.cada * mao / (mao - b) : 0; }
  function notaBeneficio(l, r) {
    var h = semBeneficio(l, r);
    return h ? "A conta de " + esc(l.nome) + " inclui " + lista2(benef(l).extra) + ". Quem não recebe precisa de <b>" + n0(h) + " horas</b>, não " + n0(r.cada) + "." : "";
  }

  // ---------- o salário da conta, que a pessoa pode trocar, e o que faz a conta fechar (E144) ----------
  var CHEIO = { BR: "na carteira", CN: "antes dos descontos", US: "antes dos descontos" };
  function campo(x) {
    var l = x.l, w = meu[l.id], usa = w || l.sal.mes, f = fecha(l, x.e), q = ligadas(l, x.e), em = par ? " em " + esc(l.nome) : "", cada = base.g === "f", falta = f - Math.round(usa), fx = l.faixa[base.g];
    return '<form class="sal" data-cid="' + l.id + '" novalidate><div class="sal-a"><span class="sal-t"><label for="sal-' + x.x + '">Salário' + (cada ? " de cada adulto" : "") + em + "</label>" + botaoI("salario", "item", "De quem é este salário e quanto dele cai na mão", x.x, "i-sal-" + x.x) + "</span>" +
      '<span class="sal-l"><span class="sal-c"><span aria-hidden="true">' + MOEDA[l.pais].trim() + '</span><input type="text" id="sal-' + x.x + '" value="' + din(l, usa, usa % 1 && w ? 2 : 0).slice(MOEDA[l.pais].length) + '" inputmode="decimal" enterkeyhint="go" autocomplete="off" spellcheck="false" aria-describedby="sal-d-' + x.x + '"></span><button type="submit" class="bt mini" id="ok-' + x.x + '">Refazer a conta</button></span>' +
      '<p class="sal-d" id="sal-d-' + x.x + '">' + (caiu[l.id] ? "O salário que você escreveu não serve para " + (cada ? "a família" : "quem mora só") + " aqui: a conta vai de " + din(l, fx[0]) + " a " + din(l, fx[1]) + ". Voltou o da cidade." : w ? "Por mês, " + CHEIO[l.pais] + '. É o que você escreveu, com preços e impostos de 2025. <button type="button" class="elo" id="volta-' + x.x + '" data-volta="' + x.x + '">Voltar ao da cidade, ' + din(l, l.sal.mes) + "</button>" : "Por mês, " + CHEIO[l.pais] + ". É " + (l.pais === "CN" ? "a média" : "o do meio") + " em " + esc(l.nome) + ". " + (x.x === "a" ? "<b>Quer fazer as contas com outro salário?</b> Troque o número; preços e impostos seguem os de 2025." : "Aqui também dá para trocar.")) + "</p></div>" +
      '<div class="sal-f"><span class="sal-t">' + (q ? "Com as mudanças, a conta fecha " : "A conta fecha ") + (f > fx[0] ? "a partir de" : "até com") + botaoI("fecha", "texto", "O que é o salário que fecha a conta", "", "i-fecha-" + x.x) + '</span><span class="sal-l"><b class="sal-n">' + din(l, f) + "</b>" + (falta ? '<button type="button" class="bt mini" id="usa-' + x.x + '" data-usa="' + x.x + '">Usar este salário</button>' : "") + "</span>" +
      '<p class="sal-d">' + (falta > 0 ? recado(l, x.e, usa, f, falta, cada) : falta < 0 ? "O salário " + (w ? "que você escreveu" : "da cidade") + " passa " + din(l, -falta) + " disso." : "É o salário que está na conta.") + "</p></div></form>";
  }
  // Logo abaixo de um limite, o abono do PIS ou o salário-família pode fechar a conta que, logo acima, volta a não fechar (E146).
  function fechaCom(l, e, w) {
    var x = estado(l, e), y = { trab: l.trab }, r;
    y[(x.g === "a" ? "s" : "") + ["c", "a", "d"][x.m]] = comSalario(MOTOR, l, x.g, x.m, w);
    r = conta(y, x);
    return r.renda >= r.custo;
  }
  function recado(l, e, w, f, falta, cada) {
    var r = faz(l, e), c;
    if (!fechaCom(l, e, w)) return "Faltam " + (Math.round(r.cada) <= Math.round(r.jornada) ? "só " : "") + din(l, falta) + " por mês" + (cada ? " para cada adulto" : "") + ".";
    c = l.pais === "BR" ? MOTOR.CORTES.filter(function (c) { return c > w && !fechaCom(l, e, c); })[0] : 0;
    return "Com este salário, a conta já fecha" + (c ? ", por causa d" + (c < 2000 ? "o salário-família" : "o abono do PIS") + ". Acima de " + din(l, Math.floor(c)) + ", ele acaba, e a conta só volta a fechar em " + din(l, f) + "." : ".");
  }
  // Depois do toque, o foco vai para o campo na tela larga; na estreita, para o botão, que não abre o teclado do celular.
  function foco(x) { return (largo.matches ? "sal-" : "ok-") + x; }
  function valor(t) {
    t = String(t).replace(/[^\d.,]/g, "");
    if (t.indexOf(",") >= 0) t = t.replace(/\./g, "").replace(",", ".");
    else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
    return t && isFinite(t) ? Number(t) : NaN;
  }
  // Guarda o salário escrito; devolve o aviso quando ele não serve.
  function escreve(l, t) {
    var w = valor(t), f = l.faixa[base.g];
    if (!(w >= f[0] && w <= f[1])) return "Escreva um salário por mês entre " + din(l, f[0]) + " e " + din(l, f[1]) + "." + (l.pais === "US" ? " Fora disso, entram regras de imposto que o estudo não levantou." : "");
    delete caiu[l.id];
    if (Math.round(w) === Math.round(l.sal.mes)) delete meu[l.id]; else meu[l.id] = w;
    return "";
  }
  // O que foi escrito e ainda não entrou na conta entra antes de a tela ser refeita.
  function guarda() { todos("form.sal input", function (i) { if (i.value !== i.defaultValue) escreve(POR[i.form.dataset.cid], i.value); }); }
  function limpa(x) { var i = $("sal-" + x); if (i) i.value = i.defaultValue; }
  $("palco").addEventListener("submit", function (e) {
    e.preventDefault();
    var i = e.target.querySelector("input"), x = i.id.slice(4), d = $("sal-d-" + x), erro;
    if (i.value === i.defaultValue && !i.hasAttribute("aria-invalid")) { i.focus(); i.select(); return; }
    erro = escreve(POR[e.target.dataset.cid], i.value);
    if (erro) { i.setAttribute("aria-invalid", "true"); d.classList.add("erro"); d.setAttribute("role", "alert"); d.textContent = erro; i.focus(); i.select(); return; }
    i.value = i.defaultValue;
    refaz(foco(x), i.id);
  });

  // ---------- nível 2: por que tantas ----------
  function detalhe(l, h, r) {
    var fecha, f = falta(r), jor = r.cada / r.jornada, d = par ? [lado("a"), lado("b")] : [lado("a")], rs = d.map(function (x) { return faz(x.l, x.e); });
    var s = '<p class="d-r">' + (f > 0 ? "Faltam <b>" + n0(f) + " horas</b> por mês" + (r.quem === 2 ? " para cada um" : "") + ". Uma jornada inteira aqui tem " + n0(r.jornada) + " horas, na média do ano e sem as férias" + (jor >= 1.15 ? "; seria como trabalhar <b>" + n1(jor) + " jornadas</b>." : ".") : f === 0 ? "Bate com uma jornada inteira, de " + n0(r.jornada) + " horas na média do ano, sem as férias." : "Cabe numa jornada inteira, que aqui tem " + n0(r.jornada) + " horas na média do ano, sem as férias, e sobram <b>" + n0(-f) + "</b>.") + "</p>";
    s += '<p class="d-s">' + (r.quem === 2 ? "Os dois juntos precisam somar " + n0(r.total) + " horas. " : "") + "O básico come " + pc(r.pct) + "% da renda" + (ligadas(l, muda.a) ? "; hoje, " + pc(h.pct) + "%" : "") + ". Uma hora vale " + din(l, r.hora, 2) + " na mão. " + botaoI("salario", "item", "Como se chegou no valor da hora em " + l.nome, "a") + "</p>";
    if (!largo.matches) s = campo(d[0]) + s;
    if (notaBeneficio(l, r)) s += '<p class="d-ben">' + notaBeneficio(l, r) + "</p>";
    if (par) s += contra(d, rs);
    s = '<div class="d-cab">' + s + '</div><div class="d-pri">' + partes(d, rs, par ? rs : [h]) + caminho(d, escalaDe(d)) + '</div><div class="d-lat">';
    if (d.some(function (x) { return ALAVANCAS.some(function (a) { return vale(x.l, a[0]); }); })) s += '<div class="d-b"><button type="button" class="bt" id="b-se" data-se aria-expanded="' + abertoOu(verSe) + '">E se fosse diferente?</button></div>' + (abertoOu(verSe) ? mudancas(d) : "");
    s += '<div class="d-b">' + (par ? "" : '<button type="button" class="bt" id="b-par" data-par>Comparar com outra cidade</button>') + (l.id === "BR-MEDALTA" ? '<a class="bt" href="#historia">Ler a história de Palhoça</a>' : "") + "</div>";
    fecha = '<div class="d-b"><button type="button" class="bt mini" data-fecha>Fechar ' + esc(l.nome) + "</button></div>";
    if (par) s += '<details class="d-av" id="av"' + (abertoOu(avAberto) ? " open" : "") + "><summary>Cuidado ao comparar</summary><ul>" + avisos(d).map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul></details>";
    return s + fecha + "</div>";
  }
  var avAberto = null;
  function abertoOu(x) { return x === null ? largo.matches : x; }

  // A maior parte de hoje, entre as cidades na tela: a mesma escala nas partes e no tempo do caminho.
  function escalaDe(d) { return Math.max.apply(null, d.map(function (x) { var y = faz(x.l); return Math.max.apply(null, Object.keys(y.horas).map(function (k) { return y.horas[k] / y.quem; }).concat(noCaminho(x.l) || 0)); })); }
  function partes(d, rs, ref) {
    var ks = Object.keys(ITENS).filter(function (k) { return k !== "salario" && (base.g === "f" || !daFamilia(k)); });
    var hoje = faz(d[0].l);
    var l0 = d[0].l, pelas = function (hs) { return function (p, q) { return hs[q] - hs[p]; }; };
    ks.sort(pelas(hoje.horas));
    // Sem prestação, a casa fica no lugar que tem com a casa comprada, para a linha não fugir de quem trocou a escolha nela.
    if (casaDe(l0) === 2) {
      var onde = ks.slice().sort(pelas(contaDe(l0, { g: base.g, m: 0, c: 0, o: 0, b: 0, j: 0 }).horas)).indexOf("casa");
      ks.splice(ks.indexOf("casa"), 1);
      ks.splice(onde, 0, "casa");
    }
    var mx = escalaDe(d);
    // Fechada, a lista mostra as 4 maiores; a casa aparece sempre, porque é nela que se escolhe como se mora.
    var mostra = verTodas || par ? ks : ks.filter(function (k, i) { return i < 4 || k === "casa"; });
    return '<div class="ps">' + mostra.map(function (k) {
      return '<div class="p" role="group" aria-label="' + esc(nomeItem(k)) + '"><div class="p-n' + (k === "casa" ? " pc" : "") + '"><span class="p-t"><span>' + nomeItem(k) + "</span>" + botaoI(k, "item", "Como se chegou neste número: " + nomeItem(k), "", "i-" + k) + "</span>" + (k === "casa" ? escolhaCasa(d) : "") + '</div><div class="p-v">' + d.map(function (x, i) {
        var v = rs[i].horas[k] / rs[i].quem;
        return '<div class="p-l" style="--k:' + x.cor + '"><span class="p-b" aria-hidden="true"><i style="width:' + (v / mx * 100).toFixed(1) + '%"></i></span><span class="p-h' + (pouco(v) ? " curto" : "") + '">' + (par ? '<span class="so-leitor">' + esc(x.l.nome) + ": </span>" : "") + (pouco(v) ? "menos de 1" : n0(v)) + " h</span></div>";
      }).join("") + "</div>" + (k === "casa" ? notaCasa(d) : k === "escola" ? notaEscola(d) : "") + "</div>";
    }).join("") + (mostra.length < ks.length ? '<button type="button" class="bt mini" id="b-todas" data-todas>Ver as ' + ks.length + " partes da conta</button>" : "") + "</div>";
  }
  function notaEscola(d) {
    var o = d.map(function (x) { return x.l.pais === "CN" ? "o almoço" : "o material"; });
    return nota(["Escola pública, sem mensalidade: " + (o.length < 2 || o[0] === o[1] ? "entra só " + o[0] + "." : "em " + esc(d[0].l.nome) + ", entra só " + o[0] + "; em " + esc(d[1].l.nome) + ", só " + o[1] + ".")]);
  }
  // ---------- fora da conta: o tempo até o trabalho, que ninguém paga (E133) ----------
  function noCaminho(l) { return l.cam === null ? null : l.cam * VIAGENS[l.pais] / 60; }   // horas por mês de cada adulto, ida e volta
  function caminho(d, mx) {
    var com = d.filter(function (x) { return x.l.cam !== null; }), sem = d.filter(function (x) { return x.l.cam === null; });
    var frase = com.map(function (x) { return (d.length > 1 ? "Em " + esc(x.l.nome) + ", são" : "São") + " cerca de " + n0(x.l.cam) + " minutos para ir e outros " + n0(x.l.cam) + " para voltar. Uma jornada inteira, com o caminho, toma <b>" + n0(Math.round(x.l.trab / 2) + Math.round(noCaminho(x.l))) + " horas</b> por mês."; });
    if (sem.length) frase.push("O estudo não achou esse dado em " + sem.map(function (x) { return esc(x.l.nome); }).join(" e em ") + ".");
    return '<div class="fora"><p class="fora-t">Fora da conta: tempo que ninguém paga</p><div class="p" role="group" aria-label="Tempo no caminho do trabalho"><div class="p-n"><span>Tempo no caminho do trabalho</span>' + botaoI("caminho", "item", "Como se chegou neste número: Tempo no caminho do trabalho", "", "i-caminho") + '</div><div class="p-v">' + d.map(function (x) {
      var v = noCaminho(x.l);
      return '<div class="p-l' + (v === null ? " vazio" : "") + '" style="--k:' + x.cor + '">' + (v === null ? "" : '<span class="p-b" aria-hidden="true"><i style="width:' + Math.min(100, v / mx * 100).toFixed(1) + '%"></i></span>') + '<span class="p-h">' + (d.length > 1 ? '<span class="so-leitor">' + esc(x.l.nome) + ": </span>" : "") + (v === null ? "sem dado" : n0(v) + " h") + "</span></div>";
    }).join("") + "</div>" + nota(frase) + "</div></div>";
  }
  var CAM = {
    BR: ["Quem trabalha fora e volta para casa 3 dias ou mais por semana disse ao Censo o tempo que costuma levar, em faixas. O estudo tirou a média das faixas pelos números redondos que as pessoas costumam responder. Testado em seis lugares dos EUA, onde a média é publicada, o método errou até 4%. As viagens de mais de 2 horas não puderam ser testadas.", "IBGE, Censo 2022, tabela 10330", "https://sidra.ibge.gov.br/tabela/10330", "Dado de 2022: estimativa do estudo."],
    US: ["É a média de quem trabalha fora de casa, na pesquisa oficial dos EUA.", "Census, dos EUA, tabelas B08013 e B08303", "https://www.census.gov/topics/employment/commuting.html", "Dado de 2020 a 2024: conta do estudo com números oficiais."],
    CN: ["É a média da ida no pico da manhã, medida por celular de setembro a novembro de 2023, de quem mora ou trabalha na área central da cidade.", "Academia Chinesa de Planejamento Urbano, com o Baidu, relatório de 2024, página 22", "https://huiyan.baidu.com/cms/report/2024tongqin/", "Dado de 2023: lido na fonte."]
  };
  function daCidadeCaminho(d) {
    var l = d.l, v = noCaminho(l), c = CAM[l.pais], s = "<h4>" + bandeira(l.pais) + " " + esc(l.nome) + "</h4>";
    if (v === null) return s + "<p>Sem dado. O relatório chinês cobre 45 cidades grandes, e " + esc(l.nome) + " não está entre elas. A pesquisa nacional de uso do tempo junta todos os deslocamentos, não só o do trabalho.</p>";
    return s + '<p class="conta">' + String(l.cam).replace(".", ",") + " minutos × " + n1(VIAGENS[l.pais]) + " viagens por mês ÷ 60 = <b>" + n0(v) + " horas" + (base.g === "f" ? " de cada um" : "") + "</b></p><p>" + c[0] + "</p><p>" + c[3] + '</p><ul><li><a href="' + c[2] + '" target="_blank" rel="noopener">' + c[1] + "</a></li></ul>";
  }
  var DONO = { BR: "o condomínio e o IPTU", CN: "a taxa do prédio", US: "o imposto e o seguro da casa" };
  // A escolha mora na linha da casa e vale para a página inteira.
  // Embaixo de cada opção, a parte das casas naquela situação (E136); na China, o censo não separa quem paga prestação. A área nem
  // sempre é a cidade do nome, e o rótulo diz qual é (E138).
  function areaCasas(l, curto) {
    if (l.pais === "US") return l.id === "US-NY" ? "da região metropolitana" : "do condado";
    if (!l.posse.de) return "da cidade";
    return curto ? (l.tipo === "rural" ? "do campo da província" : "das cidades da província") : l.posse.de;
  }
  function escolhaCasa(d) {
    var diz = function (l, m) { var p = l.posse; return m === 1 ? n0(p.a) + "%" : p.p !== undefined ? n0(p.p) + "% com e sem prestação" : n0(m ? p.d : p.c) + "%"; };
    return '<span class="seg" role="group" aria-label="A casa é">' + [[1, "alugada"], [0, "financiada"], [2, "sem prestação"]].map(function (o) {
      return '<button type="button" id="casa-' + o[0] + '" data-casa="' + o[0] + '" aria-pressed="' + (base.m === o[0]) + '">' + o[1] + '<span class="so-leitor">: ' + d.map(function (x) { return diz(x.l, o[0]) + " das casas em " + esc(x.l.nome) + ", número " + areaCasas(x.l); }).join("; ") + "</span></button>";
    }).join("") + "</span>" + d.map(function (x) {
      var p = x.l.posse;
      return '<span class="pos" aria-hidden="true" style="--k:' + x.cor + '"><span class="pos-n">' + (d.length > 1 ? "<b>" + esc(x.l.nome) + "</b> " : "") + "casas " + areaCasas(x.l, true) + "</span><span>" + n0(p.a) + "%</span>" + (p.p !== undefined ? '<span class="jun">' + n0(p.p) + "%, as duas juntas</span>" : "<span>" + n0(p.c) + "%</span><span>" + n0(p.d) + "%</span>") + "</span>";
    }).join("");
  }
  function posseDe(l) {
    var p = l.posse, casas = { BR: "de todas as casas ocupadas da cidade", US: "de todas as casas ocupadas " + areaCasas(l) }[l.pais];
    if (p.p !== undefined) return "<p>" + n1(p.a) + "% são alugadas e " + n1(p.p) + "% são próprias. O censo não separa quem ainda paga prestação e conta só casas de família, sem alojamento coletivo." + (p.de ? " É o número " + p.de + ": o estudo não achou um só da cidade." : "") + ' Fonte: <a href="https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/zk/html/' + (l.tipo === "rural" ? "B0904c" : "B0904a") + '.jpg" target="_blank" rel="noopener">Censo da China, 2020</a>.</p>';
    return "<p>" + n1(p.a) + "% são alugadas, " + n1(p.c) + "% são próprias com prestação e " + n1(p.d) + "% são próprias sem prestação, " + casas + ". " + (l.pais === "BR" ? "As outras são cedidas ou estão em outra situação. Fonte: " : "Prestação, aqui, é qualquer dívida que tem a casa como garantia, e quem mora de graça conta como alugada. Fonte: ") + (l.pais === "BR" ? '<a href="https://sidra.ibge.gov.br/tabela/9929" target="_blank" rel="noopener">IBGE, Censo 2022</a>' : '<a href="https://data.census.gov/table/ACSDT5Y2024.B25081" target="_blank" rel="noopener">Census, dos EUA, 2020 a 2024</a>') + ".</p>";
  }
  function custosDono(l) { return !l.d.partes.casa ? "a casa não tem custo fixo por mês" : l.pais === "BR" && !l.d.cond ? "entra só o IPTU" : (l.pais === "CN" ? "entra só " : "entram só ") + DONO[l.pais]; }
  // A conta usa o condomínio de um apartamento; muita gente mora em casa, sem ele, e a página dá também esse número.
  function semCondominio(x) {
    var r = faz(x.l, x.e), k = (base.g === "a" ? x.l.sd : x.l.d).cond;
    return k ? "numa casa sem condomínio, seriam <b>" + n0((r.custo - 1.05 * k) / r.hora / r.quem) + " horas</b>, e não " + n0(r.cada) : "";
  }
  function notaDono(d) {
    var ts = d.map(function (x) { return custosDono(x.l); }), igual = d.length < 2 || ts[0] === ts[1], frase = function (t) { return t.charAt(0).toUpperCase() + t.slice(1) + "."; };
    var out = ["Vale para a casa quitada, herdada ou ganha. " + (igual ? frase(ts[0]) : d.map(function (x, i) { return "Em " + esc(x.l.nome) + ", " + ts[i] + "."; }).join(" ")) + " O que se pagou por ela e os consertos ficam fora."];
    d.forEach(function (x) {
      var l = x.l, nome = esc(l.nome);
      if (l.pais === "BR") out.push(l.d.cond ? "Em " + nome + ", " + n1(l.apto) + "% das moradias são apartamentos (IBGE, Censo 2022), e a conta usa o condomínio de um apartamento: " + semCondominio(x) + "." : "Em " + nome + ", só " + n1(l.apto) + "% das moradias são apartamentos (IBGE, Censo 2022): o condomínio entra como zero." + (l.d.partes.casa < 10 ? " E quase não se cobra IPTU: a média é de " + din(l, l.d.partes.casa, 2) + " por mês." : ""));
      if (l.id === "CN-SH") out.push("Em Xangai, a taxa do prédio é a de Hangzhou, porque faltou a da cidade. A de Xangai deve ser mais alta, e as horas também.");
      if (l.pais === "CN" && !l.d.partes.casa) out.push("A conta de " + nome + " é a do campo. No campo de Shandong, a província dela, 94% das famílias moram em casa que elas mesmas construíram (Censo da China, 2020): a taxa do prédio entra como zero.");
    });
    return nota(out);
  }
  function notaCasa(d) {
    if (base.m === 2) return notaDono(d);
    var de = d.filter(function (x) { return casaDeFora(x.l) && !trocada(x.l); }).map(function (x) {
      return "Em " + esc(x.l.nome) + ", " + ["o preço da casa é o de ", "o aluguel é o de "][casaDe(x.l)] + esc(casaDeFora(x.l)) + ", porque faltou o da cidade. O de " + esc(x.l.nome) + " deve ser mais baixo, e as horas também.";
    });
    if (!base.m) return nota(["Entram a prestação do financiamento e as contas de quem é dono."].concat(de));
    var sem = d.filter(function (x) { return !casaDe(x.l); }).map(function (x) { return esc(x.l.nome); });
    return nota((sem.length ? ["O estudo não achou dado de aluguel em " + sem.join(" e em ") + ": lá, entra a casa financiada." + (d.length > 1 && sem.length < 2 ? " Para comparar igual, troque para financiada." : "")] : []).concat(de));
  }
  function nota(ts) { return ts.map(function (t) { return '<p class="p-nota">' + t + "</p>"; }).join(""); }

  // ---------- nível 3: e se fosse diferente ----------
  var ALAVANCAS = [["c", "Creche pública"], ["o", "Ônibus de graça"], ["b", "Casa pelo custo da obra"], ["j", "Juro da casa menor"]];
  function porque(l, k) {
    if (k === "o") return "não há transporte público para ir ao trabalho";
    return k === "j" ? "a conta já usa o juro de lá, " + String(l.fin[1]).replace(".", ",") + "%" : "sem dado fora do Brasil";
  }
  function mudancas(d) {
    // Só entram as mudanças que valem para alguma das cidades na tela; na casa alugada ou sem prestação, obra e juro não entram.
    var ks = ALAVANCAS.filter(function (a) { return d.some(function (x) { return vale(x.l, a[0]); }); });
    var s = '<div class="se" role="group" aria-label="E se fosse diferente?"><p class="se-t">' + d.map(function (x) {
      var q = ligadas(x.l, x.e), h = faz(x.l), a = faz(x.l, x.e);
      return (d.length > 1 || q ? esc(x.l.nome) + ": " : "") + (q ? "<b>" + n0(a.cada) + " horas</b> com as mudanças; hoje, " + n0(h.cada) : "hoje, <b>" + n0(h.cada) + " horas</b>");
    }).join("<br>") + "</p>" + ks.map(function (a) {
      return '<div class="se-l' + (d.length > 1 ? " duas" : "") + '"><div class="se-n">' + a[1] + botaoI(a[0], "texto", "O que muda: " + a[1]) + "</div>" + d.map(function (x) { return celula(x, a[0], a[1], d.length > 1); }).join("") + "</div>";
    }).join("");
    if (base.g === "f" && d.some(function (x) { return x.l.pais === "BR" && casaDe(x.l); })) s += '<p class="p-nota">' + (base.m === 2 ? "Sem prestação, casa mais barata e juro menor não mudam a conta." : "Casa mais barata e juro menor não mexem direto no aluguel.") + ' Para ver o efeito deles no Brasil, troque a casa para financiada.</p>';
    return s + '<div class="d-b">' + d.map(function (x) {
      var q = ligadas(x.l, x.e), v = ks.filter(function (a) { return vale(x.l, a[0]); }).length;
      return (q < v ? '<button type="button" class="bt mini" id="tudo-' + x.x + '" data-tudo="' + x.x + '">Ligar tudo em ' + esc(x.l.nome) + "</button>" : "") + (q ? '<button type="button" class="bt mini" id="nada-' + x.x + '" data-nada="' + x.x + '">Voltar para hoje em ' + esc(x.l.nome) + "</button>" : "");
    }).join("") + "</div></div>";
  }
  function celula(x, k, nome, duas) {
    var abre = '<div class="se-c" style="--k:' + x.cor + '">' + (duas ? '<span class="se-q">' + esc(x.l.nome) + "</span>" : ""), id = "m-" + k + x.x;
    if (!vale(x.l, k)) return abre + '<span class="se-e">' + porque(x.l, k) + "</span></div>";
    var com = copia(x.e), sem = copia(x.e), lig = !!x.e[k];
    com[k] = x.e[k] || 1;
    sem[k] = 0;
    var tira = n0(Math.round(faz(x.l, sem).cada) - Math.round(faz(x.l, com).cada)), ef = '<span class="se-e">' + (lig ? "tirou" : k === "j" ? "a 7,5%, tiraria" : "tiraria") + " <b>" + tira + "</b> h</span></div>";
    if (k === "j") return abre + '<select id="' + id + '" data-juro="' + x.x + '" aria-label="Juro da casa em ' + esc(x.l.nome) + '">' + [[0, "12%, hoje"], [1, "7,5%, Faixa 3"], [2, "2,6%, da China"]].map(function (o) { return '<option value="' + o[0] + '"' + (x.e.j === o[0] ? " selected" : "") + ">" + o[1] + "</option>"; }).join("") + "</select>" + ef;
    return abre + '<button type="button" role="switch" class="sw" id="' + id + '" data-muda="' + k + '" data-de="' + x.x + '" aria-checked="' + lig + '" aria-label="' + esc(nome + " em " + x.l.nome) + '"><span class="tr" aria-hidden="true"><span></span></span>' + (lig ? "ligada" : "desligada") + "</button>" + ef;
  }
  function copia(e) { return { c: e.c, o: e.o, b: e.b, j: e.j }; }

  // ---------- nível 4: e em outro lugar ----------
  // Parecida é a do mesmo tipo: em cada país, a que fica em altura parecida na fila da renda. O tamanho vem escrito, porque pode ser outro.
  function parecidas(l) { return CIDADES.filter(function (x) { return x.tipo === l.tipo && x.pais !== l.pais; }).sort(function (x, y) { return ORD[x.pais] - ORD[y.pais]; }); }
  var FILA = {
    maior_metropole: "A maior de cada país.",
    rico: "Na fila de cada país, só 1 em cada 10, mais ou menos, vive em lugar de renda maior.",
    media_alta: "Na fila de cada país, uns 7 em cada 10 vivem em lugar de renda menor.",
    mediana: "Na fila de cada país, metade vive em lugar de renda maior, metade em menor.",
    pobre: "Na fila de cada país, só 1 em cada 10, mais ou menos, vive em lugar de renda menor.",
    rural: "A do meio entre os lugares rurais."
  };
  var JUNTO = { maior_metropole: "Cada uma é a maior do seu país.", rural: "Cada uma é a do meio entre os lugares rurais do seu país." };
  // O número de habitantes é o do lugar medido, que nem sempre é a cidade do nome.
  function onde(l) { return l.id === "US-NY" ? "na região metropolitana" : l.id === "CN-RURAL" ? "na parte rural" : { BR: "no município", CN: "na parte urbana", US: "no condado" }[l.pais]; }
  var EM = { BR: "no Brasil", CN: "na China", US: "nos EUA" };
  function gente(l) {
    var m = l.pop / 1e6;
    return m < 1 ? n0(l.pop / 1e3) + " mil" : m.toLocaleString("pt-BR", { maximumFractionDigits: 1 }) + (m < 2 ? " milhão" : " milhões");
  }
  function perfil(l) { return NOMETIPO[l.tipo].toLowerCase() + ", " + gente(l) + " " + onde(l); }
  function posicao(l) { return l.tipo === "rural" ? "" : l.pos + "% " + (l.pais === "CN" ? "de quem mora nas cidades chinesas com dado vive em cidade" : "do país vive em lugar") + " de renda menor"; }
  function opcao(l, detalhe) {
    var on = l.id === par, aqui = l.id === aberta;
    return '<button type="button" class="op" data-com="' + l.id + '" style="--k:' + COR[l.pais] + '"' + (aqui ? " disabled" : ' aria-pressed="' + on + '"') + "><b>" + bandeira(l.pais) + " " + esc(l.nome) + '</b><span class="so-leitor">, ' + PAIS[l.pais] + ",</span><small>" + gente(l) + (detalhe ? (l.pop < 1e6 ? " habitantes" : " de habitantes") : "") + " " + onde(l) + "</small>" + (detalhe && posicao(l) ? "<small>" + posicao(l) + "</small>" : "") + (aqui ? "<small>é a que está aberta</small>" : "") + "</button>";
  }
  function escolhe() {
    var a = POR[aberta];
    $("x-outra-t").textContent = "Comparar " + a.nome + " com";
    $("x-outra-c").innerHTML = "<h4>Parecidas com " + esc(a.nome) + '</h4><p class="op-p">' + esc(a.nome) + ": " + perfil(a) + ". " + (posicao(a) ? posicao(a) + ". " : "") + (JUNTO[a.tipo] || "Estas ficam em altura parecida na fila da renda do país delas.") + '</p><div class="ops duas">' + parecidas(a).map(function (l) { return opcao(l, true); }).join("") + "</div>" +
      TIPOS.filter(function (t) { return t[0] !== a.tipo; }).map(function (t) {
        return "<h4>" + esc(t[1]) + '</h4><p class="op-p">' + FILA[t[0]] + '</p><div class="ops">' + CIDADES.filter(function (l) { return l.tipo === t[0]; }).sort(function (x, y) { return ORD[x.pais] - ORD[y.pais]; }).map(function (l) { return opcao(l); }).join("") + "</div>";
      }).join("") + '<details class="op-d"><summary>' + TEXTOS.lugar[0] + "</summary>" + TEXTOS.lugar[1] + "</details>";
  }
  function contra(d, r) {
    var a = d[0].l, b = d[1].l, x = Math.round(r[0].cada), y = Math.round(r[1].cada), s = x >= y ? 1 : -1, dif = Math.abs(x - y);
    var ks = Object.keys(ITENS).filter(function (k) { return k !== "salario"; }).sort(function (p, q) { return s * ((r[0].horas[q] - r[1].horas[q]) - (r[0].horas[p] - r[1].horas[p])); }), k = ks[0];
    var mist = casaDe(a) !== casaDe(b), ca = function (l) { return mist ? (casaDe(l) ? ", em casa alugada," : ", em casa financiada,") : ""; }, lig = ligadas(a, d[0].e) + ligadas(b, d[1].e);
    return '<div class="ct" id="ct"><div class="ct-c"><span class="ct-a" style="--k:' + d[0].cor + '"><span><b>' + esc(a.nome) + "</b><small>" + perfil(a) + '</small></span></span><span>contra</span><button type="button" class="ct-b" id="outra" data-escolhe data-id="' + b.id + '" aria-haspopup="dialog" style="--k:' + d[1].cor + '"><span><b>' + esc(b.nome) + "</b><small>" + perfil(b) + '</small></span><span class="so-leitor">. Trocar de cidade</span></button><button type="button" class="bt mini" id="b-tira" data-tira>Tirar a comparação</button></div>' + campo(d[1]) +
      '<p class="ct-p"><span>Parecidas com ' + esc(a.nome) + "</span>" + botaoI("lugar", "texto", "Como as cidades foram escolhidas") + parecidas(a).map(function (l) { return '<button type="button" class="bt mini" id="p-' + l.id + '" data-com="' + l.id + '" aria-pressed="' + (l.id === b.id) + '">' + bandeira(l.pais) + " " + esc(l.nome) + ", " + EM[l.pais] + "</button>"; }).join("") + '<button type="button" class="bt mini" id="b-outras" data-escolhe aria-haspopup="dialog">Ver todas</button></p>' +
      '<p class="ct-f" aria-live="polite">' + (lig ? "Com as mudanças ligadas: " : "") + (dif < 3 ? "as duas pedem quase as mesmas horas, " + n0(x) + " e " + n0(y) + "." : "<b>" + n0(x) + "</b> horas em " + esc(a.nome) + ca(a) + " e <b>" + n0(y) + "</b> em " + esc(b.nome) + ca(b).replace(/,$/, "") + ". São " + n0(dif) + " a mais em " + esc(s > 0 ? a.nome : b.nome) + ". O que mais pesa na diferença: " + ITENS[k][2] + ".") + "</p></div>";
  }

  function tem(d, p) { return d.some(function (x) { return x.l.pais === p; }); }
  function avisos(d) {
    var a = d[0].l, b = d[1].l, dois = a.pais !== b.pais, familia = base.g === "f", ca = casaDe(a), cb = casaDe(b), out = [];
    if (ca !== cb) {
      var com = ca ? b : a, alu = ca ? a : b;
      out.push("A casa não é igual: em " + esc(alu.nome) + " ela é alugada, e em " + esc(com.nome) + " é financiada, porque o estudo não achou dado de aluguel lá. Em Xangai, onde há os dois, alugar custa menos horas que comprar.");
    }
    d.forEach(function (x) { if (meu[x.l.id]) out.push("O salário em " + esc(x.l.nome) + " é o que você escreveu, " + din(x.l, meu[x.l.id]) + " por mês, e não o da cidade."); });
    if (d.some(function (x) { return x.l.pais === "CN" && !meu[x.l.id]; })) {
      out.push("Na China, o salário é a média, porque o país não publica o do meio, que é o usado no Brasil e nos EUA. A média fica acima dele, então as horas de lá saem um pouco baixas.");
      if (d.some(function (x) { return x.l.id === "CN-MEDALTA" && !meu[x.l.id]; })) out.push("O salário de Lishui é provisório e pode estar alto: o das empresas privadas é o da província inteira.");
    }
    if (Math.round(a.trab / 2) !== Math.round(b.trab / 2)) out.push("A jornada não é a mesma: " + n0(a.trab / 2) + " horas por mês em " + esc(a.nome) + " e " + n0(b.trab / 2) + " em " + esc(b.nome) + ".");
    if (dois) {
      if (a.cam !== null && b.cam !== null) out.push("O tempo até o trabalho não é medido igual: " + [["BR", "no Brasil é o que as pessoas disseram ao Censo, em faixas"], ["US", "nos EUA é a média de uma pesquisa"], ["CN", "na China é medido por celular, só na área central"]].filter(function (x) { return tem(d, x[0]); }).map(function (x) { return x[1]; }).join("; ") + ".");
      if (familia) out.push("A creche não é igual: " + [["BR", "no Brasil é a média das escolas particulares"], ["US", "nos EUA é o preço de mercado"], ["CN", "na China é a tarifa controlada pelo governo, e nem sempre há vaga"]].filter(function (x) { return tem(d, x[0]); }).map(function (x) { return x[1]; }).join("; ") + ".");
      if (tem(d, "BR")) out.push("No Brasil, quase metade dos itens de roupa e coisas da casa tem preço de promoção, visto em novembro de 2026. Fora da promoção, eles custam mais.");
      if (tem(d, "US")) out.push("Nos EUA, a conta supõe que o emprego paga parte do plano de saúde.");
      if (!ca && !cb) out.push("A entrada da casa fica fora da conta, e ela muda: " + a.fin[0] + "% do preço em " + esc(a.nome) + " e " + b.fin[0] + "% em " + esc(b.nome) + ".");
      if (base.m === 2) out.push("O que paga quem tem casa muda de país para país: " + [["BR", "no Brasil, IPTU e, onde há, condomínio"], ["CN", "na China, a taxa do prédio, menos no campo"], ["US", "nos EUA, imposto e seguro, sem condomínio"]].filter(function (x) { return tem(d, x[0]); }).map(function (x) { return x[1]; }).join("; ") + ".");
      if (d.some(function (x) { return x.l.pais === "US" && casaDe(x.l) === 1; })) out.push("Nos EUA, o aluguel já traz luz, gás e água, por isso as contas da casa saem pequenas lá.");
    }
    d.slice(1).forEach(function (x) { var t = notaBeneficio(x.l, faz(x.l, x.e)); if (t) out.push(t); });
    d.forEach(function (x) {
      var l = x.l, m = casaDe(l), quais = ["casa", "outros", "lazer", "comida", "creche", "contas", "onibus", "saude", "escola"].map(function (k) {
        var o = origem(l, k);
        if (!o || o.e < 10 || (daFamilia(k) && !familia)) return "";
        return (k === "casa" ? ["a casa", "o aluguel", l.pais === "CN" ? "a taxa do prédio" : "o condomínio"][m] : ITENS[k][2]) + " (" + (o.e < 80 ? "em parte de " : "de ") + o.o.map(esc).join(", ").replace(/, ([^,]*)$/, " e $1") + ")";
      }).filter(Boolean);
      if (quais.length) out.push("Em " + esc(l.nome) + ", faltou preço local, e entrou o de outra cidade em: " + quais.join(", ") + ".");
    });
    var semCond = d.filter(function (x) { return x.l.pais === "BR" && !x.l.d.cond; });
    if (semCond.length) out.push("Em " + semCond.map(function (x) { return esc(x.l.nome); }).join(" e em ") + ", o condomínio entra como zero, porque lá quase não há apartamento" + (base.m === 1 ? "; mesmo assim, o aluguel é o de apartamentos de uma cidade maior." : "."));
    return out;
  }
  function origem(l, k) { var m = casaDe(l); return l.origem[k === "casa" ? ["casa", "aluguel", "dono"][m] : m === 1 && k === "contas" ? "contasA" : k]; }

  // ---------- a tabela, no fim ----------
  var DINHEIRO = { bruto: 1, fecha: 1, sal: 1, renda: 1, custo: 1, pessoa: 1, hora: 1 };
  function tabela() {
    var f = base.g === "f", k = ordem.chave, s = ordem.dir === "asc" ? 1 : -1;
    var rs = CIDADES.map(function (l) { var r = faz(l); return { l: l, v: { bruto: meu[l.id] || l.sal.mes, fecha: fecha(l), sal: r.renda / r.quem, renda: r.renda, custo: r.custo, pessoa: r.custo / 4, hora: r.hora, precisa: r.cada, trabalha: r.jornada, saldo: -falta(r), pct: r.pct, caminho: noCaminho(l) } }; });
    if (k) rs.sort(function (x, y) {
      if (k === "lugar") return s * x.l.nome.localeCompare(y.l.nome, "pt-BR");
      if (DINHEIRO[k] && x.l.pais !== y.l.pais) return ORD[x.l.pais] - ORD[y.l.pais];
      if (x.v[k] === null || y.v[k] === null) return (x.v[k] === null) - (y.v[k] === null) || x.l.ordem - y.l.ordem;   // sem dado, no fim
      return s * (x.v[k] - y.v[k]) || x.l.ordem - y.l.ordem;
    });
    $("tabela").className = f ? "" : "so-casa";
    $("t-base").textContent = $("base").textContent;
    $("g-in").colSpan = f ? 2 : 1;
    $("g-out").colSpan = f ? 2 : 1;
    $("h-custo").innerHTML = f ? 'Família<span class="u">4 pessoas</span>' : 'Adulto<span class="u">1 pessoa</span>';
    $("corpo").innerHTML = rs.map(function (x) {
      var l = x.l, v = x.v;
      return '<tr data-l="' + l.id + '" style="--c:' + COR[l.pais] + '"><th scope="row" class="lugar"><span class="nome">' + bandeira(l.pais) + "<span><b>" + esc(l.nome) + "</b><small>" + esc(NOMETIPO[l.tipo]) + (trocada(l) ? ", casa financiada" : "") + (meu[l.id] ? ", salário que você escreveu" : "") + "</small></span></span></th>" +
        '<td class="num ini">' + din(l, v.bruto) + '</td><td class="num forte">' + din(l, v.fecha) + '</td><td class="num ini">' + din(l, v.sal) + '</td><td class="num so-familia">' + din(l, v.renda) + '</td><td class="num ini forte">' + din(l, v.custo) + '</td><td class="num so-familia">' + din(l, v.pessoa) + '</td><td class="num ini">' + din(l, v.hora, 2) + '</td>' +
        '<td class="num forte">' + n0(v.precisa) + '</td><td class="num">' + n0(v.trabalha) + '</td><td class="num saldo ' + (v.saldo < 0 ? "falta" : "sobra") + '">' + (v.saldo < 0 ? "faltam " : "sobram ") + n0(Math.abs(v.saldo)) + '</td><td class="num">' + pc(v.pct) + '%</td><td class="num ini">' + (v.caminho === null ? "sem dado" : n0(v.caminho)) + "</td></tr>";
    }).join("");
    todos("#tabela th[data-k]", function (th) { th.setAttribute("aria-sort", k === th.getAttribute("data-k") ? (s > 0 ? "ascending" : "descending") : "none"); });
  }
  $("tabela").addEventListener("click", function (e) {
    var b = e.target.closest("button"), th = b && !b.classList.contains("i") && b.closest("th[data-k]");
    if (!th) return;
    var k = th.getAttribute("data-k");
    if (ordem.chave !== k) { ordem.chave = k; ordem.dir = "asc"; } else if (ordem.dir === "asc") ordem.dir = "desc"; else { ordem.chave = null; ordem.dir = "asc"; }
    tabela();
  });

  // ---------- os toques ----------
  // Redesenha sem tirar do lugar o que a pessoa tocou, e devolve o foco a ele.
  function refaz(id, ancora) {
    var e = $(ancora || id), y = e ? e.getBoundingClientRect().top : 0;
    lista();
    marcaHist();
    var d = $(id), a = $(ancora || id);
    if (a && !$("v-horas").hidden) window.scrollBy({ top: a.getBoundingClientRect().top - y, behavior: "instant" });
    if (d) d.focus({ preventScroll: true });
    if (aberta && !$("v-horas").hidden) $("fala").textContent = (par ? [lado("a"), lado("b")] : [lado("a")]).map(function (x) { return x.l.nome + (meu[x.l.id] ? ", com salário de " + din(x.l, meu[x.l.id]) : "") + ": " + n0(faz(x.l, x.e).cada) + " horas por mês" + (base.g === "f" ? " para cada adulto" : ""); }).join("; ") + ".";
  }
  // O endereço guarda a cidade aberta, a comparação e as escolhas; abrir uma cidade ou a comparação entra no histórico, para o
  // "voltar" do navegador fechar em vez de sair da página.
  function endereco(entra) {
    var h = ($("v-horas").hidden ? "#historia" : aberta ? "#cidade/" + aberta + (par ? "/" + par : "") : "#cidades") + ["~financiada", "", "~semprestacao"][base.m] + (base.g === "f" ? "" : "~so");
    if (h === location.hash && history.state && history.state.w) return;
    history[entra && h !== location.hash ? "pushState" : "replaceState"]({ w: 1 }, "", h);
  }
  function abre(id, outra) {
    if (id !== aberta) { muda = { a: novo(), b: novo() }; verSe = avAberto = null; verTodas = false; }
    aberta = id;
    par = outra && outra !== id ? outra : null;
  }
  $("palco").addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b || b.classList.contains("i")) return;
    var g = b.dataset;
    if (g.cidade) { if (g.cidade === aberta) { aberta = par = null; } else abre(g.cidade); endereco(true); refaz(b.id); aoLado(); }
    else if (g.fecha !== undefined) { var era = "l-" + aberta; aberta = par = null; endereco(true); lista(); $(era).scrollIntoView({ block: "center" }); $(era).focus({ preventScroll: true }); }
    else if (g.casa !== undefined) { base.m = Number(g.casa); endereco(); refaz(b.id); }
    else if (g.todas !== undefined) { verTodas = true; var viu = [].map.call(document.querySelectorAll(".d .p .i"), function (i) { return i.id; }); refaz("l-" + aberta); var nova = [].filter.call(document.querySelectorAll(".d .p .i"), function (i) { return viu.indexOf(i.id) < 0; })[0]; if (nova) nova.focus({ preventScroll: true }); }
    else if (g.se !== undefined) { verSe = !abertoOu(verSe); refaz(b.id); }
    else if (g.par !== undefined) { par = parecidas(POR[aberta])[0].id; muda.b = novo(); endereco(true); refaz("outra", "l-" + aberta); if (largo.matches) aoLado(); else $("ct").scrollIntoView({ block: "start" }); }
    else if (g.escolhe !== undefined) { escolhe(); $("x-outra").showPopover(); $("x-outra").scrollTop = 0; }
    else if (g.com) troca(g.com, b.id);
    else if (g.tira !== undefined) { par = null; endereco(); refaz("b-par", "l-" + aberta); }
    else if (g.muda) { muda[g.de][g.muda] = muda[g.de][g.muda] ? 0 : 1; refaz(b.id); }
    else if (g.tudo) { muda[g.tudo] = { c: 1, o: 1, b: 1, j: 1 }; refaz("nada-" + g.tudo, "b-se"); }
    else if (g.usa) { limpa(g.usa); var lu = lado(g.usa); escreve(lu.l, String(fecha(lu.l, lu.e))); refaz(foco(g.usa), "sal-" + g.usa); }
    else if (g.volta) { limpa(g.volta); delete meu[lado(g.volta).l.id]; refaz(foco(g.volta), "sal-" + g.volta); }
    else if (g.pula !== undefined) { $("sal-a").focus({ preventScroll: true }); aoLado(); }
    else if (g.nada) { muda[g.nada] = novo(); refaz("tudo-" + g.nada, "b-se"); }
  });
  // Na tela larga, a conta começa no alto: se ele saiu da tela, volta para ele, e a lista mostra a cidade aberta.
  function aoLado() {
    if (!largo.matches || !aberta) return;
    var p = $("palco").getBoundingClientRect().top, lado = $("lado"), b = $("l-" + aberta).getBoundingClientRect(), c = lado.getBoundingClientRect();
    if (p < 0 || p > innerHeight * 0.6) window.scrollBy({ top: p, behavior: "instant" });
    if (b.top < c.top || b.bottom > c.bottom) lado.scrollTop += b.top - c.top - 60;
  }
  function troca(id, foco) { par = id; muda.b = novo(); endereco(); refaz(foco); }
  $("x-outra").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-com]");
    if (!b) return;
    this.hidePopover();
    troca(b.dataset.com, "outra");
  });
  $("palco").addEventListener("change", function (e) {
    if (e.target.dataset.juro) { muda[e.target.dataset.juro].j = Number(e.target.value); refaz(e.target.id); }
  });
  $("palco").addEventListener("toggle", function (e) { if (e.target.id === "av") avAberto = e.target.open; }, true);
  todos("#quem input", function (r) { r.addEventListener("change", function () { guarda(); base.g = this.value; caiu = {}; for (var id in meu) if (escreve(POR[id], meu[id].toFixed(2).replace(".", ","))) { delete meu[id]; caiu[id] = 1; } todos("form.sal input", function (i) { i.value = i.defaultValue; }); muda = { a: novo(), b: novo() }; endereco(); refaz(this.id); }); });
  // Na história, a mesma escolha de casa aparece em cada gráfico.
  todos(".hist .modo", function (f) {
    f.addEventListener("change", function (e) {
      var y = f.getBoundingClientRect().top;
      base.m = Number(e.target.value);
      endereco();
      lista();
      marcaHist();
      window.scrollBy({ top: f.getBoundingClientRect().top - y, behavior: "instant" });
    });
  });

  // Com o teclado, o Tab dá a volta dentro da janela aberta, em vez de ir para a página atrás dela.
  // O que está num bloco fechado (details) não recebe foco: checkVisibility sabe disso, e offsetParent não.
  document.addEventListener("keydown", function (e) {
    var x = e.key === "Tab" && document.querySelector(".x:popover-open");
    if (!x) return;
    var f = [].filter.call(x.querySelectorAll("button:not(:disabled),a[href],summary"), function (y) { return y.checkVisibility ? y.checkVisibility() : y.offsetParent; }), p = f[0], u = f[f.length - 1], em = document.activeElement;
    if (!p) return;
    if (!x.contains(em) || (e.shiftKey ? em === p || f.indexOf(em) < 0 : em === u)) { e.preventDefault(); (e.shiftKey ? u : p).focus(); }
  });

  // ---------- as janelas do "i" ----------
  var quem = null;
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button.i[data-i]");
    if (!b) return;
    var k = b.getAttribute("data-i"), item = b.getAttribute("data-que") === "item", so = b.getAttribute("data-lado"), x = $("x-item");
    $("x-item-t").textContent = k === "caminho" ? TEXTOS.caminho[0] : item ? nomeItem(k) : TEXTOS[k][0];
    $("x-item-c").innerHTML = item && k === "caminho" ? (par ? ["a", "b"] : ["a"]).map(function (y) { return daCidadeCaminho(lado(y)); }).join("") + "<h4>O que é esta linha</h4>" + TEXTOS.caminho[1] : item ? (par && !so ? ["a", "b"] : ["a"]).map(function (y) { return daCidade(lado(y), k); }).join("") + "<h4>O que entra nesta parte</h4><p>" + ITENS[k][1] + "</p>" + (k === "saude" ? faixaSaude() : "") + (k === "casa" && (POR[aberta].pais === "BR" || (par && POR[par].pais === "BR")) ? MORADIA.replace("{{familia}}", aberta === "BR-MEDALTA" || par === "BR-MEDALTA" ? MORADIAF : "").replace("{{escolha}}", base.m === 2 ? "" : " Para ver uma conta assim, escolha <b>sem prestação</b> na linha da casa.") : "") : TEXTOS[k][1];
    if (x.showPopover) x.showPopover();
    x.scrollTop = 0;
    quem = b;
  });
  $("x-item").addEventListener("toggle", function (e) {
    if (e.newState !== "closed" || !quem) return;
    if (document.contains(quem)) quem.focus({ preventScroll: true });
    quem = null;
  });
  var CENSO = '<a href="https://sidra.ibge.gov.br/tabela/9803" target="_blank" rel="noopener">IBGE, Censo 2022</a>';
  // Sem financiamento, some o desconto dos juros no imposto (China e Nova York), e a hora na mão muda.
  function semJuros(l, r) {
    var hc = contaDe(l, { g: base.g, m: 0, c: 0, o: 0, b: 0, j: 0 }).hora;
    return r.est.m === 2 && hc.toFixed(2) !== r.hora.toFixed(2) ? "<p>Sem financiamento, acaba o desconto dos juros no imposto de renda. Por isso, a hora vale " + din(l, r.hora, 2) + ", um pouco menos que os " + din(l, hc, 2) + " da casa financiada.</p>" : "";
  }
  // De quem é o salário da conta, com os números da cidade (E142).
  function qualSalario(l, r) {
    var x = l.sal, b = benef(l), w = meu[l.id], mao = "<b>" + din(l, r.renda / r.quem) + "</b> na mão", nome = esc(l.nome);
    var ir2026 = l.pais === "BR" && (w || x.mes) <= 7350 && MOTOR.BR.casoBRCasa(w || x.mes, { adultos: r.quem, trabalhadores: r.quem, filhos: r.quem === 2 ? 2 : 0 }).imposto > 0 ? '<p>A conta usa o imposto de 2025. Desde janeiro de 2026, quem ganha até R$ 5 mil por mês não paga imposto de renda, e quem ganha até R$ 7.350 paga menos (<a href="https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm" target="_blank" rel="noopener">Lei 15.270, de 2025</a>). Hoje, cai um pouco mais na mão do que aparece aqui.</p>' : "";
    var doBrasil = " por mês. Somando " + lista2(["o 13º", "o terço de férias"].concat(b.extra)) + ", e tirando INSS e imposto de renda, dá " + mao + ", na média do ano.</p>" + (b.mes ? "<p>" + (b.extra.length > 1 ? "O salário-família é de R$ " + BENEF.cota + " por mês por filho de até 14 anos, para quem ganha até R$ " + n0(BENEF.limiteF) + ". " : "") + "O abono do PIS é um salário mínimo por ano, R$ " + n0(BENEF.abono) + ". Recebe o valor cheio quem ganhou em média até R$ " + n0(BENEF.limiteA) + " por mês em 2025, trabalhou os 12 meses e tem 5 anos de cadastro. " + notaBeneficio(l, r) + "</p>" : "") + ir2026;
    if (w) {
      var c = l.pais === "CN" && MOTOR.CN.LUGARES_CN[l.id].base;
      return "<p>É o salário que <b>você escreveu</b>. Ele fica só nesta página: não é guardado nem enviado.</p><p>" + (l.pais === "BR" ? "Na carteira são " + din(l, w) + doBrasil : l.pais === "US" ? "São " + din(l, w * 12) + " por ano. Tirando impostos, contribuições e a parte do plano de saúde que sai antes do imposto" + (base.g === "f" ? ", já com os créditos por filho e, se houver, por renda do trabalho" : ", já com o crédito por renda do trabalho, se houver") + ", dá " + mao + " por mês.</p>" : "São " + din(l, w) + " por mês. Tirando contribuições e imposto, dá " + mao + "." + (c && w < c[0] ? " A contribuição sai de uma base mínima de " + din(l, c[0]) + ", mesmo para quem ganha menos." : c && w > c[1] ? " A contribuição sai de uma base máxima de " + din(l, c[1]) + "." : !c ? " O estudo não achou o piso e o teto da contribuição daqui: ela sai do salário inteiro." : "") + "</p>") + "<p>As regras de imposto e os preços são os de 2025. A conta supõe a jornada inteira do país" + (l.pais === "BR" ? ", com carteira. O desconto do ônibus" + (r.est.m ? " muda" : " e a parte da prestação que o FGTS paga mudam") + " junto com o salário." : l.pais === "CN" && !r.est.m ? ". A parte da prestação que o fundo de habitação paga muda junto com o salário." : ".") + "</p>";
    }
    if (l.pais === "BR") return "<p>É o <b>salário do meio</b> dos empregos de " + nome + ": metade paga mais, metade paga menos. Contam os empregos de 40 a 44 horas por semana, com carteira ou de servidor, em 2025. O número está sem o 13º e sem o terço de férias, que entram a seguir.</p><p>Na carteira são " + din(l, x.mes) + doBrasil;
    if (l.pais === "US") return "<p>É o <b>salário do meio</b> de quem mora " + (l.id === "US-NY" ? "na região metropolitana" : "no condado") + " e trabalhou em tempo integral o ano todo: metade ganha mais, metade ganha menos.</p><p>São " + din(l, x.mes * 12) + " por ano, em dinheiro de 2025. Tirando impostos, contribuições e a parte do plano de saúde que sai antes do imposto" + (base.g === "f" ? ", já com os créditos por filho" : "") + ", dá " + mao + " por mês.</p>";
    return "<p>É a <b>média</b>, não o salário do meio, porque a China não publica o do meio por cidade. A média fica acima dele, então a hora sai um pouco alta.</p><p>São " + din(l, x.mes) + " por mês " + (l.tipo === "rural" ? "nas empresas privadas" : "nas empresas e órgãos, públicos e privados") + ", em dinheiro de 2025. Tirando contribuições e imposto, dá " + mao + ".</p>";
  }
  // O que a conta da saúde supõe em cada país e quem fica de fora (E149). O limite dos programas públicos dos EUA vale para o
  // salário do meio: nas seis cidades, a família passa do limite das crianças, e quem mora só, do limite dos adultos.
  function saudeDe(l) {
    var f = base.g === "f", fora = function (u, t) { return '<a href="' + u + '" target="_blank" rel="noopener">' + t + "</a>"; };
    if (l.pais === "BR") return "<p>A conta supõe tratamento <b>pelo SUS</b>, sem pagar consulta, exame nem internação. Entra o que as famílias ainda gastam por fora, com ou sem plano, como remédio, dentista e consulta particular. A mensalidade de plano de saúde não entra. O valor é o de famílias de 30 a 39 anos, que gastam menos que a média do país.</p>";
    if (l.pais === "CN") return "<p>A conta supõe o <b>seguro público de saúde</b> de quem tem emprego formal, que já sai do salário. Entra o gasto médio das famílias com saúde, de todas as idades. A pesquisa não separa o que o seguro devolve, então o número pode estar alto.</p>" +
      "<p>" + (f ? "<b>Ficam de fora</b> o seguro das crianças, pago à parte (em Pequim, 405 yuans por criança em 2025, segundo o " + fora("https://news.bjd.com.cn/2024/12/28/11017879.shtml", "Diário de Pequim") + "), e" : "<b>Fica de fora</b>") + " quem não tem emprego formal, que usa outro seguro público.</p>";
    return "<p>A conta supõe um <b>plano de saúde pelo emprego</b>, em que o patrão paga uma parte. Entram a parte do trabalhador na mensalidade e o que ainda se paga ao usar o plano, na média de quem tem menos de 65 anos.</p>" +
      "<p><b>Fica de fora quem não tem plano.</b> Nos EUA, 26,7 milhões de pessoas, 7,9% do país, passaram o ano de 2025 inteiro sem nenhuma cobertura (" + fora("https://www.census.gov/library/publications/2026/demo/p60-291.html", "Census, 2025") + "). Quem perde o emprego perde também a parte que o patrão paga: em 2025, o plano " + (f ? "da família custava US$ 26.993 por ano, em média, e o trabalhador pagava US$ 6.850" : "de uma pessoa custava US$ 9.325 por ano, em média, e o trabalhador pagava US$ 1.440") + " (" + fora("https://www.kff.org/health-costs/2025-employer-health-benefits-survey/", "KFF, 2025") + "). Quem compra um plano por conta própria, por não ter um acessível no emprego, pode receber ajuda do governo federal, conforme a renda (" + fora("https://www.irs.gov/credits-deductions/premium-tax-credit", "Receita dos EUA") + ").</p>" +
      "<p>A saúde pública de lá é para idosos, pessoas com deficiência e quem ganha pouco. Com o salário do meio daqui, " + (f ? "esta família passa do limite de renda para tê-la de graça ou com desconto, até para as crianças (" + fora("https://www.macpac.gov/wp-content/uploads/2026/01/EXHIBIT-35.-Medicaid-and-CHIP-Income-Eligibility-Levels-as-a-Percentage-of-the-Federal-Poverty-Level-for-Children-and-Pregnant-Women-by-State-2025.pdf", "MACPAC, julho de 2025") : "quem mora só não tem direito a ela (" + fora("https://www.kff.org/state-health-policy-data/state-indicator/medicaid-income-eligibility-limits-for-adults-as-a-percent-of-the-federal-poverty-level/", "KFF, janeiro de 2026")) + ").</p>";
  }
  // Quanto a saúde leva nas seis cidades de cada país, com os salários do estudo, na casa e com quem mora que estão escolhidos.
  function faixaSaude() {
    return "<p>Nas seis cidades de cada país, com os salários do estudo, a saúde pede por mês" + (base.g === "f" ? ", de cada adulto," : "") + " " + [["BR", "no Brasil"], ["CN", "na China"], ["US", "nos EUA"]].map(function (p) {
      var h = CIDADES.filter(function (l) { return l.pais === p[0]; }).map(function (l) { var r = faz(l, null, true); return r.horas.saude / r.quem; });
      return "<b>de " + n0(Math.min.apply(null, h)) + " a " + n0(Math.max.apply(null, h)) + " horas</b> " + p[1];
    }).join(", ").replace(/, (?=[^,]*$)/, " e ") + ".</p>";
  }
  function daCidade(d, k) {
    var l = d.l, r = faz(l, d.e), e = r.est, o = origem(l, k), cada = r.quem === 2, s = "<h4>" + bandeira(l.pais) + " " + esc(l.nome) + "</h4>";
    if (k === "salario") return s + '<p class="conta">' + din(l, r.renda / r.quem) + " na mão por mês ÷ " + n0(r.jornada) + " horas = <b>" + din(l, r.hora, 2) + " por hora</b></p>" + qualSalario(l, r) + "<p>" + esc(FERIAS[l.pais][0]) + "</p>" + semJuros(l, r) + links({ f: (meu[l.id] ? [] : o.f).concat([[FERIAS[l.pais][2], FERIAS[l.pais][1]]]) });
    if ((k === "creche" && e.c) || (k === "onibus" && e.o)) return s + "<p>Com a mudança ligada, esta parte sai da conta. Desligue para ver de onde vem o preço.</p>";
    s += '<p class="conta">' + din(l, r.dinheiro[k], r.dinheiro[k] < 10 ? 2 : 0) + " por mês ÷ " + din(l, r.hora, 2) + " por hora" + (cada ? " ÷ 2 adultos" : "") + " = <b>" + (pouco(r.horas[k] / r.quem) ? "menos de 1 hora" : n0(r.horas[k] / r.quem) + (Math.round(r.horas[k] / r.quem) === 1 ? " hora" : " horas")) + (cada ? " de cada um" : "") + "</b></p>";
    if (k === "casa") s += "<h5>Como se mora aqui</h5>" + posseDe(l) + "<h5>O que entra na conta</h5>";
    if (k === "casa") s += "<p>" + (e.m === 2 && l.pais === "BR" && !l.d.cond ? "Entra só o IPTU." : { BR: ["Entram a prestação média, com os seguros, " + (l.d && l.d.cond ? "o condomínio e o IPTU" : "e o IPTU") + ", já sem a parte que o FGTS paga.", l.d && l.d.cond ? "Entram o aluguel, o condomínio e o IPTU." : "Entram o aluguel e o IPTU.", "Entram só o condomínio e o IPTU."], CN: [l.d.partes.casa ? "Entram a prestação média e a taxa do prédio, já sem a parte que o fundo de habitação dos trabalhadores paga." : "Entra a prestação média, já sem a parte que o fundo de habitação dos trabalhadores paga.", "Entra o aluguel, sem a taxa do prédio.", l.d.partes.casa ? "Entra só a taxa do prédio." : "Não entra nada por mês."], US: ["Entram a prestação média, o imposto e o seguro. O preço é o de casas e apartamentos juntos, sem tamanho fixo.", "Entra o aluguel, já com luz, gás e água.", "Entram só o imposto e o seguro da casa. O imposto é calculado sobre o preço de casas e apartamentos juntos. Condomínio, onde existe, fica fora."] }[l.pais][e.m]) + "</p>";
    if (k === "casa" && l.pais === "BR" && !l.d.cond) s += "<p>O condomínio entra como zero: em " + esc(l.nome) + ", só " + n1(l.apto) + "% das moradias são apartamentos (" + CENSO + ").</p>";
    if (k === "casa" && l.pais === "CN" && !l.d.partes.casa) s += '<p>A taxa do prédio entra como zero: a conta é a do campo, e no campo de Shandong, a província, 94% das famílias moram em casa que elas mesmas construíram (<a href="https://www.stats.gov.cn/sj/pcsj/rkpc/7rp/zk/html/B0904c.jpg" target="_blank" rel="noopener">Censo da China, 2020</a>).</p>';
    if (k === "casa" && e.m === 2) {
      s += "<p>Vale para a casa quitada, herdada ou ganha. O que se pagou por ela e os consertos ficam fora da conta.</p>" + semJuros(l, r);
      if (l.d.cond) s += "<p>A conta usa o condomínio de um apartamento: " + semCondominio(d) + ". Em " + esc(l.nome) + ", " + n1(l.apto) + "% das moradias são apartamentos (" + CENSO + ").</p>";
      if (l.pais === "CN") s += "<p>Os 5% do salário que vão para o fundo de habitação continuam descontados. É dinheiro do trabalhador, mas sem prestação ele não abate nada nesta conta.</p>";
    }
    if (k === "casa" && trocada(l)) s += "<p>O estudo não achou dado de aluguel aqui: entra a casa financiada.</p>";
    if (k === "casa" && !e.m) {
      var juro = e.j ? ["", "7,5", "2,6"][e.j] : String(l.fin[1]).replace(".", ",");
      s += "<p>" + (e.b || e.j ? "Com as mudanças ligadas: " + (e.b ? "preço pelo custo da obra, " : "") + "financiamento" : "Financiamento") + " com " + l.fin[0] + "% de entrada, juro de " + juro + "% ao ano" + (l.pais === "BR" ? " mais a TR" : l.pais === "CN" ? ", com uma parte pelo fundo de habitação, a 2,6%" : "") + ", em " + l.fin[2] + " meses. A entrada fica fora da conta.</p>";
    }
    if (k === "contas" && e.m === 1 && l.pais === "US") s += "<p>Luz, gás e água já vêm no aluguel: aqui entram só celular e internet.</p>";
    if (k === "saude") s += saudeDe(l);
    if (!o || !o.t.length) return s;
    if (base.g === "f") s += "<p>" + (o.a.length ? "Dados de " + (o.a.length > 1 ? o.a[0] + " a " + o.a[o.a.length - 1] : o.a[0]) + ": " : "Tipo de dado: ") + o.t.join("; ") + "." + (o.e >= 1 ? " " + (o.e >= 100 ? "Tudo" : "Cerca de " + o.e + "% do valor") + " vem de outra cidade: " + o.o.map(esc).join(", ") + "." : "") + "</p>";
    return s + links(o);
  }
  function links(o) {
    return o.f.length ? "<ul>" + o.f.map(function (f) { return '<li><a href="' + esc(f[1]) + '" target="_blank" rel="noopener">' + esc(f[0]) + "</a></li>"; }).join("") + "</ul>" : "";
  }

  // ---------- endereço: #cidade/<A>, #cidade/<A>/<B> e #historia ----------
  // Voltar e avançar dentro da página não desfazem a escolha da casa nem de quem mora; um endereço novo traz as dele.
  var daPagina = false;
  window.addEventListener("popstate", function (e) { daPagina = !!(e.state && e.state.w); });
  function rota() {
    var marcas = location.hash.replace(/^#/, "").split("~"), h = marcas[0].split("/"), alvo = null, hist = h[0] === "historia", era = aberta, volta = daPagina;
    if (!daPagina && (marcas.length > 1 || h[0] === "cidade")) {
      base.m = marcas.indexOf("financiada") > 0 || marcas.indexOf("comprada") > 0 ? 0 : marcas.indexOf("semprestacao") > 0 ? 2 : 1;
      base.g = marcas.indexOf("so") > 0 ? "a" : "f";
    }
    daPagina = false;
    $("quem-" + base.g).checked = true;
    marcaHist();
    if (h[0] === "cidade" && POR[h[1]]) abre(h[1], POR[h[2]] ? h[2] : null);
    else if (!hist) aberta = par = null;
    else if (h[0] && !hist) { alvo = $(h[0]); hist = !!(alvo && alvo.closest("#v-historia")); }
    $("v-horas").hidden = hist;
    $("v-historia").hidden = !hist;
    lista();
    if (alvo && !alvo.closest("[hidden]")) alvo.scrollIntoView();
    else if (h[0] === "cidade" && aberta && largo.matches) { $("palco").scrollIntoView({ block: "start" }); aoLado(); }
    else if (h[0] === "cidade" && aberta) $("l-" + aberta).scrollIntoView({ block: "start" });
    else if (era && !hist) $("l-" + era).scrollIntoView({ block: "center" });
    else window.scrollTo({ top: 0, behavior: "instant" });
    // Depois do voltar do navegador, o foco do teclado fica na cidade, e não no começo da página.
    if (volta && !hist && document.activeElement === document.body && (aberta || era)) $("l-" + (aberta || era)).focus({ preventScroll: true });
    endereco();
  }
  window.addEventListener("hashchange", rota);

  // ---------- as barras da história: cada uma parte de onde estava no passo anterior e encolhe até a conta nova ----------
  var calmo = window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches, alvos = document.querySelectorAll(".hist [data-anima],.hist .passo");
  function solta(el) { todos("[data-ate]", function (x) { x.style.width = x.getAttribute("data-ate"); }, el); }
  if ("IntersectionObserver" in window && !calmo) {
    todos(".hist [data-anima] .trilho i,.hist [data-anima] .t i,.hist .passo .cheio", function (x) {
      x.setAttribute("data-ate", x.style.width);
      x.style.transition = "none";
      x.style.width = (x.getAttribute("data-de") || 0) + "%";
      x.offsetWidth;
      x.style.transition = "";
    });
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { setTimeout(function () { solta(e.target); }, 250); io.unobserve(e.target); } });
    }, { threshold: 0.4 });
    [].forEach.call(alvos, function (a) { io.observe(a); });
    window.addEventListener("beforeprint", function () { [].forEach.call(alvos, solta); });
  }
  window.addEventListener("beforeprint", function () { $("t-det").open = true; });
  rota();
})();
