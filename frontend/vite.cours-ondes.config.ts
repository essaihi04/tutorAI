// Construction à part de la page publique du cours des ondes (https://moalim.online/cours-ondes/).
// Usage : npx vite build --config vite.cours-ondes.config.ts --outDir <dossier>  (voir scripts/publier_cours_ondes.py)
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// Les titres des cours, lus à la construction (9 décembre 2026). Avant, la page les prenait par un import groupé
// immédiat des JSON : tous les cours entiers (≈ 22 Mo) partaient dans le fichier d'entrée (18 Mo, 4,1 Mo compressés,
// 10 s d'écran noir). Ici seul le champ `title` est embarqué ; chaque cours reste téléchargé à la demande.
const DOSSIER_COURS = resolve(__dirname, '../backend/data/courses')
const titresCours = () => ({
  name: 'titres-cours',
  resolveId: (id: string) => (id === 'virtual:titres-cours' ? '\0virtual:titres-cours' : null),
  load(id: string) {
    if (id !== '\0virtual:titres-cours') return null
    const titres: Record<string, string> = {}
    for (const f of readdirSync(DOSSIER_COURS)) {
      if (!/^[a-z]+_ch\d+_.+\.json$/.test(f) || /_course_v1\.json$|_script_/.test(f)) continue
      try { titres[f.replace(/\.json$/, '')] = String(JSON.parse(readFileSync(resolve(DOSSIER_COURS, f), 'utf-8')).title || '') } catch { /* fichier illisible : le titre retombe sur l'identifiant */ }
    }
    return `export default ${JSON.stringify(titres)}`
  },
})

export default defineConfig({
  base: '/cours-ondes/',
  plugins: [react(), tailwindcss(), titresCours()],
  publicDir: false,   // les médias sont copiés un à un par le script de publication
  build: {
    emptyOutDir: true,
    rollupOptions: { input: 'cours-ondes.html' },
  },
})
