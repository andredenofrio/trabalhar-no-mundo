#!/bin/sh
# Teste do C14 (emenda E21) no check.mjs site. Uso: sh tools/teste-c14.sh "$PWD" a partir da raiz.
# Página com nome antigo falha; página com os nomes públicos passa nessa parte.
set -u
REPO="$1"; T=$(mktemp -d)
mkdir -p "$T/tools" "$T/site" "$T/out"
cp "$REPO/tools/check.mjs" "$T/tools/"
printf 'recorte,familia,cenario,dlh_horas\n' > "$T/out/dlh.csv"
ok=0
# Caso 1: nomes antigos e "científico" devem ser apontados
printf '<title>DWWF</title><p>O DLH do Denófrio, um método científico.</p>' > "$T/site/metodo.html"
printf '<p>DWI</p>' > "$T/site/questionario.html"
out=$(node "$T/tools/check.mjs" site 2>&1)
for termo in "DWWF" "DLH" "DWI" "Denófrio" "científic"; do
  echo "$out" | grep -q "C14.*$termo\|$termo.*C14" || { echo "FALHOU: não apontou $termo"; ok=1; }
done
echo "$out" | grep -q "não cita WWF" || { echo "FALHOU: não cobrou WWF"; ok=1; }
# Caso 2: página com WWF, LHM e WIM não recebe erro de nome
printf '<p>Work &amp; Wellbeing Framework (WWF): Living Hours Method (LHM) e Work Index Method (WIM). Baixe dlh.csv.</p>' > "$T/site/metodo.html"
printf '<p>WWF</p>' > "$T/site/questionario.html"
out=$(node "$T/tools/check.mjs" site 2>&1)
echo "$out" | grep -q "C14\|não cita" && { echo "FALHOU: acusou nome numa página certa"; echo "$out"; ok=1; }
rm -rf "$T"
[ $ok = 0 ] && echo "TESTE NOMES OK"
exit $ok
