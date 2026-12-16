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
  // #encre (services/tableau.ts), recopié : il retrouve dans le canevas les couleurs affichées d'un panneau (lumières, plus bas)
  var ALLER = '<filter id="moalim-encre-aller" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.0000 0.0000 0.0000 1.0000 0.0000" result="y"/><feComponentTransfer in="y" result="f"><feFuncR type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/><feFuncG type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/><feFuncB type="table" tableValues="0 0.02 0.18 0.55 0.8 0.88 0.92 0.95 0.97 0.99 1"/></feComponentTransfer><feColorMatrix in="f" type="matrix" values="-0.9137 0.0000 0.0000 0.0000 0.9922 -0.8510 0.0000 0.0000 0.0000 0.9804 -0.7059 0.0000 0.0000 0.0000 0.9451 0.0000 0.0000 0.0000 1.0000 0.0000" result="base"/><feColorMatrix in="SourceGraphic" type="matrix" values="0.3018 -0.2742 -0.0277 0.0000 0.5000 -0.0815 0.1092 -0.0277 0.0000 0.5000 -0.0815 -0.2742 0.3557 0.0000 0.5000 0.0000 0.0000 0.0000 1.0000 0.0000" result="c"/><feComposite in="base" in2="c" operator="arithmetic" k1="0" k2="1" k3="3" k4="-1.5"/></filter>';
  var RETOUR = '<filter id="moalim-encre-retour" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"><feColorMatrix in="SourceGraphic" type="matrix" values="0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.2126 0.7152 0.0722 0.0000 0.0000 0.0000 0.0000 0.0000 1.0000 0.0000" result="yo"/><feComponentTransfer in="yo" result="y"><feFuncR type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncG type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/><feFuncB type="table" tableValues="1.0000 1.0000 1.0000 1.0000 1.0000 0.7758 0.6285 0.5299 0.4692 0.4235 0.3929 0.3782 0.3636 0.3489 0.3343 0.3197 0.3050 0.2935 0.2836 0.2737 0.2638 0.2539 0.2440 0.2342 0.2243 0.2144 0.2045 0.1875 0.1646 0.1417 0.1189 0.0679 0.0000"/></feComponentTransfer><feColorMatrix in="SourceGraphic" type="matrix" values="0.3862 -0.3827 -0.0386 0.0000 0.5285 -0.1059 0.1436 -0.0360 0.0000 0.4983 -0.0879 -0.2956 0.4702 0.0000 0.4327 0.0000 0.0000 0.0000 1.0000 0.0000" result="d"/><feComposite in="y" in2="d" operator="arithmetic" k1="0" k2="1" k3="1.7391" k4="-0.8696"/></filter>';
  /* La peinture garde ses couleurs (12/12/2026, capture de l'utilisateur : en clair, le ventre et le fœtus peints de
     l'échographie sortaient brun foncé). Dans un canevas, la craie (traits, textes, couleurs unies de la palette) passe
     à l'encre avec toute la figure ; ce qui est PEINT — remplissage en dégradé ou en motif, photo ou image collée — est
     tracé à travers #moalim-encre-retour, qui annule d'avance le retournement de la page : il garde ses vraies couleurs. */
  var peintureVraie = false, enveloppesInstance = function () {}, lisibiliteNeuve = function () {}, enPeinture = 0;
  // une nouvelle image des figures qui se redessinent sur resize (les autres attendent leur prochaine image)
  var redessiner = function () { try { window.dispatchEvent(new Event('resize')); } catch (e) { /* vieux navigateur */ } };
  (function () {
    var C = window.CanvasRenderingContext2D && CanvasRenderingContext2D.prototype;
    if (!C || C.__moalimPeinture) return;
    C.__moalimPeinture = true;
    /* Un dégradé presque transparent est un voile qui teinte le tableau (matrice, espace intermembranaire de la
       mitochondrie) : il suit la craie, sinon il disparaît sur le papier. On note l'opacité la plus forte de ses arrêts. */
    var G = window.CanvasGradient && CanvasGradient.prototype;
    if (G && !G.__moalimPeinture) {
      G.__moalimPeinture = true;
      var ajout = G.addColorStop;
      G.addColorStop = function (pos, couleur) {
        var m = /^\s*(?:rgba|hsla)\([^)]*[,\/]\s*([\d.]+)(%?)\s*\)\s*$/i.exec(String(couleur)), al = 1;
        if (m) al = +m[1] / (m[2] ? 100 : 1);
        else if (/^\s*#[0-9a-f]{8}\s*$/i.test(String(couleur))) al = parseInt(String(couleur).trim().slice(7, 9), 16) / 255;
        else if (/^\s*transparent\s*$/i.test(String(couleur))) al = 0;
        this.__moalimOpacite = Math.max(this.__moalimOpacite || 0, al);
        return ajout.apply(this, arguments);
      };
    }
    // CanvasGradient assez opaque ou CanvasPattern, tracé sans grande transparence d'ensemble
    var peint = function (style, ctx) {
      if (!style || typeof style !== 'object' || (ctx && ctx.globalAlpha < 0.5)) return false;
      return style.__moalimOpacite === undefined || style.__moalimOpacite >= 0.5;
    };
    /* Dans un objet du lexique : peint s'il est assez opaque. Un verre, un liquide, une ombre presque transparents
       disparaîtraient sur le papier à travers le retour : ils suivent la craie et restent visibles. */
    var opaciteDe = function (style) {
      if (style && typeof style === 'object') return style.__moalimOpacite === undefined ? 1 : style.__moalimOpacite;
      var t = String(style), m = /^\s*(?:rgba|hsla)\([^)]*[,\/]\s*([\d.]+)(%?)\s*\)\s*$/i.exec(t);
      if (m) return +m[1] / (m[2] ? 100 : 1);
      if (/^\s*#[0-9a-f]{8}\s*$/i.test(t)) return parseInt(t.trim().slice(7, 9), 16) / 255;
      return /^\s*transparent\s*$/i.test(t) ? 0 : 1;
    };
    var objetOpaque = function (ctx, style) { return enPeinture > 0 && ctx.globalAlpha >= 0.5 && opaciteDe(style) >= 0.5; };
    // pendant un dessin de la bibliothèque des objets (Lexique, LaboReel : bécher, thermomètre, étiquette, molécule…),
    // tout est peinture, couleurs unies et textes compris
    var REGLES = {
      fill: function (ctx) { return objetOpaque(ctx, ctx.fillStyle) || peint(ctx.fillStyle, ctx); },
      fillRect: function (ctx) { return objetOpaque(ctx, ctx.fillStyle) || peint(ctx.fillStyle, ctx); },
      stroke: function (ctx) { return objetOpaque(ctx, ctx.strokeStyle) || peint(ctx.strokeStyle, ctx); },
      strokeRect: function (ctx) { return objetOpaque(ctx, ctx.strokeStyle) || peint(ctx.strokeStyle, ctx); },
      fillText: function (ctx) { return objetOpaque(ctx, ctx.fillStyle); },
      strokeText: function (ctx) { return objetOpaque(ctx, ctx.strokeStyle); },
      // une photo ou une image collée ; pas un autre canevas (le tableau se recopie lui-même : il a déjà ses couleurs)
      drawImage: function (ctx, a) {
        var src = a[0];
        if (enPeinture > 0 && ctx.globalAlpha >= 0.5) return !!src;
        return !!src && !(window.HTMLCanvasElement && src instanceof HTMLCanvasElement) && !(window.OffscreenCanvas && src instanceof OffscreenCanvas);
      },
    };
    /* ── Des écritures lisibles sur le papier (15/12/2026, captures de l'utilisateur : « enzyme AChE », « site actif »,
       « synapse » sur le panneau violet de la synapse ; « R = 90 Ω » et « C » sur le panneau vert foncé du circuit ;
       « 318 » et « 418 » flous au compteur de la datation).
       Cause : la page retourne la luminosité de toute la figure. Un panneau PEINT (dégradé, image) passe par le retour
       et garde ses vraies couleurs, sombres ; la craie posée dessus est retournée comme le reste : sombre sur sombre.
       Et la lueur (`shadowBlur`) d'un texte, retournée elle aussi, devient un halo foncé qui brouille les chiffres.
       Correction, une seule fois pour toutes les figures : au moment d'écrire (fillText, strokeText) et de tracer une
       petite flèche ou un trait de légende (stroke, fill d'un petit chemin), on calcule la couleur AFFICHÉE de l'encre
       et celle du fond AFFICHÉ derrière elle (modèle exact des deux filtres, plus bas) ; sous le contraste voulu
       (4,5:1 pour un texte, 3:1 pour un trait), l'encre passe plus claire ou plus foncée en gardant sa teinte. En clair,
       aucun texte n'a d'ombre ni de lueur. Le tableau sombre ne change pas.
       Le fond n'est jamais lu dans le grand canevas (getImageData le ferait passer en rendu logiciel : 4 s par image) :
       entre deux images, une copie réduite du canevas est faite par drawImage dans un petit canevas `willReadFrequently`,
       au plus toutes les 300 ms et seulement s'il a été redessiné. Chaque décision est gardée par texte et par place
       jusqu'à la copie suivante ; tout est oublié quand le tableau change de mode. */
    // #encre (services/tableau.ts) et #moalim-encre-retour (RETOUR, plus haut), écrits en calcul : à changer avec eux.
    var T_ENCRE = [0, 0.02, 0.18, 0.55, 0.8, 0.88, 0.92, 0.95, 0.97, 0.99, 1];
    var T_RETOUR = [1, 1, 1, 1, 1, 0.7758, 0.6285, 0.5299, 0.4692, 0.4235, 0.3929, 0.3782, 0.3636, 0.3489, 0.3343, 0.3197,
      0.3050, 0.2935, 0.2836, 0.2737, 0.2638, 0.2539, 0.2440, 0.2342, 0.2243, 0.2144, 0.2045, 0.1875, 0.1646, 0.1417, 0.1189, 0.0679, 0];
    var c01 = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
    var table = function (t, v) { v = c01(v); var n = t.length - 1, p = v * n, i = Math.min(n - 1, Math.floor(p)); return t[i] + (t[i + 1] - t[i]) * (p - i); };
    // couleur du canevas (0..1) → couleur affichée à travers #encre
    var encre = function (r, g, b) {
      var f = table(T_ENCRE, 0.2126 * r + 0.7152 * g + 0.0722 * b);
      return [c01(c01(0.9922 - 0.9137 * f) + 3 * c01(0.3018 * r - 0.2742 * g - 0.0277 * b + 0.5) - 1.5),
        c01(c01(0.9804 - 0.8510 * f) + 3 * c01(-0.0815 * r + 0.1092 * g - 0.0277 * b + 0.5) - 1.5),
        c01(c01(0.9451 - 0.7059 * f) + 3 * c01(-0.0815 * r - 0.2742 * g + 0.3557 * b + 0.5) - 1.5)];
    };
    // couleur voulue à l'écran → couleur à mettre dans le canevas (#moalim-encre-retour : encre(retour(c)) ≈ c)
    var retour = function (r, g, b) {
      var y = table(T_RETOUR, 0.2126 * r + 0.7152 * g + 0.0722 * b);
      return [c01(y + 1.7391 * c01(0.3862 * r - 0.3827 * g - 0.0386 * b + 0.5285) - 0.8696),
        c01(y + 1.7391 * c01(-0.1059 * r + 0.1436 * g - 0.0360 * b + 0.4983) - 0.8696),
        c01(y + 1.7391 * c01(-0.0879 * r - 0.2956 * g + 0.4702 * b + 0.4327) - 0.8696)];
    };
    /* Sous le voile d'une feuille claire (plus bas : invert(.93) puis hue-rotate(180deg), en sRGB), la page affiche
       encre(voile(c)) : le voile retourne la feuille ET ce qu'on y écrit. Deux vues : sans voile, avec voile. */
    var V = [-0.574, 1.43, 0.144, 0.426, 0.43, 0.144, 0.426, 1.43, -0.856];
    var Vinv = (function (m) {
      var a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5], g = m[6], h = m[7], i = m[8];
      var A = e * i - f * h, B = f * g - d * i, Cc = d * h - e * g, det = a * A + b * B + c * Cc;
      return [A / det, (c * h - b * i) / det, (b * f - c * e) / det, B / det, (a * i - c * g) / det, (c * d - a * f) / det, Cc / det, (b * g - a * h) / det, (a * e - b * d) / det];
    })(V);
    var mat = function (m, r, g, b) { return [c01(m[0] * r + m[1] * g + m[2] * b), c01(m[3] * r + m[4] * g + m[5] * b), c01(m[6] * r + m[7] * g + m[8] * b)]; };
    var voile = function (r, g, b) { return mat(V, 0.93 - 0.86 * r, 0.93 - 0.86 * g, 0.93 - 0.86 * b); };
    var sansVoile = function (r, g, b) { var x = mat(Vinv, r, g, b); return [c01((0.93 - x[0]) / 0.86), c01((0.93 - x[1]) / 0.86), c01((0.93 - x[2]) / 0.86)]; };
    var VUE = { aff: encre, inv: retour, nom: '' };
    var VUE_VOILE = {
      aff: function (r, g, b) { var v = voile(r, g, b); return encre(v[0], v[1], v[2]); },
      inv: function (r, g, b) { var x = retour(r, g, b); return sansVoile(x[0], x[1], x[2]); },
      nom: 'v'
    };
    // la vue d'une boîte (pixels du canevas) : avec voile si son centre est sous une feuille claire de ce canevas
    var vueDe = function (cv, q) {
      var l = cv.__moalimVoiles;
      if (!l || !l.length) return VUE;
      var cx = (q[0] + q[2]) / 2 / cv.width, cy = (q[1] + q[3]) / 2 / cv.height;
      for (var i = 0; i < l.length; i++) { var r = l[i]; if (cx >= r[0] && cx <= r[0] + r[2] && cy >= r[1] && cy <= r[1] + r[3]) return VUE_VOILE; }
      return VUE;
    };
    var lin = function (v) { return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    var lum = function (c) { return 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]); };
    var contraste = function (a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
    var melange = function (a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    // sous un canevas transparent, on voit le fond du tableau de la figure (vert presque noir)
    var FOND_PAGE = [0.059, 0.114, 0.094];
    var COULEURS_LUES = Object.create(null), nbLues = 0;
    var couleurDe = function (s) {
      if (typeof s !== 'string') return null;
      var k = COULEURS_LUES[s];
      if (k !== undefined) return k;
      var m = /^#([0-9a-f]{6})$/i.exec(s), r = null;
      if (m) r = [parseInt(m[1].slice(0, 2), 16) / 255, parseInt(m[1].slice(2, 4), 16) / 255, parseInt(m[1].slice(4, 6), 16) / 255, 1];
      else if ((m = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)\s*(?:,\s*([\d.]+)\s*)?\)$/i.exec(s))) r = [m[1] / 255, m[2] / 255, m[3] / 255, m[4] === undefined ? 1 : +m[4]];
      if (++nbLues > 400) { COULEURS_LUES = Object.create(null); nbLues = 0; }
      COULEURS_LUES[s] = r;
      return r;
    };
    var enTexte = function (c) { return 'rgb(' + Math.round(c01(c[0]) * 255) + ', ' + Math.round(c01(c[1]) * 255) + ', ' + Math.round(c01(c[2]) * 255) + ')'; };
    var origDrawImage = C.drawImage, origGetTransform = C.getTransform, origMeasure = C.measureText;
    var petit = null, petitCtx = null, edition = 0;
    /* La copie réduite d'un canevas : une case pour f × f pixels (au plus 640 × 400 cases). */
    function photographier(cv) {
      var W = cv.width, H = cv.height;
      if (!W || !H) return;
      var f = Math.max(2, Math.ceil(Math.max(W / 640, H / 400))), gw = Math.ceil(W / f), gh = Math.ceil(H / f);
      if (!petit) { petit = document.createElement('canvas'); petitCtx = petit.getContext('2d', { willReadFrequently: true }); }
      if (!petitCtx) return;
      if (petit.width !== gw || petit.height !== gh) { petit.width = gw; petit.height = gh; } else petitCtx.clearRect(0, 0, gw, gh);
      var d;
      try { origDrawImage.call(petitCtx, cv, 0, 0, W, H, 0, 0, gw, gh); d = petitCtx.getImageData(0, 0, gw, gh).data; } catch (e) { return; }
      // le bout de craie du kit (tableau.js), s'il est dans l'image copiée : ce n'est pas un fond
      cv.__moalimFond = { d: d, gw: gw, gh: gh, f: f, v: ++edition, ed: lisEdition, bout: cv.__moalimBout || null };
      // les décisions de la copie précédente disent quelle couleur l'écriture a prise dans l'image copiée
      if (cv.__moalimDecisions && cv.__moalimDecisions.size) {
        cv.__moalimAvant = cv.__moalimDecisions;
        cv.__moalimSuspensAvant = cv.__moalimSuspens || null; cv.__moalimSuspens = null;
      }
      cv.__moalimDecisions = new Map();
    }
    /* Le fond derrière une boîte (pixels du canevas) : la médiane, en luminosité affichée, de quelques points pris dans la
       boîte et sur son pourtour (là où l'écriture elle-même ne passe pas). Rend [couleur du canevas, couleur affichée]. */
    var lirePoint = function (fd, gx, gy, propres, dedans, vue) {
      var bt = fd.bout;
      if (bt && Math.hypot((gx + 0.5) * fd.f - bt[0], (gy + 0.5) * fd.f - bt[1]) < bt[2] + fd.f) return null;
      var k = 4 * (gy * fd.gw + gx), a = fd.d[k + 3] / 255;
      var c = [fd.d[k] / 255 * a + FOND_PAGE[0] * (1 - a), fd.d[k + 1] / 255 * a + FOND_PAGE[1] * (1 - a), fd.d[k + 2] / 255 * a + FOND_PAGE[2] * (1 - a)];
      var e = vue.aff(c[0], c[1], c[2]);
      // l'écriture elle-même (image précédente) se reconnaît à sa couleur brute, même à demi transparente (une craie à
      // 50 % sur un canevas vide : sa couleur mêlée au tableau ne ressemble plus à son style)
      var brute = a > 0.05 ? [fd.d[k] / 255, fd.d[k + 1] / 255, fd.d[k + 2] / 255] : c;
      return [lum(e), c, e, a > 0.05 && (propre(brute, propres) || propre(c, propres)), dedans];
    };
    /* Le fond derrière une boîte (pixels du canevas), lu dans la copie réduite. `libre(gx, gy)`, quand il est donné, dit
       les cases où l'écriture ne passe pas (son masque, voir masqueDe) : seules celles-là sont lues. Sinon, cinq rangées
       de points : le bord haut, trois dans la boîte, le bord bas. Rend [couleur du canevas, couleur affichée, [affichés
       du quart le plus sombre, de la médiane, du quart le plus clair]] ou null. */
    function fondDe(fd, x0, y0, x1, y1, propres, libre, vue, sansSecours) {
      var pts = [], gx, gy;
      if (libre) {
        var ax = Math.max(0, Math.floor(x0 / fd.f)), bx = Math.min(fd.gw - 1, Math.ceil(x1 / fd.f));
        var ay = Math.max(0, Math.floor(y0 / fd.f)), by = Math.min(fd.gh - 1, Math.ceil(y1 / fd.f));
        var px = Math.max(1, Math.floor((bx - ax) / 40)), py = Math.max(1, Math.floor((by - ay) / 8));
        for (gy = ay; gy <= by; gy += py) for (gx = ax; gx <= bx; gx += px) if (libre(gx, gy)) { var pt = lirePoint(fd, gx, gy, propres, true, vue); if (pt) pts.push(pt); }
      }
      var parMasque = pts.length >= 4;
      if (!parMasque) {
        if (sansSecours) return null;
        pts = [];
        var nx = Math.max(3, Math.min(9, Math.round((x1 - x0) / (fd.f * 3)))), RANGS = [0, 0.3, 0.5, 0.7, 1];
        for (var j = 0; j < RANGS.length; j++) {
          for (var i = 0; i < nx; i++) {
            gx = Math.floor((x0 + (x1 - x0) * (i + 0.5) / nx) / fd.f); gy = Math.floor((y0 + (y1 - y0) * RANGS[j]) / fd.f);
            if (gx < 0 || gy < 0 || gx >= fd.gw || gy >= fd.gh) continue;
            var pr = lirePoint(fd, gx, gy, propres, j > 0 && j < RANGS.length - 1, vue);
            if (pr) pts.push(pr);
          }
        }
        // le fond juste derrière (rangées intérieures) ; les bords ne servent que s'il n'en reste pas assez
        var dedans = pts.filter(function (p) { return p[4]; });
        if (dedans.length >= 3) pts = dedans;
      }
      // la copie vient de l'image précédente : l'écriture y est déjà. Ses pixels (sa couleur) ne sont pas le fond.
      var fond = pts.filter(function (p) { return !p[3]; });
      if (fond.length >= 3) pts = fond;
      // par rangées, presque tout ce qu'on lit peut être l'écriture elle-même : pas de décision. Hors des lettres (masque),
      // une couleur proche de la craie est un fond de même clarté qu'elle : c'est le cas à corriger.
      else if (!parMasque && fond.length < pts.length) return null;
      if (!pts.length) return null;
      pts.sort(function (p, q) { return p[0] - q[0]; });
      var m = pts[pts.length >> 1], bas = pts[Math.floor(pts.length * 0.25)], haut = pts[Math.min(pts.length - 1, Math.floor(pts.length * 0.75))];
      return [m[1], m[2], [bas[2], m[2], haut[2]]];
    }
    /* Le masque d'une écriture dans la grille de la copie réduite : le texte est récrit, épaissi d'une case, dans un petit
       canevas à part. Rend libre(gx, gy) (vrai là où l'encre ne passe pas), ou null si la boîte est trop grande. */
    var masque = null, masqueCtx = null, origFillText = C.fillText, origStrokeText = C.strokeText;
    function masqueDe(ctx, m, s, x, y, fd, q) {
      var ax = Math.floor(q[0] / fd.f) - 1, ay = Math.floor(q[1] / fd.f) - 1, w = Math.ceil(q[2] / fd.f) - ax + 2, h = Math.ceil(q[3] / fd.f) - ay + 2;
      if (w < 1 || h < 1 || w * h > 60000) return null;
      if (!masque) { masque = document.createElement('canvas'); masqueCtx = masque.getContext('2d', { willReadFrequently: true }); }
      if (!masqueCtx) return null;
      if (masque.width < w || masque.height < h) { masque.width = Math.max(masque.width, w); masque.height = Math.max(masque.height, h); }
      var g = masqueCtx;
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, w, h);
      g.setTransform(m.a / fd.f, m.b / fd.f, m.c / fd.f, m.d / fd.f, m.e / fd.f - ax, m.f / fd.f - ay);
      g.font = ctx.font; g.textAlign = ctx.textAlign; g.textBaseline = ctx.textBaseline; g.direction = ctx.direction;
      g.fillStyle = g.strokeStyle = '#000'; g.lineJoin = 'round';
      g.lineWidth = 2.2 * fd.f / (Math.hypot(m.a, m.b) || 1);
      origFillText.call(g, s, x, y); origStrokeText.call(g, s, x, y);
      var d = g.getImageData(0, 0, w, h).data;
      return function (gx, gy) { var i = gx - ax, j = gy - ay; return i < 0 || j < 0 || i >= w || j >= h || d[4 * (j * w + i) + 3] < 10; };
    }
    var propre = function (c, propres) {
      if (!propres) return false;
      for (var i = 0; i < propres.length; i++) {
        var p = propres[i];
        if (p && Math.abs(c[0] - p[0]) < 0.16 && Math.abs(c[1] - p[1]) < 0.16 && Math.abs(c[2] - p[2]) < 0.16) return true;
      }
      return false;
    };
    var mesure = [0, 0];   // contraste avant / après de la dernière décision (journal des contrôles)
    /* L'encre qui se lit sur ce fond : null si la couleur prévue suffit, sinon la couleur à mettre dans le canevas.
       `peinte` : l'écriture passe par le retour (objet du lexique) et s'affiche dans sa vraie couleur. */
    function encreLisible(c, peinte, fond, seuil, seulementSombre, vue) {
      vue = vue || VUE;
      var a = c[3], B = fond[0], Db = fond[1], Lb = lum(Db);
      if (seulementSombre && Lb > 0.15) return null;
      var S = peinte ? retour(c[0], c[1], c[2]) : c;
      var affiche = function (x) { var m = melange(B, x, a); return vue.aff(m[0], m[1], m[2]); };
      var k0 = contraste(affiche(S), Db);
      mesure[0] = mesure[1] = k0;
      if (k0 >= seuil) return null;
      // Ne pas nuire : on ne change l'encre que sur un fond franc, sombre (panneau peint) ou clair (papier) ; sur un fond
      // de luminosité moyenne, ni le clair ni le foncé n'est sûr : l'encre prévue reste. Et la nouvelle encre doit se lire
      // mieux que l'ancienne sur le fond (sa médiane et le quart du même côté), pas seulement sur sa médiane.
      if (Lb > 0.15 && Lb < 0.4) return null;
      // les parts du fond qui comptent : la moitié sombre (quart sombre, médiane) pour une encre éclaircie, la moitié
      // claire pour une encre foncée ; un petit objet clair sous un bout du texte (le haut d'une fente) ne bloque pas
      var parts = fond[2] ? (Lb <= 0.15 ? [fond[2][0], fond[2][1]] : [fond[2][1], fond[2][2]]) : [Db];
      var surTout = function (affichee) { var k = 99; for (var i = 0; i < parts.length; i++) k = Math.min(k, contraste(affichee, parts[i])); return k; };
      // la teinte vue sur le papier, éclaircie (fond sombre) ou foncée (fond clair) pas à pas
      var teinte = vue.aff(S[0], S[1], S[2]), bout = Lb <= 0.15 ? [1, 1, 1] : [0, 0, 0], mieux = null, kMieux = k0;
      // on vise un peu au-dessus du seuil : le fond n'est jamais tout à fait uni sous un texte. L'encre choisie est
      // pleine : une craie à demi transparente se mêle au fond peint (clair dans le canevas) et ne serait jamais lisible.
      for (var t = 0.15; t <= 1.001; t += 0.085) {
        var D = melange(teinte, bout, Math.min(1, t)), X = vue.inv(D[0], D[1], D[2]), k = contraste(vue.aff(X[0], X[1], X[2]), Db);
        if (k > kMieux + 0.01) { mieux = X; kMieux = k; }
        if (k >= seuil * 1.2) break;
      }
      if (!mieux) return null;
      var tout0 = surTout(affiche(S)), tout1 = surTout(vue.aff(mieux[0], mieux[1], mieux[2]));
      if (tout1 < 3 || tout1 < tout0 + 1) return null;
      mesure[1] = kMieux;
      return enTexte(mieux);
    }
    var boite = function (m, x0, y0, x1, y1) {
      var xs = [m.a * x0 + m.c * y0 + m.e, m.a * x1 + m.c * y0 + m.e, m.a * x0 + m.c * y1 + m.e, m.a * x1 + m.c * y1 + m.e];
      var ys = [m.b * x0 + m.d * y0 + m.f, m.b * x1 + m.d * y0 + m.f, m.b * x0 + m.d * y1 + m.f, m.b * x1 + m.d * y1 + m.f];
      return [Math.min.apply(null, xs), Math.min.apply(null, ys), Math.max.apply(null, xs), Math.max.apply(null, ys)];
    };
    var enRevue = false;   // la revue d'une figure arrêtée (verifier) : sa copie est une image stable, pas d'attente
    var memoire = function (cv, cle, calcul) {
      var fd = cv.__moalimFond, dec = cv.__moalimDecisions;
      if (!fd || fd.ed !== lisEdition) return null;
      if (dec.has(cle)) return dec.get(cle);
      if (dec.size > 3000) dec.clear();
      var r = null, vu = cv.__moalimAvant, avant = vu && vu.get(cle);
      try { r = calcul(fd, avant ? couleurDe(avant) : null); } catch (e) { r = null; }
      // Un texte qui se lisait sur la copie précédente ne change d'encre que si la copie suivante le confirme : un objet
      // qui passe derrière lui (curseur, particule) ne doit pas le laisser éclairci sur le papier quand la figure
      // s'arrête (15/12/2026, le « 8 » d'un axe). Si la figure s'arrête là, la revue (verifier) tranche avec la copie suivante.
      if (r && !enRevue && vu && vu.has(cle) && avant === null && !(cv.__moalimSuspensAvant && cv.__moalimSuspensAvant.has(cle))) {
        (cv.__moalimSuspens || (cv.__moalimSuspens = new Set())).add(cle);
        r = null;
      }
      dec.set(cle, r);
      return r;
    };
    /* Un texte : la couleur à prendre (ou null). Un texte en contour épais (halo autour d'un texte plein) n'est pas
       touché ; le texte plein écrit ensuite au même endroit se lit sur son halo. */
    function couleurTexte(ctx, s, x, y, plein, peinte) {
      var style = plein ? ctx.fillStyle : ctx.strokeStyle, c = couleurDe(style), cv = ctx.canvas;
      if (!c || c[3] < 0.3 || !cv || !s || !(isFinite(x) && isFinite(y))) return null;
      if (!plein && ctx.lineWidth >= 2) { ctx.__moalimHalo = { s: s, x: x, y: y, c: c, peinte: peinte }; return null; }
      var halo = ctx.__moalimHalo; ctx.__moalimHalo = null;
      if (halo && halo.s === s && halo.x === x && halo.y === y && halo.c[3] >= 0.5) {
        var H = halo.peinte ? retour(halo.c[0], halo.c[1], halo.c[2]) : halo.c;
        var mh = origGetTransform.call(ctx), px = mh.a * x + mh.c * y + mh.e, py = mh.b * x + mh.d * y + mh.f, vh = vueDe(cv, [px, py, px, py]);
        return encreLisible(c, peinte, [H, vh.aff(H[0], H[1], H[2])], 4.5, false, vh);
      }
      var m = origGetTransform.call(ctx);
      var cle = s + '\u0001' + style + '\u0001' + ctx.font + '\u0001' + ctx.textAlign + ctx.textBaseline + (peinte ? 'p' : '') + (plein ? 'f' : 's')
        + '\u0001' + (cv.__moalimVoilesCle || '') + '\u0001' + Math.round(m.a * x + m.c * y + m.e) + ',' + Math.round(m.b * x + m.d * y + m.f) + ',' + m.a.toFixed(3) + ',' + m.d.toFixed(3);
      return memoire(cv, cle, function (fd, prise) {
        var t = origMeasure.call(ctx, s), g = t.actualBoundingBoxLeft, d = t.actualBoundingBoxRight, h = t.actualBoundingBoxAscent, b = t.actualBoundingBoxDescent;
        if (!(g + d > 0) || !(h + b > 0)) return null;
        // la boîte de l'écriture, à peine plus haute (un texte écrit au bord d'un panneau reste dans le panneau) ; pas plus
        // large : à côté, il y a souvent un autre objet (un condensateur à gauche de son « C »)
        var marge = Math.max(2, (h + b) * 0.15), q = boite(m, x - g, y - h - marge, x + d, y + b + marge);
        var vue = vueDe(cv, q), libre = masqueDe(ctx, m, s, x, y, fd, q);
        // avec le masque, le fond se lit entre les lettres, dans la boîte exacte : sous un « y » ou un « p » écrit au ras
        // d'un panneau, la marge tomberait sur le papier (15/12/2026, « synapse » sur un téléphone)
        var propres = [peinte ? retour(c[0], c[1], c[2]) : c, prise], lue = libre ? boite(m, x - g, y - h, x + d, y + b) : null;
        // trop peu de fond entre les lettres (un « 8 » remplit sa boîte) : la boîte un peu plus haute, lue par rangées
        var fond = (lue && fondDe(fd, lue[0], lue[1], lue[2], lue[3], propres, libre, vue, true)) || fondDe(fd, q[0], q[1], q[2], q[3], propres, null, vue);
        var r = fond ? encreLisible(c, peinte, fond, 4.5, false, vue) : null;
        // contrôles automatiques (vérification du tableau clair) : la page qui pose ce tableau reçoit chaque décision
        if (window.__moalimJournalLisible && fond) window.__moalimJournalLisible.push({ texte: s, style: style, peinte: peinte, voile: vue === VUE_VOILE, boite: q, fond: fond[1], parts: fond[2], choix: r, avant: mesure[0], apres: mesure[1] });
        return r;
      });
    }
    /* Un petit chemin de craie (flèche, trait de légende, pointe) tracé sur un panneau sombre : sa couleur, ou null.
       Sur le papier, rien ne change (les traits faibles voulus, grilles et pointillés, gardent leur discrétion). */
    function couleurForme(ctx, plein) {
      var bb = ctx.__moalimChemin, cv = ctx.canvas;
      if (!bb || !(bb[2] >= bb[0]) || !cv || enPeinture > 0 || ctx.globalAlpha < 0.5) return null;
      var style = plein ? ctx.fillStyle : ctx.strokeStyle, c = couleurDe(style);
      if (!c || c[3] < 0.5) return null;
      var m = origGetTransform.call(ctx), e = plein ? 1 : Math.max(1, ctx.lineWidth / 2) + 2;
      var q = boite(m, bb[0] - e, bb[1] - e, bb[2] + e, bb[3] + e);
      var w = q[2] - q[0], h = q[3] - q[1];
      if (w > cv.width * 0.25 || h > cv.height * 0.3 || (plein && w * h > cv.width * cv.height * 0.004)) return null;
      var cle = '\u0002' + (cv.__moalimVoilesCle || '') + style + (plein ? 'f' : 's') + Math.round(q[0]) + ',' + Math.round(q[1]) + ',' + Math.round(w) + ',' + Math.round(h);
      return memoire(cv, cle, function (fd, prise) {
        var vue = vueDe(cv, q), fond = fondDe(fd, q[0], q[1], q[2], q[3], [c, prise], null, vue);
        mesure[0] = mesure[1] = 99;
        var r = fond ? encreLisible(c, false, fond, 3, true, vue) : null;
        if (window.__moalimJournalLisible && fond && r) window.__moalimJournalLisible.push({ forme: plein ? 'fill' : 'stroke', style: style, boite: q, fond: fond[1], choix: r, avant: mesure[0], apres: mesure[1] });
        return r;
      });
    }
    /* Les grandes zones peintes de chaque canevas (écran d'oscilloscope, panneau en dégradé…), notées en clair pour le
       repérage des feuilles claires (plus bas) : peintes, elles sont claires DANS le canevas (le retour les a éclaircies
       d'avance) sans être des feuilles. Rectangles en pixels du canevas, avec l'heure du dernier dessin. */
    function noterPeint(ctx, nom, a) {
      var cv = ctx.canvas, r = null;
      if (!cv || !cv.width) return;
      if (nom === 'fill' && !a.length) { var b = ctx.__moalimChemin; if (b) r = [b[0], b[1], b[2], b[3]]; }
      else if (nom === 'fillRect') r = [a[0], a[1], a[0] + a[2], a[1] + a[3]];
      else if (nom === 'drawImage' && a[0]) {
        var n = a.length, src = a[0];
        if (n >= 9) r = [a[5], a[6], a[5] + a[7], a[6] + a[8]];
        else if (n >= 5) r = [a[1], a[2], a[1] + a[3], a[2] + a[4]];
        else r = [a[1], a[2], a[1] + (src.naturalWidth || src.videoWidth || src.width || 0), a[2] + (src.naturalHeight || src.videoHeight || src.height || 0)];
      }
      if (!r || !r.every(isFinite)) return;
      var q = boite(origGetTransform.call(ctx), Math.min(r[0], r[2]), Math.min(r[1], r[3]), Math.max(r[0], r[2]), Math.max(r[1], r[3]));
      if ((q[2] - q[0]) * (q[3] - q[1]) < cv.width * cv.height * 0.01) return;
      var liste = cv.__moalimPeints || (cv.__moalimPeints = []), t = Date.now();
      for (var i = 0; i < liste.length; i++) {
        var p = liste[i];
        if (Math.abs(p[0] - q[0]) < 4 && Math.abs(p[1] - q[1]) < 4 && Math.abs(p[2] - q[2]) < 4 && Math.abs(p[3] - q[3]) < 4) { p[4] = t; return; }
      }
      q.push(t); liste.push(q);
      if (liste.length > 40) cv.__moalimPeints = liste.slice(-40);
      cv.__moalimPeintsTaille = cv.width + 'x' + cv.height;
    }
    /* Une nouvelle image commence (tout le canevas effacé, ou couvert d'un fond opaque) : les zones peintes notées
       sont celles de l'image précédente. Une figure immobile garde les siennes (15/12/2026 : sur « Établir L », le
       panneau peint d'une figure finie, oublié au bout d'un temps, passait sous un voile et sortait beige). */
    function effacer(ctx, a, opaque) {
      var cv = ctx.canvas;
      if (!cv || !opaque || !cv.width || !cv.height) return;
      var q = boite(origGetTransform.call(ctx), a[0], a[1], a[0] + a[2], a[1] + a[3]);
      if ((Math.min(q[2], cv.width) - Math.max(q[0], 0)) * (Math.min(q[3], cv.height) - Math.max(q[1], 0)) < cv.width * cv.height * 0.9) return;
      if (cv.__moalimPeints && cv.__moalimPeints.length) cv.__moalimPeints = [];
      cv.__moalimImage = null; cv.__moalimImageTrop = false;
    }
    /* Les écritures de l'image en cours (depuis le dernier effacement), pour les revoir quand la figure s'arrête. */
    function noterTexte(ctx, args, plein, style, choix, halo) {
      var cv = ctx.canvas;
      if (!cv || (!plein && ctx.lineWidth >= 2)) return;
      var l = cv.__moalimImage || (cv.__moalimImage = []);
      if (l.length >= 1500) { cv.__moalimImageTrop = true; return; }
      var m = origGetTransform.call(ctx), s = String(args[0]), x = +args[1], y = +args[2];
      l.push({ s: s, x: x, y: y, p: plein, st: style, f: ctx.font, al: ctx.textAlign, bl: ctx.textBaseline, di: ctx.direction,
        m: [m.a, m.b, m.c, m.d, m.e, m.f], ga: ctx.globalAlpha, lw: ctx.lineWidth, gco: ctx.globalCompositeOperation, c: choix,
        h: !!(halo && halo.s === s && halo.x === x && halo.y === y), mw: args.length > 3 ? args[3] : undefined });
    }
    /* L'écriture se voit-elle encore dans la copie (rien ne l'a recouverte depuis) ? Ses lettres y ont la couleur de son
       encre plutôt que celle du fond. */
    function encreVisible(ctx, r, fd) {
      var m = origGetTransform.call(ctx), t = origMeasure.call(ctx, r.s);
      var g = t.actualBoundingBoxLeft, d = t.actualBoundingBoxRight, h = t.actualBoundingBoxAscent, b = t.actualBoundingBoxDescent;
      if (!(g + d > 0) || !(h + b > 0)) return false;
      var q = boite(m, r.x - g, r.y - h - 2, r.x + d, r.y + b + 2), libre = masqueDe(ctx, m, r.s, r.x, r.y, fd, q);
      if (!libre) return false;
      var fond = fondDe(fd, q[0], q[1], q[2], q[3], null, libre, VUE), st = couleurDe(r.c || r.st);
      if (!fond || !st) return false;
      var a = r.c ? r.ga : st[3] * r.ga, B = fond[0], ink = melange(B, st, a);
      var ecart = Math.abs(ink[0] - B[0]) + Math.abs(ink[1] - B[1]) + Math.abs(ink[2] - B[2]);
      if (ecart < 0.06) return true;   // encre et fond trop proches pour en juger : l'écriture est là, illisible
      var ax = Math.max(0, Math.floor(q[0] / fd.f)), bx = Math.min(fd.gw - 1, Math.ceil(q[2] / fd.f));
      var ay = Math.max(0, Math.floor(q[1] / fd.f)), by = Math.min(fd.gh - 1, Math.ceil(q[3] / fd.f)), n = 0, k = 0;
      for (var gy = ay; gy <= by; gy++) for (var gx = ax; gx <= bx; gx++) {
        if (libre(gx, gy)) continue;
        var i = 4 * (gy * fd.gw + gx), al = fd.d[i + 3] / 255;
        var c = [fd.d[i] / 255 * al + FOND_PAGE[0] * (1 - al), fd.d[i + 1] / 255 * al + FOND_PAGE[1] * (1 - al), fd.d[i + 2] / 255 * al + FOND_PAGE[2] * (1 - al)];
        n++;
        if (Math.abs(c[0] - ink[0]) + Math.abs(c[1] - ink[1]) + Math.abs(c[2] - ink[2]) < Math.abs(c[0] - B[0]) + Math.abs(c[1] - B[1]) + Math.abs(c[2] - B[2])) k++;
      }
      return n >= 3 && k >= Math.max(2, n * 0.1);
    }
    /* Une figure arrêtée (saut dans le temps, pause, fin) a écrit sa dernière image avec la copie d'avant : un fond
       qui venait de changer (une tranche qui jaunit, un panneau qui paraît, un objet qui passe) peut y avoir laissé une
       encre qui ne se lit plus. Chaque écriture de cette image est revue avec la copie la plus récente ; si l'encre lisible
       a changé et que l'écriture est au premier plan, elle est récrite par-dessus elle-même, avec la bonne encre.
       Rien n'est demandé à la page : les figures du kit ne se redessinent pas sur commande. */
    function verifier(cv) {
      var l = cv.__moalimImage, fd = cv.__moalimFond, ctx = null;
      if (!l || !l.length || cv.__moalimImageTrop || !fd || fd.ed !== lisEdition) return;
      try { ctx = cv.getContext('2d'); } catch (e) { return; }
      if (!ctx || ctx.__moalimDedans) return;
      var change = false;
      ctx.save();
      ctx.__moalimDedans = true; enRevue = true;
      try {
        ctx.filter = 'none'; ctx.shadowBlur = 0; ctx.shadowOffsetX = ctx.shadowOffsetY = 0; ctx.shadowColor = 'rgba(0, 0, 0, 0)';
        for (var i = 0; i < l.length; i++) {
          var r = l[i];
          if (r.h || r.revu) continue;   // une écriture revue une fois par image : pas de va-et-vient
          ctx.setTransform(r.m[0], r.m[1], r.m[2], r.m[3], r.m[4], r.m[5]);
          ctx.font = r.f; ctx.textAlign = r.al; ctx.textBaseline = r.bl; if (r.di) ctx.direction = r.di;
          ctx.globalAlpha = r.ga; ctx.lineWidth = r.lw; ctx.globalCompositeOperation = r.gco;
          if (r.p) ctx.fillStyle = r.st; else ctx.strokeStyle = r.st;
          ctx.__moalimHalo = null;
          var neu = couleurTexte(ctx, r.s, r.x, r.y, r.p, false);
          if (neu === r.c || !encreVisible(ctx, r, fd)) continue;
          if (r.p) ctx.fillStyle = neu || r.st; else ctx.strokeStyle = neu || r.st;
          (r.p ? origFillText : origStrokeText).apply(ctx, r.mw === undefined ? [r.s, r.x, r.y] : [r.s, r.x, r.y, r.mw]);
          if (window.__moalimJournalLisible) window.__moalimJournalLisible.push({ texte: r.s, style: 'revu ' + r.st, revu: true, boite: [r.m[4], r.m[5], r.m[4], r.m[5]], fond: [0, 0, 0], choix: neu, avant: 99, apres: 99 });
          r.c = neu; r.revu = true; change = true;
        }
      } catch (e) { /* une écriture de moins */ } finally { ctx.__moalimDedans = false; enRevue = false; ctx.restore(); }
      if (change) cv.__moalimSale = true;
    }
    var RETOUR_FILTRE = 'url(#moalim-encre-retour)';
    var avecRetour = function (ctx, orig, args) {
      var avant = ctx.filter;
      if (ctx.canvas) ctx.canvas.__moalimRetourne = true;
      ctx.filter = (avant && avant !== 'none' ? avant + ' ' : '') + RETOUR_FILTRE;
      try { return orig.apply(ctx, args); } finally { ctx.filter = avant; }
    };
    function ecrire(ctx, orig, args, plein) {
      var nom = plein ? 'fillStyle' : 'strokeStyle', avant = ctx[nom], peinte = objetOpaque(ctx, avant), choix = null, ombre = null, halo = ctx.__moalimHalo;
      try { choix = couleurTexte(ctx, String(args[0]), +args[1], +args[2], plein, peinte); } catch (e) { choix = null; }
      if (!peinte) { try { noterTexte(ctx, args, plein, avant, choix, halo); } catch (e) { /* rien */ } }
      if (ctx.shadowBlur > 0 || ctx.shadowOffsetX || ctx.shadowOffsetY) { ombre = ctx.shadowColor; ctx.shadowColor = 'rgba(0, 0, 0, 0)'; }
      try {
        if (choix) { ctx[nom] = choix; return orig.apply(ctx, args); }
        return peinte ? avecRetour(ctx, orig, args) : orig.apply(ctx, args);
      } finally {
        if (choix) ctx[nom] = avant;
        if (ombre !== null) ctx.shadowColor = ombre;
      }
    }
    function tracer(ctx, orig, args, plein, estPeint) {
      if (estPeint(ctx, args)) { if (plein) noterPeint(ctx, 'fill', args); return avecRetour(ctx, orig, args); }
      var choix = null;
      if (!args.length) { try { choix = couleurForme(ctx, plein); } catch (e) { choix = null; } }
      if (!choix) return orig.apply(ctx, args);
      var nom = plein ? 'fillStyle' : 'strokeStyle', avant = ctx[nom];
      ctx[nom] = choix;
      try { return orig.apply(ctx, args); } finally { ctx[nom] = avant; }
    }
    // Une méthode enveloppée deux fois (sur l'objet et sur le prototype, quand une page recopie la méthode du prototype
    // déjà enveloppée) ne passe qu'une fois par ici : sinon le retour serait appliqué deux fois.
    /* Les lumières (16/12/2026 : le centre de la tache de diffraction sortait bleu nuit, l'arc-en-ciel du prisme perdait
       son rouge). Un laser, un éclat s'AJOUTENT au dessin (`lighter`). Dans le canevas retourné, un panneau sombre est
       clair : y ajouter de la lumière assombrit l'écran. Le temps de ces tracés, le panneau est donc remis dans ses
       couleurs affichées, la lumière s'y ajoute en vraies couleurs, puis le panneau repart à travers le retour. Le
       panneau reste ouvert d'un tracé de lumière à l'autre ; il se referme au premier autre tracé, avant un clip ou un
       restore qui change la zone de dessin, et au plus tard à la fin de l'image. Sur le papier, rien ne change. */
    var LUMIERES = { lighter: 1, multiply: 1, screen: 1 }, ALLER_FILTRE = 'url(#moalim-encre-aller)';   // `multiply` : l'ombre qui affaiblit un faisceau
    var origSave = C.save, origRestore = C.restore, origClip = C.clip;
    function retourner(ctx, z, filtre) {
      origSave.call(ctx);
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = 'rgba(0, 0, 0, 0)'; ctx.filter = filtre;
      ctx.globalCompositeOperation = 'source-atop';
      origDrawImage.call(ctx, ctx.canvas, z[0], z[1], z[2], z[3], z[0], z[1], z[2], z[3]);
      origRestore.call(ctx);
    }
    function fermerLumiere(ctx) {
      var z = ctx.__moalimPanneau;
      if (!z) return;
      ctx.__moalimPanneau = null;
      retourner(ctx, z, RETOUR_FILTRE);
    }
    /* Vrai si ce tracé est une lumière sur un panneau peint (ouvert au besoin) : il se fait alors tel quel. `q` : sa boîte. */
    function enLumiere(ctx, q) {
      var cv = ctx.canvas, l = cv && cv.__moalimPeints, p = null;
      if (!LUMIERES[ctx.globalCompositeOperation]) { fermerLumiere(ctx); return false; }
      if (q && l && l.length && cv.__moalimPeintsTaille === cv.width + 'x' + cv.height) {
        var b = boite(origGetTransform.call(ctx), q[0], q[1], q[2], q[3]);
        var x = (Math.max(0, b[0]) + Math.min(cv.width, b[2])) / 2, y = (Math.max(0, b[1]) + Math.min(cv.height, b[3])) / 2;
        l.forEach(function (o) { if (x >= o[0] && x <= o[2] && y >= o[1] && y <= o[3] && (!p || (o[2] - o[0]) * (o[3] - o[1]) > (p[2] - p[0]) * (p[3] - p[1]))) p = o; });
      }
      if (!p) { fermerLumiere(ctx); return false; }
      var X = Math.max(0, Math.floor(p[0])), Y = Math.max(0, Math.floor(p[1])), z = [X, Y, Math.min(cv.width, Math.ceil(p[2])) - X, Math.min(cv.height, Math.ceil(p[3])) - Y], a = ctx.__moalimPanneau;
      if (a && a.join() === z.join()) return true;
      fermerLumiere(ctx);
      if (z[2] < 1 || z[3] < 1) return false;
      retourner(ctx, z, ALLER_FILTRE);
      ctx.__moalimPanneau = z;
      Promise.resolve().then(function () { fermerLumiere(ctx); });   // l'image est finie : rien ne reste ouvert
      return true;
    }
    function boiteDe(ctx, nom, a) {
      if (nom === 'fill' || nom === 'stroke') return a.length && typeof a[0] === 'object' ? null : ctx.__moalimChemin;
      if (nom === 'fillRect' || nom === 'strokeRect') return [a[0], a[1], a[0] + a[2], a[1] + a[3]];
      if (nom === 'fillText' || nom === 'strokeText') return [+a[1], +a[2], +a[1], +a[2]];
      var s = a[0] || {}, n = a.length;
      return n >= 9 ? [a[5], a[6], a[5] + a[7], a[6] + a[8]] : n >= 5 ? [a[1], a[2], a[1] + a[3], a[2] + a[4]] : [a[1], a[2], a[1] + (s.width || 0), a[2] + (s.height || 0)];
    }
    // une lumière sur un panneau : tracée ici, en vraies couleurs (vrai), ou laissée à la suite (faux)
    function lumiereFaite(ctx, nom, orig, a) {
      if (!ctx.__moalimPanneau && !LUMIERES[ctx.globalCompositeOperation]) return false;
      if (!enLumiere(ctx, boiteDe(ctx, nom, a))) return false;
      if (ctx.canvas) ctx.canvas.__moalimSale = true;
      // une image préparée à part (la bande du spectre) est déjà passée par le retour : on lui rend ses couleurs
      if (nom === 'drawImage' && a[0] && a[0].__moalimRetourne) {
        var avant = ctx.filter;
        ctx.filter = ALLER_FILTRE;
        try { orig.apply(ctx, a); } finally { ctx.filter = avant; }
      } else orig.apply(ctx, a);
      return true;
    }
    C.save = function () { (this.__moalimPile || (this.__moalimPile = [])).push(!!this.__moalimClip); return origSave.apply(this, arguments); };
    C.restore = function () {
      if (this.__moalimPanneau && this.__moalimClip) fermerLumiere(this);
      var r = origRestore.apply(this, arguments), p = this.__moalimPile;
      if (p && p.length) this.__moalimClip = p.pop();
      return r;
    };
    C.clip = function () { if (this.__moalimPanneau) fermerLumiere(this); this.__moalimClip = true; return origClip.apply(this, arguments); };
    function envelopper(cible, nom) {
      var orig = cible[nom];
      if (typeof orig !== 'function' || orig.__moalimPeinture) return;
      var estPeint = REGLES[nom], f;
      if (nom === 'fillText' || nom === 'strokeText') {
        var plein = nom === 'fillText';
        f = function () {
          if (!peintureVraie || this.__moalimDedans) return orig.apply(this, arguments);
          if (lumiereFaite(this, nom, orig, arguments)) return;
          if (this.canvas) this.canvas.__moalimSale = true;
          this.__moalimDedans = true;
          try { return ecrire(this, orig, arguments, plein); } finally { this.__moalimDedans = false; }
        };
      } else if (nom === 'fill' || nom === 'stroke') {
        var pleine = nom === 'fill';
        f = function () {
          if (!peintureVraie || this.__moalimDedans) return orig.apply(this, arguments);
          if (lumiereFaite(this, nom, orig, arguments)) return;
          if (this.canvas) this.canvas.__moalimSale = true;
          this.__moalimDedans = true;
          try { return tracer(this, orig, arguments, pleine, estPeint); } finally { this.__moalimDedans = false; }
        };
      } else {
        f = function () {
          if (!peintureVraie || this.__moalimDedans) return orig.apply(this, arguments);
          if (lumiereFaite(this, nom, orig, arguments)) return;
          if (this.canvas) this.canvas.__moalimSale = true;
          if (nom === 'fillRect' && arguments.length >= 4 && this.globalAlpha >= 0.99) { var fs = couleurDe(this.fillStyle); effacer(this, arguments, fs && fs[3] >= 0.99); }
          if (!estPeint(this, arguments)) return orig.apply(this, arguments);
          if (nom === 'fillRect' || nom === 'drawImage') noterPeint(this, nom, arguments);
          this.__moalimDedans = true;
          try { return avecRetour(this, orig, arguments); } finally { this.__moalimDedans = false; }
        };
      }
      f.__moalimPeinture = true;
      cible[nom] = f;
    }
    /* La boîte du chemin en cours (repère de la page), pour les flèches et traits de légende. Seulement en clair. */
    var CHEMIN = {
      beginPath: function (ctx) { ctx.__moalimChemin = null; },
      moveTo: function (ctx, a) { etendre(ctx, a[0], a[1], 0); },
      lineTo: function (ctx, a) { etendre(ctx, a[0], a[1], 0); },
      quadraticCurveTo: function (ctx, a) { etendre(ctx, a[0], a[1], 0); etendre(ctx, a[2], a[3], 0); },
      bezierCurveTo: function (ctx, a) { etendre(ctx, a[0], a[1], 0); etendre(ctx, a[2], a[3], 0); etendre(ctx, a[4], a[5], 0); },
      arcTo: function (ctx, a) { etendre(ctx, a[0], a[1], 0); etendre(ctx, a[2], a[3], 0); },
      arc: function (ctx, a) { etendre(ctx, a[0], a[1], Math.abs(a[2])); },
      ellipse: function (ctx, a) { etendre(ctx, a[0], a[1], Math.max(Math.abs(a[2]), Math.abs(a[3]))); },
      rect: function (ctx, a) { etendre(ctx, a[0], a[1], 0); etendre(ctx, a[0] + a[2], a[1] + a[3], 0); },
      clearRect: function (ctx, a) { if (a.length >= 4) effacer(ctx, a, true); },
      roundRect: function (ctx, a) { etendre(ctx, a[0], a[1], 0); etendre(ctx, a[0] + a[2], a[1] + a[3], 0); },
    };
    function etendre(ctx, x, y, r) {
      if (!(isFinite(x) && isFinite(y))) return;
      var b = ctx.__moalimChemin;
      if (!b) { ctx.__moalimChemin = [x - r, y - r, x + r, y + r]; return; }
      if (x - r < b[0]) b[0] = x - r; if (y - r < b[1]) b[1] = y - r;
      if (x + r > b[2]) b[2] = x + r; if (y + r > b[3]) b[3] = y + r;
    }
    function suivreChemin(cible, nom) {
      var orig = cible[nom];
      if (typeof orig !== 'function' || orig.__moalimChemin) return;
      var noter = CHEMIN[nom];
      var f = function () { if (peintureVraie) noter(this, arguments); return orig.apply(this, arguments); };
      f.__moalimChemin = true;
      cible[nom] = f;
    }
    Object.keys(REGLES).forEach(function (nom) { envelopper(C, nom); });
    Object.keys(CHEMIN).forEach(function (nom) { suivreChemin(C, nom); });
    var envelopperInstance = function (x) {
      Object.keys(REGLES).forEach(function (nom) { if (Object.prototype.hasOwnProperty.call(x, nom)) envelopper(x, nom); });
      Object.keys(CHEMIN).forEach(function (nom) { if (Object.prototype.hasOwnProperty.call(x, nom)) suivreChemin(x, nom); });
    };
    /* Les copies réduites, entre deux images (rappel d'animation : chaque figure a fini son dessin). Un canevas qui ne
       s'est pas redessiné peu après sa copie est arrêté : ses écritures sont revues (verifier). */
    var lisEdition = 1, tourEnCours = null;
    function tour() {
      tourEnCours = null;
      if (!peintureVraie) return;
      requestAnimationFrame(function () {
        if (!peintureVraie) return;
        var liste = document.querySelectorAll('canvas'), copies = [];
        for (var i = 0; i < liste.length; i++) {
          var cv = liste[i];
          if (cv === petit || !cv.__moalimSale) continue;
          var r = cv.getBoundingClientRect();
          if (r.width < 24 || r.height < 24 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) continue;
          cv.__moalimSale = false;
          photographier(cv);
          copies.push(cv);
        }
        if (copies.length) {
          setTimeout(function () {
            if (!peintureVraie) return;
            copies.forEach(function (cv) { if (!cv.__moalimSale) verifier(cv); });
          }, 450);
        }
        tourEnCours = setTimeout(tour, 300);
      });
    }
    lisibiliteNeuve = function () {
      lisEdition++;
      var liste = document.querySelectorAll('canvas');
      for (var i = 0; i < liste.length; i++) { liste[i].__moalimFond = liste[i].__moalimDecisions = liste[i].__moalimAvant = liste[i].__moalimSuspens = liste[i].__moalimSuspensAvant = null; liste[i].__moalimSale = true; }
      if (peintureVraie && !tourEnCours) tourEnCours = setTimeout(tour, 0);
    };
    /* Ce script est chargé en dernier : une page a pu déjà envelopper les méthodes de SON contexte (la caméra de
       commun.js recopie fill, stroke… sur l'objet), et celles-là ne passent plus par le prototype. On enveloppe aussi
       ces copies, sur les canevas 2D déjà dessinés (un canevas WebGL répond null : rien n'y est touché). */
    /* Les objets du lexique (« un objet, un seul dessin ») sont des peintures : on marque le temps de leur dessin.
       Lexique.maths est de la craie (tangentes, asymptotes) : il n'est pas touché. */
    var marquer = function (f) {
      if (typeof f !== 'function' || f.__moalimObjet) return f;
      var g = function () { enPeinture++; try { return f.apply(this, arguments); } finally { enPeinture--; } };
      try { Object.keys(f).forEach(function (k) { g[k] = f[k]; }); g.prototype = f.prototype; } catch (e) { /* rien */ }
      g.__moalimObjet = true;
      return g;
    };
    var marquerObjet = function (o, sauf) {
      if (!o || typeof o !== 'object' || o.__moalimObjets) return;
      try { Object.defineProperty(o, '__moalimObjets', { value: true }); } catch (e) { return; }
      Object.keys(o).forEach(function (k) {
        if (sauf && sauf.indexOf(k) >= 0) return;
        try { var d = Object.getOwnPropertyDescriptor(o, k); if (d && d.writable && typeof o[k] === 'function') o[k] = marquer(o[k]); } catch (e) { /* propriété figée */ }
      });
    };
    /* Seuls les objets PEINTS : verrerie et instruments réels, molécules, êtres vivants. Restent craie : les maths, la
       physique (symboles de circuit, vecteurs, trajectoires, ondes), et dans le lexique général les formules, les
       allumages, les charges et les schémas de couches de l'atome. */
    var CRAIE_DU_LEXIQUE = ['formule', 'allume', 'charge', 'graine', 'rgba', 'couche', 'placesCouche', 'placeVide', 'placesNuage',
      'repartition', 'positionsChaine', 'cheminCretes', 'atomeModele'];
    var marquerBibliotheques = function () {
      var L = window.Lexique;
      if (L && typeof L === 'object') {
        marquerObjet(L, CRAIE_DU_LEXIQUE);
        ['chimie', 'reel', 'genetique', 'muscle'].forEach(function (k) { marquerObjet(L[k]); });
      }
      ['LaboReel', 'Molecules', 'MoleculesPeintes'].forEach(function (k) { marquerObjet(window[k]); });
    };
    marquerBibliotheques();
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', marquerBibliotheques);
    enveloppesInstance = function () {
      var liste = document.querySelectorAll('canvas');
      for (var i = 0; i < liste.length; i++) {
        var x = null;
        try { x = liste[i].getContext('2d'); } catch (e) { x = null; }
        if (!x) continue;
        envelopperInstance(x);
      }
    };
  })();
  function appliquer(mode) {
    var racine = document.documentElement;
    if (!racine) return;
    racine.setAttribute('data-tableau', mode === 'clair' ? 'clair' : 'sombre');
    var avant = peintureVraie;
    peintureVraie = mode === 'clair';
    if (peintureVraie) enveloppesInstance();
    if (avant !== peintureVraie) lisibiliteNeuve();
    // une figure immobile ne se redessine pas seule : on lui demande de le faire
    if (avant !== peintureVraie) setTimeout(redessiner, 0);
    if (mode !== 'clair' || document.getElementById('moalim-encre-retour')) return;
    var ns = 'http://www.w3.org/2000/svg', svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.style.position = 'absolute';
    svg.innerHTML = RETOUR + ALLER;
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
      if (peinte(cv, x0 / GW, y0 / GH, w / GW, h / GH)) continue;
      out.push([x0 / GW, y0 / GH, w / GW, h / GH]);
    }
    return out;
  }
  /* En tableau clair, une zone PEINTE en sombre (écran d'oscilloscope, panneau en dégradé) est claire dans le canevas :
     le retour l'a éclaircie d'avance pour qu'elle s'affiche dans ses vraies couleurs. Ce n'est pas une feuille : on la
     laisse (15/12/2026 : l'écran de l'oscilloscope du circuit RLC passait sous un voile et sortait blanc). */
  function peinte(cv, fx, fy, fw, fh) {
    var liste = cv.__moalimPeints;
    if (!liste || document.documentElement.getAttribute('data-tableau') !== 'clair') return false;
    if (cv.__moalimPeintsTaille !== cv.width + 'x' + cv.height) return false;   // un canevas redimensionné est vide
    var x0 = fx * cv.width, y0 = fy * cv.height, x1 = x0 + fw * cv.width, y1 = y0 + fh * cv.height, aire = (x1 - x0) * (y1 - y0);
    for (var i = 0; i < liste.length; i++) {
      var p = liste[i];
      var w = Math.min(x1, p[2]) - Math.max(x0, p[0]), h = Math.min(y1, p[3]) - Math.max(y0, p[1]);
      if (w > 0 && h > 0 && w * h >= aire * 0.5) return true;
    }
    return false;
  }
  function passe() {
    var k = 0;
    document.querySelectorAll('canvas').forEach(function (cv) {
      if (cv === petit || !cv.width || !cv.height) return;
      var r = cv.getBoundingClientRect(); if (r.width < 60 || r.height < 60) return;
      var rects = rectangles(cv), cle = rects.map(function (q) { return q.join(','); }).join(';');
      cv.__moalimVoiles = rects;
      // un voile posé ou ôté change l'encre lisible : une nouvelle copie, puis la revue des écritures (verifier)
      if (cle !== (cv.__moalimVoilesCle || '')) { cv.__moalimVoilesCle = cle; cv.__moalimSale = true; }
      rects.forEach(function (q) {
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
