"""Ce que le tuteur dit, la simulation le montre : le réglage du cas nommé (08/12/2026, l'utilisateur, prod).

« Dans la simulation où il y a un changement de paramètre, il dit des choses qui ne sont pas dans les paramètres
standard : il doit la changer pour que ce qu'il dit corresponde à la simulation. »

En prod, le 08/12 : le tuteur expliquait « la fusion complète : la deuxième excitation tombe pendant la contraction,
un seul sommet, plus haut » pendant que la scène « deux excitations » jouait son réglage par défaut ; en mode libre, il
n'a piloté aucune simulation de la séance (simulation_pilotee vide dans tout le journal).

Les laboratoires au tableau déclarent leurs moments (play_until) et, quand ils en ont, leurs RÉGLAGES STANDARD (un
moment-réglage pose le paramètre puis rejoue : « tetanos_parfait » = 40 Hz) avec leur sens
(command_schema.play_until.sens). On choisit le moment dont le sens recoupe le plus la réponse du tuteur, seulement
s'il se détache nettement : une réponse qui énumère trois cas ne fige rien.
"""

from __future__ import annotations

import re
from typing import Optional

from app.services import banque

_MOTS_VIDES = frozenset(banque.mots("tombe tombent pendant après avant deux seul seule plus moins même la le les "
                                    "une des chaque précédente secousse stimulation stimulations excitation"))


def moments_et_sens(manifest: dict) -> dict[str, str]:
    """{moment: sens} : les moments déclarés par la simulation (play_until), avec leur sens quand elle le donne."""
    caps = (manifest or {}).get("capabilities") or {}
    schema = ((caps.get("config") or {}).get("command_schema") or caps.get("command_schema") or {})
    pu = schema.get("play_until") or {}
    if not isinstance(pu, dict):
        return {}
    sens = pu.get("sens") if isinstance(pu.get("sens"), dict) else {}
    noms = []
    texte = str(pu.get("moment") or "")
    if texte:
        noms = [n.strip() for n in texte.split("(")[0].split("|") if n.strip()]
    out = {n: str(sens.get(n) or "") for n in noms}
    for n, s in sens.items():
        out.setdefault(str(n), str(s or ""))
    return out


def _mots_du_moment(nom: str, sens: str) -> set[str]:
    return (banque.mots(f"{nom.replace('_', ' ')} {sens}")) - _MOTS_VIDES


def moment_dit(reponse: str, manifest: dict) -> Optional[str]:
    """Le moment (réglage standard) dont parle la réponse, ou None si elle n'en désigne pas un nettement."""
    moments = moments_et_sens(manifest)
    if not moments:
        return None
    dits = banque.mots(re.sub(r"<[^>]+>", " ", reponse or "")) - _MOTS_VIDES
    if not dits:
        return None
    scores = sorted(((len(dits & _mots_du_moment(n, s)), n) for n, s in moments.items() if s), reverse=True)
    if not scores:
        return None
    meilleur = scores[0]
    second = scores[1][0] if len(scores) > 1 else 0
    if meilleur[0] >= 2 and meilleur[0] >= second + 2:
        return meilleur[1]
    return None


def pilote_deja(reponse: str) -> bool:
    """La réponse commande déjà la simulation (<ui> … "type":"simulation" … "control")."""
    return bool(re.search(r'"type"\s*:\s*"simulation"[^<]*"control"', reponse or ""))


def bloc_prompt(manifest: dict) -> str:
    """Les réglages standard de la simulation ouverte : le tuteur ne cite que ceux-là."""
    moments = {n: s for n, s in moments_et_sens(manifest).items() if s}
    if not moments:
        return ""
    lignes = ["[RÉGLAGES STANDARD DE LA SIMULATION OUVERTE] Les cas et les valeurs que tu cites sont CEUX-LÀ, pas "
              "d'autres (pas d'autre fréquence, d'autre intervalle, d'autre nombre) ; quand tu expliques un cas, "
              "montre-le avec play_until {moment} juste après la phrase qui le dit :"]
    lignes += [f"  - {n} : {s}" for n, s in moments.items()]
    return "\n".join(lignes)
