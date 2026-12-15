# =============================================================
# Moalim — IndexNow : prévient Bing (donc Copilot), Yandex et les autres moteurs partenaires
# qu'une page a changé. Un seul envoi suffit : les moteurs se transmettent l'information.
#
# À lancer APRÈS le déploiement, seulement pour les pages modifiées depuis la date donnée :
#   powershell -ExecutionPolicy Bypass -File deploy/submit-indexnow.ps1 -Depuis 2026-12-15
#   ... -Essai   montre la liste sans rien envoyer
# Les adresses viennent du sitemap en ligne : rien à tenir à jour ici.
# =============================================================
param(
  [Parameter(Mandatory = $true)][datetime]$Depuis,
  [string]$Sitemap = "https://moalim.online/sitemap.xml",
  [switch]$Essai
)
$ErrorActionPreference = "Stop"
$cle = "a7f3c89e2d4b16058fc91ab3e7d204cb"

[xml]$plan = (New-Object System.Net.WebClient).DownloadString($Sitemap)
$urls = @($plan.urlset.url | Where-Object { [datetime]$_.lastmod -ge $Depuis } | ForEach-Object { $_.loc })
Write-Host "$($urls.Count) page(s) modifiée(s) depuis le $($Depuis.ToString('yyyy-MM-dd')) :"
$urls | ForEach-Object { Write-Host "  $_" }
if ($Essai -or $urls.Count -eq 0) { return }

$corps = @{ host = "moalim.online"; key = $cle; keyLocation = "https://moalim.online/$cle.txt"; urlList = $urls } | ConvertTo-Json
$rep = Invoke-WebRequest -UseBasicParsing -Uri "https://api.indexnow.org/indexnow" -Method POST -Body ([Text.Encoding]::UTF8.GetBytes($corps)) -ContentType "application/json; charset=utf-8"
Write-Host "Réponse IndexNow : $($rep.StatusCode) (200 ou 202 = reçu)"
