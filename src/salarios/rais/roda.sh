#!/usr/bin/env bash
# Baixa os arquivos de vínculos da RAIS 2025 (microdados públicos do PDET, Ministério do Trabalho),
# guarda os vínculos dos 5 municípios brasileiros da fase 1 e só apaga o .7z se o extrato saiu com linhas.
# Uso: bash src/salarios/rais/roda.sh <pasta_de_trabalho_fora_do_repositorio>
# Códigos IBGE (6 dígitos): São Paulo 355030, Capivari 351040, Belo Horizonte 310620,
# Bom Jardim (PE) 260220, Itacoatiara 130190, Palhoça (SC) 421190 (E108; arquivo do Sul, 705 MB, baixado em 20/12/2026).
set -u -o pipefail
B="$1"
AQUI="$(cd "$(dirname "$0")" && pwd)"
Z="/c/Program Files/7-Zip/7z.exe"
mkdir -p "$B/baixados" "$B/extratos"
for par in "SP:355030,351040" "MG_ES_RJ:310620" "NORDESTE:260220" "NORTE:130190" "SUL:421190"; do
  arq="${par%%:*}"; cods="${par#*:}"
  z="$B/baixados/$arq.7z"; out="$B/extratos/rais2025_$arq.csv"
  if [ -s "$out" ]; then echo "$arq já extraído"; continue; fi
  if [ ! -s "$z" ]; then
    url="ftp://ftp.mtps.gov.br/pdet/microdados/RAIS/2025/RAIS_VINC_PUB_${arq}.7z"
    echo "baixando $arq ($(date +%H:%M))"
    curl -s -m 7200 -o "$z.parcial" "$url" && mv "$z.parcial" "$z" || { echo "FALHA download $arq"; rm -f "$z.parcial"; continue; }
  fi
  echo "$arq baixado: $(wc -c < "$z") bytes ($(date +%H:%M))"
  if "$Z" e -so "$z" 2>/dev/null | python -I "$AQUI/filtra.py" "$out" "$cods"; then
    rm -f "$z"; echo "$arq apagado"
  else
    rm -f "$out"; echo "FALHA filtro $arq; .7z mantido em $z"
  fi
done
echo "FIM ($(date +%H:%M))"
