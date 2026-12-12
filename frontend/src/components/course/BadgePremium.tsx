import { DORE } from '../../services/premium';

/**
 * Étiquette dorée à la place d'un bouton réservé à la version Premium (lien public : micro). Icône d'erreur, bien
 * lisible (15 px au moins), jamais cliquable.
 */
export default function BadgePremium({ quoi, petit = false }: { quoi: string; petit?: boolean }) {
  return (
    <span role="note" data-premium data-couleurs-vraies title={`${quoi} : réservé à la version Premium`}
      className={`inline-flex shrink-0 select-none items-center gap-1.5 rounded-full font-bold ${petit ? 'px-2.5 py-1' : 'px-3.5 py-1.5'}`}
      style={{ background: DORE.fond, color: DORE.texte, border: `1px solid ${DORE.bord}`, boxShadow: DORE.ombre,
        fontSize: 15, lineHeight: 1.25, fontFamily: 'system-ui, sans-serif', whiteSpace: 'nowrap' }}>
      <span aria-hidden>⚠️</span>{quoi} : version Premium <span aria-hidden>👑</span>
    </span>
  );
}
