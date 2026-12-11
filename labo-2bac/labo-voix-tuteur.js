/* ============================================================ voix « Bodi » et tuteur 3D de la démonstration (déc. 2026)
   Ajouté à chaque manip qui a une démonstration par scripts/publier_labo.py (avec le fichier labo-2bac/voix/<manip>.json
   placé avant ce script dans window.__VOIX). Rien à changer dans les manips : la publication ajoute deux crochets.
   - `LabVoix.avant(i, k)` est appelé au début de chaque étape de runDemo : il attend que la phrase de l'étape précédente
     soit finie (la démo ne passe jamais à un geste que la voix n'a pas encore annoncé), puis lance la ou les phrases de
     l'étape i (repérées par le nom d'étape k, sinon par le numéro). La phrase démarre quand le texte de l'étape s'affiche,
     le geste suit ~1,5 s plus tard : ce que la voix dit se voit au même instant.
   - Audio : un MP3 par phrase (champ `mp3` posé par labo-2bac/voix/poser_audio.py une fois l'audio généré en local avec la
     voix Bodi). Tant qu'il manque, la phrase s'affiche en sous-titre pendant une durée calculée sur sa longueur. Aucun
     fichier absent n'est demandé au serveur (pas d'erreur 404 dans la console).
   - Pause, « Étape suivante » (coupe la phrase), vitesse ×1/×2/×4 (lecture ×1,5/×2 au plus) et « Continuer moi-même »
     (silence) suivent les commandes de la démo (ST.demoPaused, ST.demoFF, ST.demoSpeed, ST.demo).
   - Tuteur 3D : le professeur Moalim (/media/avatar/moalim-professeur.glb, clips Idle et Talking) dans l'en-tête du panneau
     de démonstration, à gauche ; il parle (Talking, moustache, clignements) pendant chaque phrase. Repli : son portrait,
     puis un pictogramme. Il ne masque jamais l'expérience : pendant la démo, la caméra de la paillasse est décalée et
     réduite (setViewOffset) pour que toute la vue tienne dans la zone libre à droite du panneau (sous le bandeau sur un
     téléphone en portrait), et le tuteur rapetisse sur petit écran (téléphone en paysage ≈ 724 × 350 compris). */
(function () {
  "use strict";
  const DATA = window.__VOIX || { phrases: [] };
  const TOUTES = (DATA.phrases || []).filter((p) => p && p.texte);
  /* phrases à rôle (11/12/2026) : présentation à l'ouverture, fiche (principe, utilité, essentiel), évaluation (énoncé,
     explication de la question n), phrases communes (voix/_commun.json : essai, fin, bilan) ; les autres sont la démo */
  const PH = TOUTES.filter((p) => !p.role);
  const role = (r, q) => TOUTES.find((p) => p.role === r && (q == null || p.q === q)) || null;
  const absolu = (mp3) => { try { return mp3 ? new URL(mp3, location.href).href : undefined; } catch (e) { return undefined; } };
  const lab = () => window.__lab || {};
  const st = () => lab().ST || {};
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let queue = [], playing = null, runner = null, gen = 0, etapeCourante = null;

  /* ---------------------------------------------------------------- le professeur à droite de l'écran, libre (comme dans le cours)
     Une colonne à droite : la bulle (ce qu'il dit, ses réponses, la fiche, l'évaluation), les commandes, puis le professeur en
     3D qui flotte, se déplace dans sa colonne (vers la hauteur de l'objet qu'il montre) et qu'on peut glisser de l'autre côté
     de l'écran. La caméra de la paillasse est décalée pour que la colonne ne masque jamais l'expérience. Le panneau de la
     démonstration et les étapes du guide sont masqués par défaut (boutons 📋 et 🧭 pour les afficher). */
  const css = document.createElement("style");
  css.textContent = `
#prof3d{position:fixed;right:max(10px,env(safe-area-inset-right,0px));top:calc(60px + env(safe-area-inset-top,0px));bottom:calc(64px + env(safe-area-inset-bottom,0px));width:300px;display:flex;flex-direction:column;justify-content:flex-end;gap:6px;z-index:6;pointer-events:none}
#prof3d.gauche{right:auto;left:max(10px,env(safe-area-inset-left,0px))}
#prof3d>*{pointer-events:auto}
#prof3d[hidden]{display:none}
#prof3d{--avw:180px;--avh:230px}
#prof3d.replie{width:var(--avw)}
#prof3d.replie .bw,#prof3d.replie .ctl{display:none}
#prof3d .stage{width:100%}
#prof3d .bulle{position:absolute;top:-4px;right:6px;width:26px;height:26px;border-radius:50%;border:1px solid var(--accent);background:var(--glass);color:var(--fg);font-size:13px;line-height:24px;padding:0;cursor:pointer;pointer-events:auto;display:none}
#prof3d.replie .bulle{display:block}
#prof3d.replie.parle .bulle{animation:tutRec 1s infinite}
#prof3d.gauche .bulle{right:auto;left:6px}
#prof3d .bw{flex:0 1 auto;min-height:0;overflow:auto;background:var(--glass);border:1px solid var(--line);border-radius:14px 14px 4px 14px;padding:8px 10px;backdrop-filter:blur(10px);box-shadow:0 10px 30px rgba(0,0,0,.4)}
#prof3d.gauche .bw{border-radius:14px 14px 14px 4px}
#prof3d .bw.on{border-color:var(--good)}
#prof3d .kk{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:var(--muted);font-weight:700;margin-bottom:2px}
#prof3d .kk:empty{display:none}
#prof3d .bul{font-size:14px;line-height:1.45;unicode-bidi:plaintext}
#prof3d .bul:empty::before{content:"…";color:var(--muted)}
#prof3d .bul .fr{display:block;color:var(--muted);font-size:12.5px;margin-top:4px;unicode-bidi:plaintext}
#prof3d .snd{display:block;text-align:right;font-size:10.5px;color:var(--muted);font-family:var(--f-mono,monospace)}
#prof3d .ctl{display:flex;flex-wrap:wrap;gap:4px;justify-content:flex-end}
#prof3d.gauche .ctl{justify-content:flex-start}
#prof3d .ctl button,#prof3d .qz button{border:1px solid var(--line);background:var(--glass);color:var(--fg);border-radius:999px;padding:4px 9px;font:inherit;font-size:12.5px;cursor:pointer;backdrop-filter:blur(8px)}
#prof3d .ctl button:hover,#prof3d .qz button:hover{border-color:var(--accent)}
#prof3d .stage{flex:none;height:var(--avh);position:relative;pointer-events:none}
#prof3d .av{position:absolute;right:0;bottom:0;width:var(--avw);height:var(--avh);cursor:grab;touch-action:none;pointer-events:auto;filter:drop-shadow(0 12px 16px rgba(0,0,0,.45));transition:right .9s cubic-bezier(.3,.7,.3,1)}
#prof3d.gauche .av{right:auto;left:0}
#prof3d .av canvas,#prof3d .av img{width:100%;height:100%;display:block;object-fit:contain}
#prof3d .av .em{position:absolute;inset:0;display:grid;place-items:center;font-size:64px}
#prof3d .mute{position:absolute;right:2px;bottom:2px;width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:rgba(0,0,0,.5);color:var(--fg);font-size:12px;line-height:24px;padding:0;cursor:pointer;pointer-events:auto}
#prof3d .qz{margin-top:6px;font-size:13.5px}#prof3d .qz .ch{display:flex;flex-direction:column;gap:5px;margin-top:6px}#prof3d .qz .ch button{border-radius:10px;text-align:left}
#prof3d .qz .ok{border-color:var(--good)!important;background:rgba(46,204,113,.18)!important}#prof3d .qz .ko{border-color:#e74c3c!important;background:rgba(231,76,60,.18)!important}
#prof3d .fiche h4{margin:6px 0 2px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--accent)}#prof3d .fiche ul{margin:2px 0;padding-left:18px}#prof3d .fiche p{margin:2px 0}
#askBar{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom,0px));z-index:8;width:min(520px,calc(100vw - 28px));display:flex;justify-content:center;pointer-events:none}
#askBar>*{pointer-events:auto}
#askBar .open{border:1px solid var(--accent);background:var(--glass);color:var(--fg);border-radius:999px;padding:9px 18px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.4);white-space:nowrap}
#askBar .open:hover{background:rgba(255,197,77,.15)}
#askBar form.ask{display:flex;gap:5px;width:100%;margin:0;padding:6px;background:var(--glass);border:1px solid var(--accent);border-radius:999px;backdrop-filter:blur(10px);box-shadow:0 8px 24px rgba(0,0,0,.4)}
#askBar .ask input{flex:1;min-width:0;background:rgba(0,0,0,.3);border:1px solid var(--line);border-radius:999px;color:var(--fg);font:inherit;font-size:13.5px;padding:6px 10px;unicode-bidi:plaintext}
#askBar .ask button{flex:none;width:32px;height:32px;border-radius:50%;border:1px solid var(--line);background:rgba(255,255,255,.07);color:var(--fg);cursor:pointer;font-size:14px;padding:0}
#askBar .ask button.rec{background:#c0392b;border-color:#e74c3c;animation:tutRec 1s infinite}
#askBar form[hidden],#askBar .open[hidden]{display:none}
@keyframes tutRec{50%{opacity:.6}}
@media (max-height:560px){#prof3d{width:240px;top:calc(54px + env(safe-area-inset-top,0px));bottom:calc(52px + env(safe-area-inset-bottom,0px))}#prof3d{--avw:96px;--avh:120px}#prof3d .bul{font-size:13px;line-height:1.35}#prof3d .ctl button{padding:3px 7px;font-size:11.5px}}
@media (max-height:420px){#prof3d{width:210px;bottom:calc(44px + env(safe-area-inset-bottom,0px))}#prof3d{--avw:68px;--avh:84px}#prof3d .bw{padding:6px 8px}#prof3d .ctl .lb{display:none}#prof3d .ctl button{padding:3px 7px}#prof3d .bul{font-size:12.5px}#prof3d .bul .fr{font-size:11.5px}#askBar{bottom:6px}#askBar .open{padding:5px 12px;font-size:12.5px}#askBar .ask button{width:28px;height:28px}#askBar .ask input{padding:4px 8px;font-size:12.5px}}
@media (max-width:640px){#prof3d{width:min(260px,62vw);top:auto;max-height:46vh}#prof3d{--avw:72px;--avh:90px}#prof3d .bul{font-size:12.5px}}
/* panneaux de la démo et du guide sur téléphone (déc. 2026) : compacts, jamais plus larges que l'écran ; l'explication longue reste dans la bulle du prof */
@media (max-height:560px),(max-width:640px){#demo,#instr{box-sizing:border-box!important;padding:8px 10px!important;border-radius:12px!important;max-height:calc(100vh - 70px)!important}#demo{width:min(300px,calc(100vw - 28px))!important}#instr{width:min(250px,calc(100vw - 28px))!important}#demo .dh{flex-direction:row!important;align-items:center!important;gap:8px!important;margin-bottom:2px!important}#demo .n,#instr .n{font-size:11px!important;padding:2px 7px!important}#demo .k,#instr .k{font-size:10.5px!important}#demo .t,#instr .t{font-size:13px!important;line-height:1.32!important;display:-webkit-box!important;-webkit-box-orient:vertical;-webkit-line-clamp:4;overflow:hidden}#demo .w{display:none!important}#instr .v{font-size:17px!important}#demo .b,#instr .b{flex-direction:row!important;flex-wrap:wrap!important;gap:4px!important;margin-top:6px!important}#demo .b .sb,#instr .b .sb{width:auto!important;font-size:11.5px!important;padding:4px 8px!important;min-height:0!important;line-height:1.2!important}#demo .bar{margin-top:6px!important}}
@media (max-height:420px){#demo{width:min(270px,calc(100vw - 28px))!important}#demo .t,#instr .t{font-size:12.5px!important;-webkit-line-clamp:3}#dSpeed{display:none!important}}
@media (max-width:640px) and (min-height:561px){#demo,#instr{width:calc(100vw - 28px)!important}}
/* barre du haut en portrait : elle défile au doigt au lieu de couper les derniers boutons */
@media (max-width:640px){#top{overflow-x:auto!important;overflow-y:hidden!important;scrollbar-width:none;pointer-events:auto!important;gap:8px!important;padding-left:10px!important;padding-right:10px!important}#top::-webkit-scrollbar{display:none}#top>*{flex:none!important}#top .labnav select{max-width:150px}}`;
  document.head.appendChild(css);
  let box, bul, av, snd, kk, ctlz, inp, mic, stage;
  function mount() {
    if (box) return true;
    const top = document.getElementById("top"); if (!top) return false;
    box = document.createElement("div"); box.id = "prof3d"; box.className = "tut replie";
    box.innerHTML = '<div class="bw"><div class="kk"></div><div class="bul" dir="auto" aria-live="polite"></div><div class="zone"></div><span class="snd"></span></div>'
      + '<div class="ctl"></div><div class="stage"><div class="av" title="Le professeur Moalim : glisse-le de l\'autre côté de l\'écran"><button class="mute" type="button" title="Couper / remettre la voix">🔊</button></div><button class="bulle" type="button" title="Voir ce que dit le professeur">💬</button></div>';
    document.body.append(box);
    av = box.querySelector(".av"); bul = box.querySelector(".bul"); snd = box.querySelector(".snd"); kk = box.querySelector(".kk"); ctlz = box.querySelector(".ctl"); stage = box.querySelector(".stage");
    try { if (localStorage.getItem("labProfCote") === "gauche") box.classList.add("gauche"); } catch (e) {}
    /* les questions : un bouton en bas, au milieu ; il s'ouvre en champ de saisie + micro */
    const bar = document.createElement("div"); bar.id = "askBar";
    bar.innerHTML = '<button type="button" class="open">💬 Pose ta question au prof</button><form class="ask" autocomplete="off" hidden><input type="text" dir="auto" maxlength="400" placeholder="Ta question (écris, ou 🎤 pour parler)…" aria-label="Ta question au professeur"><button type="button" class="mic" title="Poser la question à voix haute">🎤</button><button type="submit" title="Envoyer">➤</button><button type="button" class="x" title="Fermer">✕</button></form>';
    document.body.append(bar);
    const fo = bar.querySelector("form"), ob = bar.querySelector(".open");
    inp = fo.querySelector("input"); mic = fo.querySelector(".mic");
    const ouvreQ = (on) => { fo.hidden = !on; ob.hidden = on; if (on) setTimeout(() => inp.focus({ preventScroll: true }), 30); };
    ob.onclick = () => ouvreQ(true); fo.querySelector(".x").onclick = () => ouvreQ(false);
    Prof.ouvreQ = ouvreQ;
    fo.onsubmit = (e) => { e.preventDefault(); const q = inp.value.trim(); if (q) { inp.value = ""; Prof.demander(q); } };
    mic.onclick = () => Prof.micro();
    const b = document.createElement("button"); b.className = "ib"; b.type = "button"; b.id = "btnProf"; b.textContent = "🧑‍🏫 Prof"; b.title = "Afficher ou masquer le professeur";
    b.onclick = () => Prof.ouvrir(box.hidden); const ref = document.getElementById("btnPanel"); if (ref) ref.before(b); else top.append(b);
    box.querySelector(".bulle").onclick = (e) => { e.stopPropagation(); Prof.bulle(true); };
    const mute = box.querySelector(".mute");
    mute.onclick = (e) => { e.stopPropagation(); LabVoix.muet = !LabVoix.muet; mute.textContent = LabVoix.muet ? "🔇" : "🔊"; if (playing && playing.audio) playing.audio.muted = LabVoix.muet; if (Prof.audio) Prof.audio.muted = LabVoix.muet; try { localStorage.setItem("labVoixMuet", LabVoix.muet ? "1" : ""); } catch (er) {} };
    try { LabVoix.muet = !!localStorage.getItem("labVoixMuet"); mute.textContent = LabVoix.muet ? "🔇" : "🔊"; } catch (er) {}
    /* on le glisse : lâché dans la moitié gauche de l'écran, il va à gauche ; sinon à droite */
    let drag = null;
    av.addEventListener("pointerdown", (e) => { if (e.target.closest(".mute")) return; drag = { x: e.clientX, y: e.clientY, moved: false }; av.setPointerCapture(e.pointerId); av.style.cursor = "grabbing"; });
    av.addEventListener("pointermove", (e) => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true; av.style.transform = `translate(${dx}px,${dy}px)`; });
    const lache = (e) => { if (!drag) return; const moved = drag.moved; drag = null; av.style.transform = ""; av.style.cursor = "";
      if (moved) { const g = e.clientX < innerWidth / 2; box.classList.toggle("gauche", g); try { localStorage.setItem("labProfCote", g ? "gauche" : "droite"); } catch (er) {} mine = null; }
      else Prof.bulle(box.classList.contains("replie")); };
    av.addEventListener("pointerup", lache); av.addEventListener("pointercancel", lache);
    Prof.boutons();
    { const nx = document.getElementById("dNext"); if (nx && !document.getElementById("dPrev")) {   // panneau de la démo : ⏮ à côté de ⏭
      const pv = document.createElement("button"); pv.className = "sb"; pv.type = "button"; pv.id = "dPrev"; pv.textContent = "⏮ Étape précédente"; pv.title = "Revenir à l'étape précédente";
      pv.onclick = () => Prof.etapePrecedente(); nx.before(pv); } }
    Tuteur.init(av);
    return true;
  }
  function placer() { if (!box) return; Prof.majCtl(); }


  /* ---------------------------------------------------------------- lecture des phrases */
  /* (11/12/2026) les phrases d'une étape se trouvent par son numéro (`etape`, tenu à jour quand la démo change) ; le nom
     `k` ne sert plus qu'en secours : une étape renommée ne doit jamais rester muette */
  function phrasesOf(i, k) {
    let l = PH.filter((p) => p.etape === i + 1);
    if (!l.length && k) l = PH.filter((p) => p.k && p.k === k);
    return l;
  }
  /* (11/12/2026) le navigateur refuse le son tant qu'on n'a pas touché la page : on le dit, et la phrase refusée ATTEND
     le premier toucher pour être dite (avant, elle passait en sous-titre muet : l'élève devait aller à l'étape suivante
     puis revenir pour l'entendre) */
  let bloque = false;
  function sonBloque() {
    if (bloque) return; bloque = true;
    const libre = () => { bloque = false; removeEventListener("pointerdown", libre, true); removeEventListener("keydown", libre, true); };
    addEventListener("pointerdown", libre, true); addEventListener("keydown", libre, true);
  }
  const dureeSousTitre = (t) => Math.max(2.4, t.split(/\s+/).length * 0.42 + 0.6);
  async function play(p, g) {
    const S = st(); if (!S.demo || g !== gen) return;
    if (!mount()) return;
    bul.textContent = p.texte; bul.classList.add("on"); Tuteur.parle(true);
    let audio = null, failed = !p.mp3;
    if (p.mp3) {
      audio = new Audio(p.mp3); audio.muted = !!LabVoix.muet; audio.preload = "auto";
      audio.addEventListener("error", () => { failed = true; }, { once: true });
      snd.textContent = "voix Bodi";
    } else snd.textContent = "sous-titre (audio à venir)";
    playing = { p, audio, t: 0, dur: dureeSousTitre(p.texte) }; p._dit = performance.now();
    let started = false, last = performance.now(), enCours = false, refus = false;
    while (g === gen) {
      const s = st(), now = performance.now(), dt = (now - last) / 1000; last = now;
      if (!s.demo || s.demoFF) break;
      const mul = Math.min(s.demoSpeed || 1, 4);
      if (audio && !failed && refus) {                     // son refusé : la phrase attend le premier toucher
        snd.textContent = "🔇 touche l'écran pour entendre le prof";
        if (!bloque) refus = false;
        Tuteur.niveau = 0; await sleep(80); continue;
      }
      if (audio && !failed) {
        audio.playbackRate = Math.min(mul, 2) === 1 ? 1 : Math.min(mul === 2 ? 1.5 : 2, 2);
        if (s.demoPaused) { if (!audio.paused) audio.pause(); }
        else if (audio.paused && !audio.ended && !enCours) {
          enCours = true; snd.textContent = "voix Bodi";
          const pr = audio.play();
          if (pr && pr.then) pr.then(() => { enCours = false; }, (er) => { enCours = false; if (er && er.name === "NotAllowedError") { refus = true; sonBloque(); } else if (!(er && er.name === "AbortError")) failed = true; });
          else enCours = false;
          started = true;
        }
        if (audio.ended) break;
        if (failed) { audio = null; playing.t = 0; snd.textContent = bloque ? "🔇 touche l'écran pour entendre le prof" : "sous-titre"; continue; }
      } else {
        if (!s.demoPaused) playing.t += dt * mul;
        if (playing.t >= playing.dur) break;
      }
      Tuteur.niveau = s.demoPaused ? 0 : 1;
      await sleep(80);
    }
    if (audio) { try { audio.pause(); } catch (e) {} }
    playing = null; Tuteur.parle(false); if (bul) bul.classList.remove("on");
    void started;
  }
  function startQueue(list) {
    const g = gen; queue = list.slice();
    runner = (async () => { while (queue.length && g === gen) { const p = queue.shift(); await play(p, g); if (g === gen && queue.length) await sleep(250); } })();
    return runner;
  }
  function stopAll() { gen++; queue = []; if (playing && playing.audio) try { playing.audio.pause(); } catch (e) {} playing = null; Tuteur.parle(false); if (bul) bul.classList.remove("on"); }

  const LabVoix = window.LabVoix = {
    muet: false,
    phrases: PH,
    /* appelé au début de l'étape i (avant l'affichage de son texte) */
    async avant(i, k) {
      mount(); placer(); Prof.taireVoix();
      const S0 = st();
      if (Prof.depuis != null) {                                  // « montre-moi l'étape k » : les étapes d'avant passent en accéléré, sans voix
        if (i < Prof.depuis) { if (S0.demoSpeed !== 12) { Prof.vitesse = S0.demoSpeed || 1; S0.demoSpeed = 12; } if (bul) bul.textContent = "Je prépare la paillasse jusqu'à l'étape « " + (Prof.kDepuis || i + 1) + " »…"; return; }
        if (i === Prof.depuis && Prof.vitesse) { S0.demoSpeed = Prof.vitesse; Prof.vitesse = null; }
        if (i >= Prof.depuis && Prof.jusqua == null) Prof.depuis = null;   // « étape précédente » : la démo reprend normalement d'ici
      }
      if (Prof.jusqua != null && i > Prof.jusqua) {             // l'étape demandée est montrée : la démo s'arrête, la paillasse reste là
        { const g = gen; while (g === gen && (queue.length || playing) && st().demo) await sleep(80); }
        Prof.depuis = Prof.jusqua = null; Prof.ctl("stopDemo"); return;
      }
      if (runner) { const g = gen; while (g === gen && (queue.length || playing) && st().demo && !st().demoFF) await sleep(80); }
      const S = st(); if (!S.demo) { stopAll(); return; }
      if (S.demoFF || (queue.length || playing)) stopAll();
      gen++;
      if (i === 0 && !(Prof.depuis > 0)) {
        if (bul) bul.textContent = "";
        /* (11/12/2026, demande de l'utilisateur) la démonstration commence TOUJOURS par la voix d'entrée (étape 0), même si
           la présentation a été dite à l'ouverture : avant, elle était sautée et la démo partait sur la deuxième piste */
        const intro = PH.filter((p) => p.etape === 0);
        { const d = document.getElementById("demo"), q = (c) => d && d.querySelector(c); if (q(".n")) q(".n").textContent = "Démo"; if (q(".k")) q(".k").textContent = "Introduction"; if (q(".t")) q(".t").textContent = document.title; if (q(".w")) q(".w").innerHTML = ""; }
        if (intro.length) { await startQueue(intro); if (!st().demo) return; }
        gen++;
      }
      Tuteur.hoche();
      const l = phrasesOf(i, k); l.forEach((p) => { p._dit = 0; });
      etapeCourante = { i, l, g: gen };
      startQueue(l);
    },
    /* synchronisation parole / geste (11/12/2026) : appelé juste avant le geste de l'étape i (s.run) ; le geste attend
       le début de la phrase qui le décrit (`geste: true`, sinon la 1ʳᵉ de l'étape) et ~0,3 s de plus, pour que ce qui est
       dit se voie au même instant. Sans voix (phrase absente, étape passée en accéléré, démo arrêtée) : tout de suite. */
    async geste(i) {
      const e = etapeCourante; if (!e || e.i !== i || !e.l.length || Prof.depuis != null && i < Prof.depuis) return;
      const cible = e.l.find((p) => p.geste) || e.l[0];
      while (st().demo && !st().demoFF && e.g === gen && !cible._dit && (queue.length || playing)) await sleep(60);
      if (!cible._dit || e.g !== gen) return;
      while (st().demo && !st().demoFF && st().demoPaused) await sleep(80);
      const reste = 300 - (performance.now() - cible._dit); if (reste > 0 && st().demo && !st().demoFF) await sleep(reste);
    },
    stop: stopAll,
  };

  /* la démo s'arrête (Quitter, Continuer moi-même, fin) : silence */
  setInterval(() => { const s = st(); if (!s.demo && (playing || queue.length)) stopAll(); if (!s.demo && bul && bul.textContent && !playing) { /* garde le dernier sous-titre */ } }, 300);

  /* ---------------------------------------------------------------- la paillasse reste visible à côté des panneaux
     Zone libre = l'écran moins la colonne du professeur (à droite ou à gauche), le panneau de démo ou les étapes du guide
     s'ils sont affichés (à gauche), ou le bloc du professeur en bas (téléphone en portrait). La vue de la paillasse est
     réduite et centrée dans cette zone (setViewOffset) ; la barre des questions est centrée sous elle. */
  let mine = null;
  const vis = (el) => el && !el.hidden && el.getClientRects().length ? el.getBoundingClientRect() : null;
  function zoneLibre() {
    const W = innerWidth, H = innerHeight, s = st(); let L = 0, R = W, T = 0, B = H;
    const P = vis(box), dd = s.demo ? vis(document.getElementById("demo")) : null, gi = vis(document.getElementById("instr"));
    const gauche = (r) => { if (r.width < W * 0.6 && r.left < W * 0.3) L = Math.max(L, Math.min(r.right + 8, W * 0.5)); else if (r.top < H * 0.35) T = Math.max(T, Math.min(r.bottom + 6, H * 0.5)); };
    if (dd) gauche(dd); if (gi && gi.width < W * 0.6) gauche(gi); const pp = vis(document.getElementById("pipMuscle")); if (pp) gauche(pp);   // incrustation d'une manip (myogramme : le muscle en direct)
    if (P) {
      if (P.top > H * 0.35) B = Math.min(B, Math.max(P.top - 6, H * 0.5));                           // bloc en bas (portrait)
      else if (P.left > W / 2) R = Math.min(R, Math.max(P.left - 8, W * 0.5));
      else L = Math.max(L, Math.min(P.right + 8, W * 0.5));
    }
    return { L, R, T, B, W, H };
  }
  function cadre() {
    const z0 = zoneLibre(), bar = document.getElementById("askBar");
    if (bar) { bar.style.left = (z0.L + z0.R) / 2 + "px"; bar.style.width = Math.max(200, Math.min(520, z0.R - z0.L - 20)) + "px"; }
    const c = window.__labCam; if (!c || !c.isPerspectiveCamera) return;
    if (c.view && c.view.enabled && (!mine || c.view.offsetX !== mine[0] || c.view.offsetY !== mine[1] || c.view.width !== mine[2])) { mine = null; return; } // la manip gère elle-même un décalage (microscope)
    const { L, R, T, B, W, H } = z0; let want = null;
    if (L > 0 || R < W || T > 0 || B < H) {
      const z = Math.min((R - L) / W, (B - T) / H), x0 = (L + R) / 2 - (W * z) / 2, y0 = (T + B) / 2 - (H * z) / 2;
      want = [-x0 / z, -y0 / z, W / z, H / z];
    }
    if (want) {
      if (!mine || want.some((v, i) => Math.abs(v - mine[i]) > 0.5)) { c.setViewOffset(W, H, want[0], want[1], want[2], want[3]); mine = want; }
    } else if (mine) { c.clearViewOffset(); mine = null; }
  }
  (function loop() { try { cadre(); } catch (e) {} requestAnimationFrame(loop); })();
  addEventListener("resize", () => { const c = window.__labCam; if (mine && c) c.clearViewOffset(); mine = null; });

  /* ---------------------------------------------------------------- le professeur Moalim en 3D */
  const Tuteur = {
    niveau: 0, talking: false, nod: 0,
    parle(on) { this.talking = on; const b = document.getElementById("prof3d"); if (b) b.classList.toggle("parle", !!on); },
    hoche() { this.nod = 1; this.saut = 1; },
    tete: 0,
    init(el) {
      if (this.el) return; this.el = el;
      const fallback = () => {
        if (this.dead) return; this.dead = true;
        if (this.R) { try { this.R.dispose(); } catch (e) {} if (this.R.domElement.parentNode) this.R.domElement.remove(); }
        const img = new Image(); img.alt = "Professeur Moalim"; img.src = "/media/avatar/moalim-professeur.png";
        img.onerror = () => { img.remove(); const em = document.createElement("div"); em.className = "em"; em.textContent = "🧑‍🏫"; el.prepend(em); };
        el.prepend(img);
      };
      const T = window.THREE;
      if (!T || !T.GLTFLoader || !/^https?:/.test(location.protocol)) { fallback(); return; }
      let R;
      try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { fallback(); return; }
      this.R = R; R.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.setClearColor(0x000000, 0);
      el.prepend(R.domElement);
      const scene = new T.Scene(), cam = new T.PerspectiveCamera(24, 0.8, 0.05, 50);
      scene.add(new T.HemisphereLight(0xffffff, 0x6b7280, 1.5));
      const key = new T.DirectionalLight(0xffffff, 2.0); key.position.set(-1.5, 2.8, 2.6); scene.add(key);
      const fill = new T.DirectionalLight(0xdbe4ff, 0.8); fill.position.set(1.8, 1.6, 2); scene.add(fill);
      const rim = new T.DirectionalLight(0xffffff, 0.7); rim.position.set(0, 2.4, -2.5); scene.add(rim);
      new T.GLTFLoader().load("/media/avatar/moalim-professeur.glb?v=8b07642460", (gltf) => {
        const model = gltf.scene; scene.add(model);
        model.updateMatrixWorld(true);
        // cadrage sur les sommets réellement déformés (three r128 ne calcule pas la boîte d'un maillage skinné) : haut du corps
        model.updateMatrixWorld(true);
        const box = new T.Box3(), v = new T.Vector3();
        model.traverse((o) => {
          o.frustumCulled = false; if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
          const pos = o.geometry.attributes.position, step = Math.max(1, Math.floor(pos.count / 1500));
          for (let k = 0; k < pos.count; k += step) { v.fromBufferAttribute(pos, k); if (o.isSkinnedMesh && o.boneTransform) o.boneTransform(k, v); box.expandByPoint(v.applyMatrix4(o.matrixWorld)); }
        });
        const c = box.getCenter(new T.Vector3()), hd = model.getObjectByName("Head");      // centré sur la tête (la boîte compte aussi des mèches et la blouse)
        if (hd) { const hp = hd.getWorldPosition(new T.Vector3()); c.x = hp.x; }
        model.position.x -= c.x; model.position.z -= c.z; model.position.y -= box.min.y; model.updateMatrixWorld(true);
        const y0 = model.position.y;
        // tout le corps, de la tête aux pieds, avec une marge pour le flottement, le petit saut et le balancement
        const H = box.max.y - box.min.y || 1, Lg = Math.max(box.max.x - box.min.x, box.max.z - box.min.z) || H, half = Math.tan(T.MathUtils.degToRad(12)), asp = 0.78,
          haut = H * 1.45, look = H * 0.68, dist = Math.max(haut / 2 / half, Math.min(Lg, H * 0.95) / 2 / (half * asp)) + (box.max.z - box.min.z) / 2;
        cam.near = dist / 50; cam.far = dist * 20; cam.updateProjectionMatrix();
        cam.position.set(dist * 0.06, look + H * 0.04, dist); cam.lookAt(0, look, 0);
        Tuteur.cadre = { H, Lg, bx: [box.min.x, box.max.x, box.min.z, box.max.z], cam: cam.position.toArray() }; window.__tuteur = Tuteur;
        const mixer = new T.AnimationMixer(model), clip = (n) => gltf.animations.find((a) => a.name === n);
        const idle = clip("Idle") ? mixer.clipAction(clip("Idle")) : null, talk = clip("Talking") ? mixer.clipAction(clip("Talking")) : null;
        if (idle) idle.play(); if (talk) { talk.setEffectiveWeight(0); talk.play(); }
        const bones = {}; model.traverse((o) => { if (o.isBone) bones[o.name] = o; });
        const morphs = []; model.traverse((o) => { if (o.morphTargetDictionary && o.morphTargetInfluences) morphs.push(o); });
        const X = new T.Vector3(1, 0, 0), Y = new T.Vector3(0, 1, 0), q = new T.Quaternion(), pq = new T.Quaternion();
        const rotW = (b, axis, a) => { if (!b) return; b.parent.getWorldQuaternion(pq); q.setFromAxisAngle(axis, a); const inv = pq.clone().invert(); b.quaternion.premultiply(inv.multiply(q).multiply(pq)); b.updateMatrixWorld(true); };
        const rest = ["Nose", "Moustache", "Head"].filter((n) => bones[n]).map((n) => [bones[n], bones[n].quaternion.clone()]);
        let w = 0, mouth = 0, blinkT = 2.5, blink = 0, tAcc = 0, last = performance.now(), nodT = 0;
        this.render = () => {
          const now = performance.now(), dt = Math.min(0.1, (now - last) / 1000); last = now; tAcc += dt;
          const goal = this.talking && this.niveau ? 1 : 0; w += (goal - w) * Math.min(1, dt * 4);
          if (idle) idle.setEffectiveWeight(1 - w * 0.85); if (talk) talk.setEffectiveWeight(w);
          rest.forEach(([b, q0]) => b.quaternion.copy(q0));                   // pose de repos, puis le clip (si l'os est animé), puis les gestes
          mixer.update(dt); model.updateMatrixWorld(true);
          // syllabes : la moustache se soulève et retombe (enveloppe pseudo-aléatoire tant que la phrase est dite)
          const env = this.talking && this.niveau ? 0.35 + 0.65 * Math.abs(Math.sin(tAcc * 11.3) * Math.sin(tAcc * 4.1 + 1.3)) : 0;
          mouth += (env - mouth) * Math.min(1, dt * 18);
          rotW(bones.Nose, X, -mouth * 0.12); rotW(bones.Moustache, X, -mouth * 0.55);
          if (this.nod) { nodT = 0; this.nod = 0; }
          if (nodT < 1) { nodT += dt / 0.9; rotW(bones.Head, X, Math.sin(Math.min(1, nodT) * Math.PI * 2) * 0.12); }
          const pb = document.getElementById("prof3d"), gch = !!(pb && pb.classList.contains("gauche"));
          this.tete += ((gch ? 0.2 : -0.2) - this.tete) * Math.min(1, dt * 3);
          rotW(bones.Head, Y, this.tete);                                     // il regarde la paillasse, de l'autre côté de l'écran
          // il flotte : léger va-et-vient vertical, balancement, petit saut quand une étape commence
          this.saut = Math.max(0, (this.saut || 0) - dt * 1.6);
          model.position.y = y0 + H * (0.012 * Math.sin(tAcc * 1.7) + 0.05 * Math.sin(Math.PI * Math.min(1, this.saut)));
          model.rotation.y = (gch ? 0.22 : -0.22) + 0.05 * Math.sin(tAcc * 0.8);
          blinkT -= dt; if (blinkT < 0) { blink = 1; blinkT = 2.5 + Math.random() * 3; } blink = Math.max(0, blink - dt * 7);
          morphs.forEach((m) => { const d = m.morphTargetDictionary; if (d.eyesClosed !== undefined) m.morphTargetInfluences[d.eyesClosed] = blink > 0.5 ? 1 : 0; });
          R.render(scene, cam);
        };
      }, undefined, () => fallback());
      const loop = () => {
        if (this.dead) return;
        requestAnimationFrame(loop);
        if (!this.render || !el.getClientRects().length) return;                            // dessiné seulement quand il est à l'écran
        const r = el.getBoundingClientRect(), wpx = Math.round(r.width), hpx = Math.round(r.height);
        if (wpx < 4) return;
        if (wpx !== this.w || hpx !== this.h) { this.w = wpx; this.h = hpx; R.setSize(wpx, hpx, false); cam.aspect = wpx / hpx; cam.updateProjectionMatrix(); }
        const now = performance.now(); if (now - (this.lt || 0) < 33) return; this.lt = now;   // 30 images/s suffisent
        this.render();
      };
      loop();
    },
  };
  /* ---------------------------------------------------------------- le professeur pilote l'expérience (demande de l'enseignant, déc. 2026)
     L'élève pose une question écrite ou orale. Le professeur répond (voix + texte) et montre sur la paillasse : il rejoue la
     démonstration, montre une étape précise (les étapes d'avant passent en accéléré), utilise n'importe quel objet avec
     les actions que l'élève a lui-même dans le menu de l'objet (menuFor), cadre, remet à zéro, et fait l'évaluation finale.
     Il connaît la fiche de la manip (window.__FICHE : principe, compétence visée, à quoi elle sert, l'essentiel, QCM, questions
     fréquentes). Connecté (jeton du site) : la question part au tuteur du serveur (/api/v1/labo/question, LLM + micro
     MoulSot) et la réponse est dite par la voix du site (/api/v1/tts/speak). Hors connexion : il reconnaît les demandes
     simples et les questions fréquentes de la fiche, et répond par écrit ; le micro passe par la reconnaissance du navigateur. */
  const FICHE = window.__FICHE || null;
  const jeton = () => { try { return localStorage.getItem("token") || ""; } catch (e) { return ""; } };
  const norm = (t) => (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
  const esc = (t) => String(t == null ? "" : t).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const sansHtml = (t) => String(t || "").replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
  const Prof = window.LabProf = {
    depuis: null, jusqua: null, saut: false, kDepuis: "", vitesse: null, audio: null, hist: [], occupe: false,
    ctl(nom, ...a) { const c = window.__labCtl; try { return c && c[nom] ? c[nom](...a) : undefined; } catch (e) { console.warn("tuteur :", nom, e && e.message); } },
    etapes() { const d = this.ctl("DEMO"); return Array.isArray(d) ? d.map((x) => x.k) : []; },
    noms() { return this.ctl("NAMES") || {}; },
    objets() {
      const T = lab().TOOLS || {}, N = this.noms(), mf = lab().menuFor, out = [];
      Object.keys(T).forEach((n) => { let acts = []; try { acts = (mf ? mf(n) : []).map((it) => sansHtml(it.t) + (it.hold ? " (maintenu)" : "")); } catch (e) {} out.push({ nom: n, libelle: sansHtml(N[n] || n), actions: acts.slice(0, 12) }); });
      return out.slice(0, 40);
    },
    /* ---- ce que l'élève voit sur la paillasse, en clair (lu au moment de la question) :
       le tableau de mesures (#tbl : valeurs relevées, calculs et choix de l'élève), le journal des gestes et des lectures
       (ST.ev, comme le carnet), l'étape du guide, et les grandeurs de la paillasse (ST), sans les tirages cachés. */
    tableau(max) {
      const tb = document.getElementById("tbl"); if (!tb) return "";
      const val = (c) => {
        const f = c.querySelector("input,select,textarea");
        if (f) { const v = f.tagName === "SELECT" ? (f.selectedIndex > 0 ? f.options[f.selectedIndex].text : "") : f.value; return v ? "« " + v.trim() + " »" + (c.querySelector(".ok,.good") ? " ✓" : c.querySelector(".ko,.bad") ? " ✗" : "") : "(vide)"; }
        return c.innerText.replace(/\s+/g, " ").trim();
      };
      const out = [];
      tb.querySelectorAll("tr").forEach((tr) => {
        const cells = [...tr.children].map(val).filter((t) => t && t !== "…" && t !== "—");
        if (cells.length > 1 || (cells.length === 1 && tr.querySelector("th"))) out.push(cells.join(" | "));
      });
      return out.join("\n").slice(0, max || 1800);
    },
    journal(n) {
      const ev = (st().ev || []).slice(-(n || 8)).map((e) => "- " + sansHtml(e.txt || e.t || e));
      return ev.join("\n").slice(0, 1200);
    },
    grandeurs() {
      const S = st(), o = {}; let n = 0;
      const cache = /^(demo|busy|guide|started|attempts|acc$|kf$|calF$|contam|vrai|true|real|reel|err|bias|biais|noise|bruit|alea|seed|offset|rnd|rand|hidden|cache|tbl|ev$|q$)/i;
      for (const k in S) { const v = S[k]; if (n > 40) break; if (cache.test(k)) continue;
        if (typeof v === "number" && isFinite(v)) { o[k] = Math.round(v * 1000) / 1000; n++; } else if (typeof v === "boolean" || (typeof v === "string" && v.length < 40)) { o[k] = v; n++; } }
      return JSON.stringify(o).slice(0, 1200);
    },
    etat() {
      const S = st(), g = document.querySelector("#instr .t"), k = document.querySelector("#instr .k");
      const t = this.tableau(), j = this.journal();
      return ("Étape du guide : " + (k ? k.textContent + " — " : "") + (g ? g.textContent : "") + "\nExpérience finie : " + (S.fini ? "oui" : "non")
        + (t ? "\nTableau de l'élève (ses valeurs entre « », ✓ juste, ✗ faux) :\n" + t : "")
        + (j ? "\nDerniers gestes et lectures :\n" + j : "")
        + "\nGrandeurs de la paillasse (noms du code) : " + this.grandeurs()).slice(0, 5800);
    },
    /* réponse locale (sans connexion) : les valeurs lues et le tableau */
    resumeMesures() {
      const t = this.tableau(900), j = this.journal(5);
      if (!t && !j) return null;
      return { dit: "هادي هي les valeurs اللي عندك دابا.", fr: "Voici ce que tu as relevé pour l'instant.",
        html: '<div class="fiche">' + (t ? "<h4>Ton tableau</h4><p>" + esc(t).replace(/\n/g, "<br>") + "</p>" : "") + (j ? "<h4>Dernières lectures</h4><p>" + esc(j).replace(/\n/g, "<br>") + "</p>" : "") + "</div>" };
    },
    guideOn: false, demoPanel: false, chips: false,
    /* la bulle (texte + commandes) : masquée par défaut, l'élève clique sur le professeur pour la voir */
    bulle(on) { mount(); box.classList.toggle("replie", !on); mine = null; },
    /* afficher / masquer le professeur (bouton 🧑‍🏫 de la barre) */
    ouvrir(on) { mount(); box.hidden = !on; mine = null; if (on && !bul.textContent && !st().demo) this.accueil(); },
    /* étapes du guide : masquées par défaut, 🧭 les affiche ou les masque */
    guide(on) {
      this.guideOn = on; const ins = document.getElementById("instr"), sg = document.getElementById("showGuide");
      if (on) { if (sg && !sg.hidden) sg.click(); if (ins) ins.hidden = false; } else if (ins) ins.hidden = true;
      mine = null; this.majCtl();
    },
    /* commandes sous la bulle : pendant la démo, ses commandes ; sinon ce que le professeur sait faire */
    majCtl() {
      const demo = !!st().demo, cle = demo + "|" + this.chips + "|" + this.guideOn + "|" + this.demoPanel + "|" + !!st().demoPaused;
      if (this.cleCtl === cle) return; this.cleCtl = cle; ctlz.innerHTML = "";
      const B = (ic, t, f, titre) => { const b = document.createElement("button"); b.type = "button"; b.innerHTML = ic + (t ? ' <span class="lb">' + t + "</span>" : ""); b.title = titre || t; b.onclick = f; ctlz.append(b); };
      const clic = (id) => { const b = document.getElementById(id); if (b) b.click(); };
      if (demo) {
        B(st().demoPaused ? "▶" : "⏸", "", () => { clic("dPause"); this.cleCtl = ""; }, st().demoPaused ? "Reprendre la démonstration" : "Pause");
        B("⏮", "Précédente", () => this.etapePrecedente(), "Revenir à l'étape précédente");
        B("⏭", "Suivante", () => clic("dNext"), "Passer à l'étape suivante");
        B("✋", "", () => clic("dQuit"), "Arrêter la démo et continuer moi-même");
        B("📋", this.demoPanel ? "Masquer le détail" : "Détail", () => { this.demoPanel = !this.demoPanel; const d = document.getElementById("demo"); if (d) d.hidden = !this.demoPanel; mine = null; this.majCtl(); }, "Afficher le panneau de la démonstration (étape, explication, vitesse)");
        return;
      }
      B("▶", "Refais l'expérience", () => this.faire([{ type: "demo" }], "دابا غادي نعاودو l'expérience من اللول.", "Je refais toute l'expérience, étape par étape."));
      B("🔢", "Une étape", () => this.choixEtape(), "Revoir une étape de la démonstration");
      B("🧭", this.guideOn ? "Masquer les étapes" : "Étapes", () => this.guide(!this.guideOn), "Les étapes conseillées du guide");
      if (FICHE) {
        B("💡", "Principe", () => this.fiche("principe"));
        B("🎯", "Compétence", () => this.fiche("competences"));
        B("📌", "À retenir", () => this.fiche("essentiel"));
        if (FICHE.evaluation && FICHE.evaluation.length) B("📝", "Évaluation", () => this.evaluer());
      }
    },
    /* ⏮ revenir d'une étape (demande de l'enseignant, déc. 2026) : la paillasse est remise à zéro, les étapes d'avant
       repassent en accéléré et sans voix, puis la démo reprend à l'étape voulue, avec sa voix, et va jusqu'au bout. */
    async etapePrecedente() {
      const ks = this.etapes(); if (!ks.length) return;
      const ici = etapeCourante && st().demo ? etapeCourante.i : 0, n = Math.max(0, ici - 1);
      this.saut = true; this.taireVoix(); stopAll();
      const S = st(); if (S.demo) { S.demo = false; S.demoPaused = false; S.demoFF = false; await sleep(450); }
      this.depuis = n; this.jusqua = null; this.kDepuis = ks[n]; this.saut = false;
      this.ctl("runDemo");
    },
    boutons(bascule) { if (bascule) { this.chips = !this.chips; } this.cleCtl = ""; this.majCtl(); },
    zone(html) { const z = box.querySelector(".zone"); z.innerHTML = html || ""; return z; },
    choixEtape() {
      const ks = this.etapes(); if (!ks.length) return;
      const z = this.zone('<div class="qz">Quelle étape veux-tu revoir ?<div class="ch"></div></div>');
      ks.forEach((k, i) => { const b = document.createElement("button"); b.type = "button"; b.textContent = (i + 1) + ". " + k; b.onclick = () => { this.zone(""); this.faire([{ type: "etape", n: i + 1 }], "شوف مزيان هاد l'étape : " + k + ".", "Regarde bien l'étape « " + k + " »."); }; z.querySelector(".ch").append(b); });
    },
    fiche(quoi) {
      if (!FICHE) return;
      const mp3 = (r) => { const p = role(r); return p && p.mp3 && p.texte === (FICHE[r + "_dit"] || "").trim() ? p.mp3 : null; };
      if (quoi === "principe") this.dire(FICHE.principe_dit || FICHE.principe, FICHE.principe, '<div class="fiche"><h4>Principe</h4><p>' + esc(FICHE.principe) + "</p>" + (FICHE.utilite ? "<h4>À quoi ça sert</h4><p>" + esc(FICHE.utilite) + "</p>" : "") + "</div>", mp3("principe"));
      if (quoi === "competences") { const l = (FICHE.competences || []).map((c) => "<li>" + (c.id ? "<b>" + esc(c.id) + "</b> " : "") + esc(c.texte) + "</li>").join(""); this.dire(FICHE.utilite_dit || "", (FICHE.competences || []).map((c) => c.texte).join(" "), '<div class="fiche"><h4>Compétence visée</h4><ul>' + l + "</ul>" + (FICHE.chapitre ? "<p><small>" + esc(FICHE.niveau || "") + " · " + esc(FICHE.chapitre) + "</small></p>" : "") + "</div>", mp3("utilite")); }
      if (quoi === "essentiel") this.dire(FICHE.essentiel_dit || "", (FICHE.essentiel || []).join(" "), '<div class="fiche"><h4>L\'essentiel à retenir</h4><ul>' + (FICHE.essentiel || []).map((e) => "<li>" + esc(e) + "</li>").join("") + "</ul></div>", mp3("essentiel"));
    },
    /* ---- évaluation finale : QCM de la fiche, une question à la fois, explication après chaque réponse */
    quiz() {
      const Q = (FICHE && FICHE.evaluation) || []; if (!Q.length) return;
      this.ouvrir(true); let i = 0, bons = 0; const rates = [];
      const montre = () => {
        if (i >= Q.length) {
          const p = bons / Q.length, msg = p >= 0.75 ? "Bravo, tu as bien compris l'expérience !" : p >= 0.5 ? "C'est presque ça : revois les points à retenir." : "Revoyons ensemble : je te conseille de refaire la démonstration.";
          this.dire(p >= 0.75 ? "برافو ! فهمتي l'expérience مزيان." : p >= 0.5 ? "مزيان، ولكن عاود شوف l'essentiel." : "يلا نعاودو l'expérience مع بعض باش تفهمها مزيان.", msg, '<div class="qz"><b>Résultat : ' + bons + " / " + Q.length + "</b><p>" + esc(msg) + "</p>" + (rates.length ? "<p><small>À revoir : " + rates.map((r) => esc(r)).join(" · ") + "</small></p>" : "") + '<div class="ch"></div></div>');
          const ch = box.querySelector(".zone .ch");
          const B = (t, f) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = f; ch.append(b); };
          if (p < 0.75) B("▶ Refaire la démonstration", () => this.faire([{ type: "demo" }], "", ""));
          B("📌 Voir l'essentiel", () => this.fiche("essentiel")); B("↻ Recommencer l'évaluation", () => this.quiz());
          try { localStorage.setItem("labQuiz:" + (FICHE.manip || location.pathname), JSON.stringify({ bons, total: Q.length, date: Date.now() })); } catch (e) {}
          return;
        }
        const q = Q[i];
        const z = this.zone('<div class="qz"><b>Question ' + (i + 1) + " / " + Q.length + "</b><p>" + esc(q.q) + '</p><div class="ch"></div><p class="ex"></p></div>');
        q.choix.forEach((c, j) => {
          const b = document.createElement("button"); b.type = "button"; b.textContent = c;
          b.onclick = () => {
            z.querySelectorAll(".ch button").forEach((x, jj) => { x.disabled = true; if (jj === q.bonne) x.classList.add("ok"); });
            const juste = j === q.bonne; if (juste) bons++; else { b.classList.add("ko"); rates.push(q.q); }
            z.querySelector(".ex").innerHTML = (juste ? "✓ Juste. " : "✗ Pas tout à fait. ") + esc(q.explication || "");
            const n = document.createElement("button"); n.type = "button"; n.textContent = i + 1 < Q.length ? "Question suivante ›" : "Voir mon résultat ›"; n.onclick = () => { i++; montre(); }; z.querySelector(".qz").append(n);
          };
          z.querySelector(".ch").append(b);
        });
      };
      this.ecrire("يلا نشوفو واش فهمتي : جاوب على هاد les questions.", "Petite évaluation : réponds aux questions."); montre();
    },
    /* ---- affichage et voix d'une réponse */
    ecrire(dit, fr, html) { mount(); bul.innerHTML = esc(dit || fr) + (fr && dit && fr !== dit ? '<span class="fr">' + esc(fr) + "</span>" : ""); if (html != null) this.zone(html); },
    /* arrête la voix du professeur hors démo (présentation, fiche, réponse) */
    taireVoix() { this.tour++; if (this.audio) try { this.audio.pause(); } catch (e) {} this.audio = null; Tuteur.parle(false); },
    async dire(dit, fr, html, mp3) {
      this.ecrire(dit, fr, html); const texte = (dit || "").trim(); if (!texte || st().demo) return;
      const g = ++this.tour; if (this.audio) try { this.audio.pause(); } catch (e) {}
      Tuteur.parle(true); Tuteur.niveau = 1; snd.textContent = "";
      let fini = false;
      if (mp3 && !LabVoix.muet) {                                    // piste préparée (voix Bodi) : sans serveur
        const a = this.audio = new Audio(mp3); snd.textContent = "voix Bodi";
        fini = await new Promise((res) => { a.onended = () => res(true); a.onerror = () => res(false); a.play().catch(() => {
          /* lecture refusée avant le premier geste : elle part au premier clic */
          const go = () => { removeEventListener("pointerdown", go, true); setTimeout(() => { if (g === this.tour && !st().demo) a.play().catch(() => res(false)); else res(false); }, 60); };
          addEventListener("pointerdown", go, true); }); });
        if (g !== this.tour) return;
      }
      if (!fini && jeton() && !LabVoix.muet) {
        try {
          const r = await fetch("/api/v1/tts/speak", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + jeton() }, body: JSON.stringify({ text: texte.slice(0, 1900), language: "mixed" }) });
          if (r.ok && g === this.tour) {
            const url = URL.createObjectURL(await r.blob()); const a = this.audio = new Audio(url); a.muted = !!LabVoix.muet; snd.textContent = "voix du prof";
            await new Promise((res) => { a.onended = a.onerror = res; a.play().catch(res); }); URL.revokeObjectURL(url); fini = true;
          }
        } catch (e) { /* voix indisponible : le texte reste */ }
      }
      if (!fini && g === this.tour) { snd.textContent = "sous-titre"; await sleep(dureeSousTitre(texte) * 1000); }
      if (g === this.tour) Tuteur.parle(false);
    },
    tour: 0,
    /* ---- accueil : ce que le professeur sait faire */
    accueil() {
      this.ecrire("مرحبا ! أنا الأستاذ ديالك. نقدر نعاود ليك l'expérience، نوريك une étape، ولا نجاوبك على أي question.",
        "Bonjour ! Je peux refaire l'expérience, te montrer une étape ou répondre à tes questions (bouton en bas).");
      this.boutons();
    },
    /* ---- comprendre la demande */
    local(q) {
      const t = norm(q), ks = this.etapes(), N = this.noms(), has = (re) => re.test(t);
      if (has(/\b(refai|refais|recommence|rejoue|encore une fois|la demo|demonstration)|عاود|اعاود|من اللول/)) {
        const n = ks.findIndex((k) => t.includes(norm(k)) && norm(k).length > 2);
        if (n >= 0) return { dit: "شوف مزيان هاد l'étape : " + ks[n] + ".", fr: "Je te remontre l'étape « " + ks[n] + " ».", actions: [{ type: "etape", n: n + 1 }] };
        return { dit: "دابا غادي نعاودو l'expérience من اللول، شوف مزيان.", fr: "Je refais toute l'expérience, étape par étape.", actions: [{ type: "demo" }] };
      }
      if (has(/\b(evaluation|evalue|quiz|qcm|teste moi|interroge)|امتحان|اختبار|سولني/)) return { quiz: true };
      if (has(/\b(principe|comment ca marche|pourquoi cette experience)|المبدأ|كيفاش خدامة/)) return { fiche: "principe" };
      if (has(/\b(competence|objectif|cadre)|الهدف/)) return { fiche: "competences" };
      if (has(/\b(retenir|essentiel|resume|a savoir)|نحفظ|الخلاصة|ملخص/)) return { fiche: "essentiel" };
      if (has(/\b(a quoi sert|utilite|ca sert)/) && !Object.keys(N).some((n) => t.includes(norm(N[n])))) return { fiche: "principe" };
      if (has(/\b(valeurs?|mesures?|combien|tableau|resultats?|releve|lu|affiche|lecture)\b|شحال|القيمة|النتيجة/) && !has(/\b(pourquoi|comment)\b|علاش|كيفاش/)) { const r = this.resumeMesures(); if (r) return { ...r, actions: [], faible: true }; }
      if (has(/\b(remet|reinitialise|a zero|vider tout)/)) return { dit: "", fr: "Je remets la paillasse à zéro.", actions: [{ type: "reset" }] };
      const n = ks.findIndex((k) => norm(k).length > 2 && t.includes(norm(k)));
      if (n >= 0 && has(/\b(etape|montre|comment|fais)|ورّيني|وريني|شوف/)) return { dit: "شوف مزيان هاد l'étape : " + ks[n] + ".", fr: "Regarde l'étape « " + ks[n] + " ».", actions: [{ type: "etape", n: n + 1 }] };
      // une question fréquente de la fiche
      let best = null, sc = 0;
      ((FICHE && FICHE.faq) || []).forEach((f) => { let s = 0; (f.mots || []).forEach((m) => { const nm = norm(m); if (nm && t.includes(nm)) s += nm.length > 4 ? 2 : 1; }); if (norm(f.q) === t) s += 10; if (s > sc) { sc = s; best = f; } });
      if (best && sc >= 2) return { dit: best.reponse_dit || best.reponse, fr: best.reponse, actions: (best.actions || []).map((a) => (a.type === "etape" && a.k ? { type: "etape", n: ks.indexOf(a.k) + 1 } : a)).filter((a) => a.type !== "etape" || a.n > 0), faible: sc < 4 };
      // un objet de la paillasse
      const obj = Object.keys(N).find((nm) => { const l = norm(N[nm]); return (l.length > 2 && t.includes(l)) || t.split(" ").includes(norm(nm)); });
      if (obj) { const info = sansHtml((this.ctl("INFO") || {})[obj] || ""); return { dit: "", fr: (info || "Voici " + sansHtml(N[obj]) + " : ses usages sont dans le menu.") , actions: [{ type: "objet", nom: obj }], faible: true }; }
      return null;
    },
    async demander(q, audio) {
      mount(); if (!st().demo) this.ouvrir(true); this.bulle(true); if (this.occupe) return; this.occupe = true;
      if (q) { bul.innerHTML = '<span class="fr">Toi : ' + esc(q) + "</span>Je réfléchis…"; this.zone(""); }
      try {
        if (st().demo && !st().demoPaused) { st().demoPaused = true; const b = document.getElementById("dPause"); if (b) b.textContent = "▶ Lecture"; }
        const L = q ? this.local(q) : null;
        if (L && L.quiz) { this.evaluer(); return; }
        if (L && L.fiche) { this.fiche(L.fiche); return; }
        if (L && !L.faible) { await this.repondre(L.dit, L.fr, L.actions, q, L.html); return; }
        if (jeton()) {
          try {
            const r = await fetch("/api/v1/labo/question", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + jeton() },
              body: JSON.stringify({ manip: (FICHE && FICHE.manip) || location.pathname.split("/").pop().replace(".html", ""), titre: document.title, question: q || "", audio_b64: audio || null,
                fiche: FICHE ? { principe: FICHE.principe, competences: FICHE.competences, utilite: FICHE.utilite, essentiel: FICHE.essentiel, faq: (FICHE.faq || []).map((f) => ({ q: f.q, r: f.reponse })) } : {},
                etat: this.etat(), etapes: this.etapes().slice(0, 40), objets: this.objets(), historique: this.hist.slice(-6) }) });
            if (r.ok) { const d = await r.json(); if (d.question_comprise && !q) bul.innerHTML = '<span class="fr">Toi : ' + esc(d.question_comprise) + "</span>"; await this.repondre(d.parole, d.ecrit, d.actions || [], q || d.question_comprise); return; }
            if (r.status === 409) { const d = await r.json().catch(() => ({})); this.ecrire("", d.detail || "Je n'ai rien entendu : réessaie ou écris ta question."); return; }
          } catch (e) { /* serveur injoignable : réponse locale */ }
        }
        if (L) { await this.repondre(L.dit, L.fr, L.actions, q, L.html); return; }
        this.ecrire("ما فهمتش مزيان السؤال. جرب : عاود l'expérience، ولا l'étape، ولا l'évaluation.", "Je n'ai pas bien compris. Essaie : « refais l'expérience », « montre l'étape … », « le principe », « à retenir », « évaluation »" + (jeton() ? "." : ", ou connecte-toi sur Moalim pour poser des questions libres."));
      } finally { this.occupe = false; }
    },
    async repondre(dit, fr, actions, q, html) {
      this.hist.push({ qui: "eleve", texte: q || "" }, { qui: "prof", texte: fr || dit || "" }); this.hist = this.hist.slice(-8);
      const voix = this.dire(dit, fr, html || "");
      await sleep(600); await this.faire(actions || [], null, null); await voix;
    },
    /* ---- agir sur la paillasse */
    async faire(actions, dit, fr) {
      if (dit != null || fr != null) this.dire(dit, fr, "");
      for (const a of actions || []) {
        if (a.type === "demo") { this.depuis = this.jusqua = null; if (st().demo) { this.ctl("stopDemo"); await sleep(400); } this.ctl("runDemo"); return; }
        if (a.type === "etape") { const ks = this.etapes(), n = (a.n | 0) - 1; if (n < 0 || n >= ks.length) continue; if (st().demo) { this.ctl("stopDemo"); await sleep(400); } this.depuis = n; this.jusqua = n; this.kDepuis = ks[n]; this.ctl("runDemo"); return; }
        if (a.type === "reset") { if (st().demo) this.ctl("stopDemo"); this.ctl("reset"); continue; }
        if (a.type === "evaluation") { this.evaluer(); continue; }
        if (a.type === "vue" && a.cle && lab().look) { try { lab().look(a.cle); } catch (e) {} continue; }
        if (a.type === "objet" && a.nom) await this.objet(a.nom, a.action);
      }
    },
    async objet(nom, action) {
      const T = lab().TOOLS || {}; if (!T[nom]) return;
      this.ctl("closeMenu"); this.ctl("focusTool", nom);
      let items = []; try { items = lab().menuFor ? lab().menuFor(nom) : []; } catch (e) {}
      if (typeof action === "number" && items[action]) {
        const it = items[action]; await sleep(500);
        while (st().busy || (st().q && st().q.length)) await sleep(120);
        if (it.hold) { this.ctl("hold", it, true); await sleep(2600); this.ctl("hold", it, false); }
        else if (it.run) { try { it.run(); } catch (e) { console.warn("tuteur : geste", e && e.message); } }
        return;
      }
      const r = (document.getElementById("tuteur") || {}).getBoundingClientRect ? document.getElementById("tuteur").getBoundingClientRect() : { right: 0 };
      await sleep(450); this.ctl("openMenu", nom, Math.max(r.right + 20, innerWidth * 0.55), innerHeight * 0.4);
    },
    /* ---- micro : enregistrement envoyé au serveur (MoulSot) si connecté, sinon reconnaissance du navigateur */
    async micro() {
      if (this.rec) { this.rec.stop(); return; }
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (jeton() && navigator.mediaDevices && window.MediaRecorder) {
        try {
          const flux = await navigator.mediaDevices.getUserMedia({ audio: true }); const parts = [], r = this.rec = new MediaRecorder(flux);
          r.ondataavailable = (e) => parts.push(e.data);
          r.onstop = () => { flux.getTracks().forEach((t) => t.stop()); mic.classList.remove("rec"); this.rec = null; clearTimeout(this.recT);
            const fr = new FileReader(); fr.onload = () => this.demander("", String(fr.result)); fr.readAsDataURL(new Blob(parts, { type: r.mimeType || "audio/webm" })); };
          r.start(); mic.classList.add("rec"); this.ecrire("كنسمعك… هضر، ومن بعد كليكي مرة أخرى.", "Je t'écoute… parle, puis clique de nouveau sur 🎤."); this.recT = setTimeout(() => r.state === "recording" && r.stop(), 30000);
          return;
        } catch (e) { /* micro refusé : reconnaissance du navigateur */ }
      }
      if (SR) {
        const r = this.rec = new SR(); r.lang = "fr-FR"; r.interimResults = false; r.maxAlternatives = 1;
        r.onresult = (e) => { const t = e.results[0][0].transcript; inp.value = t; this.demander(t); };
        r.onend = () => { mic.classList.remove("rec"); this.rec = null; }; r.onerror = r.onend;
        mic.classList.add("rec"); r.start(); return;
      }
      this.ecrire("", "Le micro n'est pas disponible sur ce navigateur : écris ta question.");
    },
  };
  /* ---------------------------------------------------------------- ouverture, fin et évaluation (11/12/2026, demandes de
     l'utilisateur) : à l'ouverture le professeur PRÉSENTE la manip à voix haute (rôle « presentation » : ce qu'on fait, ce
     qu'on mesure, démonstration ou essai), au lieu de rester muet. Quand la manip est finie (fin de la démonstration avec
     son bilan, ou bilan atteint par l'élève), il le dit (rôle commun « fin ») puis pose l'évaluation : dans une page du
     site (cours, partie Labo), c'est la page qui la pose avec le composant des questions du cours (message
     `{ labo: "evaluation" }`) ; seule, la page la pose dans la bulle du professeur. Rien ne ferme la manip. */
  const Pres = { dite: 0 };
  function presenter() {
    if (!FICHE || !FICHE.presentation_dit || st().demo) return;
    const p = role("presentation"), ok = p && p.mp3 && p.texte === FICHE.presentation_dit.trim();
    mount(); Prof.bulle(true);
    const fin = Prof.dire(FICHE.presentation_dit, FICHE.presentation || "", "", ok ? p.mp3 : null);
    if (ok && Prof.audio) Prof.audio.addEventListener("playing", () => { Pres.dite = performance.now(); }, { once: true });   // entendue (lecture parfois refusée avant le 1er clic)
    else Pres.dite = performance.now();
    fin.then(() => Prof.boutons());
  }
  const dansLeSite = window.parent !== window;
  function evaluationPourLaPage() {
    const Q = (FICHE && FICHE.evaluation) || [];
    const piste = (r, q, texte) => { const p = role(r, q); return p && p.mp3 && (!texte || p.texte === texte.trim()) ? absolu(p.mp3) : undefined; };
    const com = (r, ecrit) => { const p = role(r); return p ? { parole: p.texte, ecrit: ecrit || p.sens || "", audio: absolu(p.mp3) } : undefined; };
    return { labo: "evaluation", manip: FICHE.manip || location.pathname.split("/").pop().replace(".html", ""), titre: FICHE.titre || document.title,
      questions: Q.map((x, i) => ({ q: x.q, choix: x.choix, bonne: x.bonne, explication: x.explication || "", enonce_dit: x.enonce_dit || "", explication_dit: x.explication_dit || "",
        enonce_audio: piste("eval_enonce", i, x.enonce_dit), explication_audio: piste("eval_explication", i, x.explication_dit) })),
      essai: com("essai", "Pas tout à fait. Réfléchis encore, tu as un deuxième essai."),
      bilan: { bon: com("bilan_bon"), moyen: com("bilan_moyen"), faible: com("bilan_faible") } };
  }
  Prof.evaluer = () => {
    if (!FICHE || !FICHE.evaluation || !FICHE.evaluation.length) return;
    Prof.taireVoix(); LabVoix.stop();
    if (dansLeSite) { try { window.parent.postMessage(evaluationPourLaPage(), location.origin); return; } catch (e) { /* page d'un autre site : la bulle */ } }
    Prof.quiz();
  };
  let finDejaDite = false;
  function finDeLaManip() {
    if (!FICHE || !FICHE.evaluation || !FICHE.evaluation.length) return;
    Prof.ouvrir(true); Prof.bulle(true);
    const f = role("fin"), auto = !finDejaDite; finDejaDite = true;
    Prof.dire(f ? f.texte : "سالات l'expérience. يلا نشوفو واش فهمتي.", "L'expérience est finie. Voyons si tu as compris : petite évaluation.", '<div class="qz"><div class="ch"></div></div>', f && f.mp3)
      .then(() => { if (auto && !st().demo && st().fini !== false) setTimeout(() => { if (!st().demo) Prof.evaluer(); }, 1200); });
    const ch = box.querySelector(".zone .ch"); [["📝 Faire l'évaluation", () => Prof.evaluer()], ["📌 L'essentiel", () => Prof.fiche("essentiel")]].forEach(([t, f]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = t; b.onclick = f; ch.append(b); });
  }
  /* la page qui a ouvert la manip lui parle (après l'évaluation : refaire la démonstration) */
  addEventListener("message", (e) => {
    if (e.origin !== location.origin || !e.data || e.data.labo !== "parent") return;
    if (e.data.faire === "demo") Prof.faire([{ type: "demo" }], "دابا غادي نعاودو l'expérience من اللول.", "Je refais toute l'expérience, étape par étape.");
    if (e.data.faire === "essentiel") Prof.fiche("essentiel");
    if (e.data.faire === "silence") { Prof.taireVoix(); LabVoix.stop(); }
  });
  /* le professeur suit la démo : panneau, présentation, fin de la manip */
  let etaitDemo = false, etaitFini = false, premier = true;
  setInterval(() => {
    if (!box) return; const s = st(); placer();
    if (premier && window.__lab) { premier = false; if (!bul.textContent) Prof.accueil(); presenter(); }
    const ins = document.getElementById("instr"), dm = document.getElementById("demo");
    if (!Prof.guideOn && ins && !ins.hidden) ins.hidden = true;                           // étapes du guide masquées par défaut
    if (s.demo && !Prof.demoPanel && dm && !dm.hidden) dm.hidden = true;                  // panneau de la démo masqué par défaut
    if (s.demo) { const k = dm && dm.querySelector(".k"), n = dm && dm.querySelector(".n"); kk.textContent = (s.demoPaused ? "⏸ EN PAUSE (▶ pour reprendre) · " : "") + (n ? n.textContent : "") + (k && k.textContent ? " · " + k.textContent : ""); } else if (kk.textContent) kk.textContent = "";
    box.querySelector(".bw").classList.toggle("on", !!(playing || Tuteur.talking));
    const partiel = Prof.jusqua != null;
    if (etaitDemo && !s.demo) {
      const montree = Prof.depuis != null;                                                // « montre-moi l'étape k » : pas une fin de manip
      if (!Prof.saut) Prof.depuis = Prof.jusqua = null; if (Prof.vitesse) { s.demoSpeed = Prof.vitesse; Prof.vitesse = null; }
      if (s.fini && !montree && !Prof.saut) finDeLaManip();
    } else if (!s.demo && !etaitDemo && s.fini && !etaitFini && !partiel) finDeLaManip();   // bilan atteint par l'élève lui-même
    etaitDemo = !!s.demo; etaitFini = !!s.fini;
  }, 300);

  /* ---------------------------------------------------------------- résultat : masquer / afficher (demande de l'enseignant, déc. 2026)
     Après le bilan (ST.fini), les légendes donnent le résultat et un clic sur un objet mène à sa vue de résultat. Si l'élève
     reprend l'expérience (nouveau geste après le bilan), le résultat est masqué tout seul, pour qu'il la termine sans la
     réponse sous les yeux ; le bouton « 🏁 Afficher le résultat » le remet, « 🏁 Masquer le résultat » le cache. Un nouveau
     bilan l'affiche de nouveau ; ↺, « Vider et recommencer » et la démonstration l'oublient. */
  const Res = { dispo: false, cache: false, t: 0, btn: null };
  function resBtn() {
    if (Res.btn) return Res.btn;
    const top = document.getElementById("top"); if (!top) return null;
    const b = Res.btn = document.createElement("button"); b.className = "ib"; b.type = "button"; b.id = "btnRes"; b.hidden = true;
    b.title = "Masquer le résultat pour terminer l'expérience, puis l'afficher";
    b.onclick = () => { const s = st(); if (!Res.dispo) return; Res.cache = !Res.cache; s.fini = !Res.cache; Res.t = performance.now(); resMaj(); if (window.__labToast) try { __labToast(Res.cache ? "Résultat masqué : termine l'expérience, puis affiche-le." : "Résultat affiché : clique sur un objet pour voir son résultat légendé.", ""); } catch (e) {} };
    const ref = document.getElementById("btnPanel"); if (ref) ref.before(b); else top.append(b);
    return b;
  }
  function resMaj() { const b = resBtn(); if (!b) return; b.hidden = !Res.dispo || !!st().demo; b.textContent = Res.cache ? "🏁 Afficher le résultat" : "🏁 Masquer le résultat"; b.setAttribute("aria-pressed", Res.cache ? "false" : "true"); }
  function resOublie() { Res.dispo = false; Res.cache = false; resMaj(); }
  document.addEventListener("click", (e) => {
    const el = e.target && e.target.closest && e.target.closest("button"); if (!el || el.id === "btnRes") return;
    if (/reset|again|restart|recommenc|startDemo|btnDemo/i.test(el.id || "") || /↺|recommencer/i.test(el.textContent || "")) setTimeout(() => { if (!st().fini) resOublie(); }, 50);
  }, true);
  setInterval(() => {
    const s = st(); if (!s || !window.__lab) return;
    if (s.fini && !Res.dispo) { Res.dispo = true; Res.cache = false; Res.t = performance.now(); }
    else if (s.fini && Res.cache) { Res.cache = false; Res.t = performance.now(); }      // nouveau bilan : le résultat revient
    else if (!s.fini && Res.dispo && !Res.cache) resOublie();                           // remis à zéro par la manip
    const ov = document.getElementById("overlay"), libre = !ov || ov.hidden;
    if (s.fini && Res.dispo && !Res.cache && !s.demo && libre && performance.now() - Res.t > 1500 && ((s.q && s.q.length) || s.busy || s.pouring)) {
      Res.cache = true; s.fini = false; Res.t = performance.now();
      if (window.__labToast) try { __labToast("Tu reprends l'expérience : le résultat est masqué. « 🏁 Afficher le résultat » le remet.", ""); } catch (e) {}
    }
    resMaj();
  }, 250);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
