/*
 * Localisation des boutons d'un laboratoire pour le professeur animé de la page.
 *
 * La page parente envoie `simulation_locate` ({command, parameters, sequence}) ; ce script répond
 * `simulation_control_rect` avec le rectangle (px de l'iframe) de l'élément que la commande actionne,
 * ou `null`. Le professeur vole alors jusqu'à ce bouton et l'appuie avant que la commande ne parte.
 *
 * Priorité : un élément marqué `data-professor-control="cmd1 cmd2"`, puis une variante dont l'identifiant
 * est celui d'un bouton ou d'une option, puis les identifiants habituels des laboratoires, puis le texte
 * des boutons, puis le premier curseur pour `set_parameters`.
 *
 * Pointage (`highlight`, `point`, `montrer` avec `parameters.target`) : le professeur ne presse rien, il vole
 * dans la simulation et montre le repère du doigt. Le repère vient du kit tableau (`Tableau.rectRepere`,
 * dessiné à la craie), d'un élément `data-professor-point="id"` / `data-repere="id"`, ou `#hot-id`. La réponse
 * porte alors `mode: 'point'`.
 */
(function () {
  if (window.__PROFESSOR_LOCATE__) return;
  window.__PROFESSOR_LOCATE__ = true;
  var IDS = {
    start: ['run', 'start', 'startBtn', 'startButton', 'btnStart', 'play'],
    fire_pulse: ['run'], run_trial: ['run'], run_model: ['run'], replay: ['run'],
    pause: ['pause', 'pauseBtn', 'pauseButton', 'btnPause'],
    step: ['step'], next: ['next', 'nextBtn', 'nextButton'], previous: ['previous', 'prev', 'prevBtn'],
    reset: ['reset', 'resetBtn', 'restartButton', 'btnReset', 'restart'],
    check: ['check', 'checkBtn', 'verify'],
    reveal_hint: ['hint', 'hintBtn', 'help'],
    record_measurement: ['record', 'recordBtn', 'recordPt'], record_pt: ['recordPt'],
    run_deformation_test: ['runDeformation'],
  };
  var WORDS = {
    start: /lancer|d[ée]marrer|simuler|animer|observer|stimuler|acqu[ée]rir|start|play/i,
    fire_pulse: /lancer/i, run_trial: /lancer|stimuler|mod[ée]lisation/i, run_model: /simuler|lancer/i, replay: /relancer|rejouer/i,
    pause: /pause/i, step: /pas\b/i, next: /suivant/i, previous: /pr[ée]c[ée]dent/i,
    reset: /r[ée]init|recommencer|relancer|reset|annuler tout/i,
    check: /v[ée]rifier/i, reveal_hint: /indice|aide|\?/i, record_measurement: /enregistrer/i,
  };
  function visible(el) {
    if (!(el instanceof Element)) return null;
    var r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? { x: r.left, y: r.top, width: r.width, height: r.height } : null;
  }
  var POINTAGE = ['highlight', 'point', 'montrer', 'show'];
  function cible(parameters) {
    return parameters && (parameters.target || parameters.repere || parameters.element || parameters.id || parameters.variant_id);
  }
  /** Repère à montrer du doigt : rectangle (px de l'iframe) ou null. */
  function repere(command, parameters) {
    var cmd = String(command || '').replace(/[^a-z_]/g, '');
    if (POINTAGE.indexOf(cmd) < 0) return null;
    var id = String(cible(parameters) || '').replace(/[^\w-]/g, '');
    if (!id) return null;
    if (window.Tableau && typeof window.Tableau.rectRepere === 'function') {
      var r = window.Tableau.rectRepere(id);
      if (r && r.width > 0) return r;
    }
    var el = document.querySelector('[data-professor-point~="' + id + '"], [data-repere="' + id + '"]') || document.getElementById('hot-' + id);
    return visible(el);
  }
  function find(command, parameters) {
    var cmd = String(command || '').replace(/[^a-z_]/g, '');
    if (!cmd) return null;
    var marked = document.querySelector('[data-professor-control~="' + cmd + '"]');
    if (visible(marked)) return marked;
    var variant = parameters && (parameters.variant_id || parameters.variant);
    if ((cmd === 'set_variant' || cmd === 'highlight') && variant) {
      var byId = document.getElementById(String(variant));
      if (visible(byId)) return byId;
      var option = document.querySelector('option[value="' + String(variant).replace(/"/g, '') + '"]');
      if (option && option.closest('select') && visible(option.closest('select'))) return option.closest('select');
      var byData = document.querySelector('[data-variant="' + String(variant).replace(/"/g, '') + '"]');
      if (visible(byData)) return byData;
    }
    if (cmd === 'set_variant' || cmd === 'highlight') {
      var select = document.querySelector('select');
      if (visible(select)) return select;
    }
    var ids = IDS[cmd] || [];
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (visible(el)) return el;
    }
    var words = WORDS[cmd];
    if (words) {
      var buttons = document.querySelectorAll('button');
      for (var j = 0; j < buttons.length; j++) {
        if (words.test((buttons[j].textContent || '').trim()) && visible(buttons[j])) return buttons[j];
      }
    }
    if (cmd === 'set_parameters' || cmd === 'set_deformation_parameters' || cmd === 'set_pt' || cmd === 'set_speed') {
      var keys = parameters ? Object.keys(parameters) : [];
      for (var k = 0; k < keys.length; k++) {
        var input = document.querySelector('[name="' + keys[k] + '"], #' + keys[k].replace(/[^\w-]/g, ''));
        if (visible(input)) return input.closest('label') || input;
      }
      var range = document.querySelector('input[type="range"]');
      if (visible(range)) return range.closest('label, fieldset, section, div') || range;
    }
    return null;
  }
  window.addEventListener('message', function (event) {
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data || data.type !== 'simulation_locate') return;
    var repondre = function (pointe, el) {
      window.parent.postMessage({
        type: 'simulation_control_rect',
        sequence: data.sequence,
        command: data.command,
        rect: pointe || visible(el),
        mode: pointe ? 'point' : 'press',
      }, '*');
    };
    var cmd = String(data.command || '').replace(/[^a-z_]/g, '');
    var id = cible(data.parameters);
    // 17 novembre 2026 : un repère nommé (« le glucose », « T1 ») n'est parfois dessiné qu'un instant après le mot, le temps
    // que la simulation atteigne son moment. On l'attend (jusqu'à 3 s) au lieu de viser un bouton ou un autre objet.
    if (POINTAGE.indexOf(cmd) >= 0 && id) {
      var debut = Date.now();
      var essayer = function () {
        var pointe = repere(data.command, data.parameters);
        if (pointe) return repondre(pointe, null);
        if (Date.now() - debut < 3000) return setTimeout(essayer, 120);
        // seul un choix de variante (sélecteur, onglet) peut se montrer sans repère dessiné
        var variante = data.parameters && (data.parameters.variant_id || data.parameters.variant);
        repondre(null, variante ? find(data.command, data.parameters) : null);
      };
      return essayer();
    }
    var pointe = repere(data.command, data.parameters);
    repondre(pointe, pointe ? null : find(data.command, data.parameters));
  });
})();

/* Tableau clair (12/12/2026) : la page retourne la luminosité de toute la figure pour l'écrire à l'encre.
   Les photos et les vidéos de la figure, elles, doivent garder leurs vraies couleurs : on les rétablit ici. */
(function () {
  /* Même filtre que #encre-retour dans index.html : à changer ensemble. */
  var RETOUR = '<filter id="moalim-encre-retour" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.0000 0.0000 0.0000 1.0000 0.0000" result="yo"/><feComponentTransfer in="yo" result="y"><feFuncR type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncG type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncB type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values="0.3862 -0.3827 -0.0386 0.0000 0.5285 -0.1059 0.1436 -0.0360 0.0000 0.4983 -0.0879 -0.2956 0.4702 0.0000 0.4327 0.0000 0.0000 0.0000 1.0000 0.0000" result="d"/><feComposite in="y" in2="d" operator="arithmetic" k1="0" k2="1" k3="1.7391" k4="-0.8696"/></filter>';
  function appliquer(mode) {
    var racine = document.documentElement;
    if (!racine) return;
    racine.setAttribute('data-tableau', mode === 'clair' ? 'clair' : 'sombre');
    if (mode !== 'clair' || document.getElementById('moalim-encre-retour')) return;
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    svg.innerHTML = RETOUR;
    (document.body || racine).appendChild(svg);
    var style = document.createElement('style');
    style.textContent = 'html[data-tableau="clair"] :is(img,video,[data-couleurs-vraies]):not([data-couleurs-vraies] *){filter:url(#moalim-encre-retour)}';
    (document.head || racine).appendChild(style);
  }
  window.addEventListener('message', function (e) { if (e.data && e.data.type === 'moalim_tableau') appliquer(e.data.mode); });
  function demander() { try { if (window.parent !== window) window.parent.postMessage({ type: 'moalim_tableau_demande' }, '*'); } catch (err) { /* hors de la plateforme */ } }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demander); else demander();
})();

/* Feuilles claires (12/12/2026, l'utilisateur : « les diapos qui sont en blanc dans le mode sombre doivent être
   renversées, et vice versa ») : une grande zone claire dessinée dans la figure (feuille d'enregistrement, papier
   millimétré) suit le tableau. On la repère dans le canevas (grand rectangle clair) et on pose dessus un voile qui
   retourne sa luminosité en gardant les teintes : sur le tableau sombre elle devient sombre à écriture claire ; sur
   le tableau clair, la page retourne ensuite toute la figure (#encre) et la feuille redevient claire à encre foncée. */
(function () {
  if (window.__moalimFeuillesClaires) return; window.__moalimFeuillesClaires = true;
  var GW = 96, GH = 54, petit = document.createElement('canvas'); petit.width = GW; petit.height = GH;
  var g = petit.getContext('2d', { willReadFrequently: true }), voiles = [];
  function rectangles(cv) {
    var out = [];
    try { g.clearRect(0, 0, GW, GH); g.drawImage(cv, 0, 0, GW, GH); var d = g.getImageData(0, 0, GW, GH).data; } catch (e) { return out; }
    var clair = new Uint8Array(GW * GH), i, n = GW * GH;
    for (i = 0; i < n; i++) clair[i] = (0.2126 * d[4 * i] + 0.7152 * d[4 * i + 1] + 0.0722 * d[4 * i + 2]) * d[4 * i + 3] / 65025 > 0.72 ? 1 : 0;
    var vu = new Uint8Array(n), pile = [];
    for (i = 0; i < n; i++) {
      if (!clair[i] || vu[i]) continue;
      var x0 = GW, x1 = 0, y0 = GH, y1 = 0, nb = 0; pile.push(i); vu[i] = 1;
      while (pile.length) {
        var k = pile.pop(), x = k % GW, y = (k - x) / GW; nb++;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
        if (x > 0 && clair[k - 1] && !vu[k - 1]) { vu[k - 1] = 1; pile.push(k - 1); }
        if (x < GW - 1 && clair[k + 1] && !vu[k + 1]) { vu[k + 1] = 1; pile.push(k + 1); }
        if (y > 0 && clair[k - GW] && !vu[k - GW]) { vu[k - GW] = 1; pile.push(k - GW); }
        if (y < GH - 1 && clair[k + GW] && !vu[k + GW]) { vu[k + GW] = 1; pile.push(k + GW); }
      }
      var w = x1 - x0 + 1, h = y1 - y0 + 1;
      if (w < 9 || h < 9 || w * h < n * 0.03 || nb < w * h * 0.6) continue;
      // un rectangle a ses quatre bords clairs ; un disque ou une tache, non
      var bord = 0, tot = 0, a;
      for (a = x0; a <= x1; a++) { bord += clair[y0 * GW + a] + clair[y1 * GW + a]; tot += 2; }
      for (a = y0; a <= y1; a++) { bord += clair[a * GW + x0] + clair[a * GW + x1]; tot += 2; }
      if (bord < tot * 0.85) continue;
      out.push([x0 / GW, y0 / GH, w / GW, h / GH]);
    }
    return out;
  }
  function passe() {
    var k = 0;
    document.querySelectorAll('canvas').forEach(function (cv) {
      if (cv === petit || !cv.width || !cv.height) return;
      var r = cv.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return;
      rectangles(cv).forEach(function (q) {
        var v = voiles[k++];
        if (!v) {
          v = document.createElement('div'); v.setAttribute('aria-hidden', 'true');
          v.style.cssText = 'position:fixed;pointer-events:none;z-index:40;-webkit-backdrop-filter:invert(.93) hue-rotate(180deg);backdrop-filter:invert(.93) hue-rotate(180deg)';
          (document.body || document.documentElement).appendChild(v); voiles.push(v);
        }
        v.style.display = '';
        v.style.left = (r.left + q[0] * r.width).toFixed(1) + 'px'; v.style.top = (r.top + q[1] * r.height).toFixed(1) + 'px';
        v.style.width = (q[2] * r.width).toFixed(1) + 'px'; v.style.height = (q[3] * r.height).toFixed(1) + 'px';
      });
    });
    for (; k < voiles.length; k++) voiles[k].style.display = 'none';
  }
  function demarrer() { passe(); setInterval(passe, 500); }
  if (document.readyState === 'complete') demarrer(); else window.addEventListener('load', demarrer);
})();
