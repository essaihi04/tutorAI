import ChampReponse from '../course/SaisieReponse';
import { renderMixedContent } from './boardLines';

/**
 * La réponse de l'élève ouverte au tableau (07/12/2026).
 *
 * L'utilisateur : « s'il demande une question, il peut ouvrir un QCM… ou laisser un espace libre pour qu'on met la
 * réponse », sans passer par la discussion. Le tuteur pose sa question à l'oral et choisit la forme (balise
 * <reponse_tableau>, services/reponse_tableau.py) ; la séance envoie l'événement `reponse_tableau`. Ce que l'élève
 * choisit ou écrit repart au tuteur comme une réponse ordinaire : c'est lui qui juge.
 */
export type CarteReponse = {
  forme: 'qcm' | 'vrai_faux' | 'ecrit';
  question?: string;
  choix?: string[];
};

const craie = { fontFamily: "'Patrick Hand', 'Caveat', cursive" } as const;
const LETTRES = ['A', 'B', 'C', 'D', 'E'];

export default function ReponseAuTableau({ carte, onRepondre, onFermer, disabled }: {
  carte: CarteReponse;
  onRepondre: (texte: string) => void;
  onFermer: () => void;
  disabled?: boolean;
}) {
  const bouton = 'min-h-10 court:min-h-8 px-3 py-1 rounded-xl text-[16px] court:text-[15px] text-left text-white/95 '
    + 'bg-white/[0.06] border border-amber-100/30 hover:bg-amber-200/15 hover:border-amber-200/60 '
    + 'disabled:opacity-40 transition';
  // (07/12/2026, l'utilisateur : « le bloc de question masque l'expérience ») : choix courts sur une seule ligne
  const choix = carte.choix || [];
  const enLigne = choix.length > 0 && choix.length <= 4 && choix.every(c => c.length <= 34);
  return (
    <div
      className="w-full max-h-full overflow-y-auto text-white rounded-2xl border border-amber-100/25 bg-[#0f2219]/95 shadow-2xl shadow-black/50 px-3 py-2 court:py-1.5 animate-[fadeSlideIn_0.3s_ease-out]"
      role="group"
      aria-label="Ta réponse"
    >
      <div className="flex items-start gap-2 mb-1.5 court:mb-1">
        <span className="shrink-0 text-[15px] text-amber-200/90 leading-snug" style={craie}>✍️ Ta réponse</span>
        {carte.question ? (
          <span dir="auto" className="flex-1 min-w-0 text-[16px] court:text-[15px] text-white/90 leading-snug line-clamp-2" style={craie} title={carte.question}
            dangerouslySetInnerHTML={{ __html: renderMixedContent(carte.question) }} />
        ) : <span className="flex-1" />}
        {carte.forme !== 'ecrit' && (
          <button
            disabled={disabled}
            onClick={() => onRepondre("Je ne sais pas")}
            className="shrink-0 text-[13px] leading-snug text-white/55 hover:text-white/85 disabled:opacity-40 px-1"
          >
            Je ne sais pas
          </button>
        )}
        <button
          onClick={onFermer}
          className="shrink-0 ml-auto text-white/50 hover:text-white text-sm px-1.5"
          aria-label="Fermer"
          title="Répondre autrement (micro ou discussion)"
        >
          ✕
        </button>
      </div>

      {carte.forme === 'qcm' && (
        <div className={`grid gap-1.5 ${enLigne && choix.length > 2 ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2'}`}>
          {choix.map((c, i) => (
            <button key={c} disabled={disabled} onClick={() => onRepondre(c)} className={bouton} style={craie} dir="auto">
              <span className="text-amber-200/80 mr-1.5">{LETTRES[i] || '•'}</span>
              <span dangerouslySetInnerHTML={{ __html: renderMixedContent(c) }} />
            </button>
          ))}
        </div>
      )}

      {carte.forme === 'vrai_faux' && (
        <div className="grid grid-cols-2 gap-1.5">
          <button disabled={disabled} onClick={() => onRepondre('Vrai')} className={`${bouton} text-center !text-emerald-200`} style={craie}>
            ✔ Vrai
          </button>
          <button disabled={disabled} onClick={() => onRepondre('Faux')} className={`${bouton} text-center !text-rose-200`} style={craie}>
            ✘ Faux
          </button>
        </div>
      )}

      {carte.forme === 'ecrit' && (
        <ChampReponse
          onEnvoyer={onRepondre}
          disabled={disabled}
          contexte={{ enonce: carte.question }}
          placeholder="Écris ta réponse ici…"
          libelle="Répondre"
        />
      )}

    </div>
  );
}
