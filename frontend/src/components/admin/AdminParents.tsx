/**
 * Onglet « Parents » du tableau de bord (10 décembre 2026).
 *
 * Demande de l'utilisateur : impliquer les parents — « commence par le bilan du dimanche et l'alerte d'absence ».
 * Pour chaque élève qui a un compte ouvert (issu d'une demande d'inscription ou créé à la main) : sa semaine (jours travaillés, temps, compétences nouvelles), son
 * absence, et deux messages prêts à partir par WhatsApp vers le parent, en français ou en darija
 * (`GET /admin/parents/bilans`, `backend/app/services/bilan_parents.py`). L'envoi se fait à la main : le bouton ouvre
 * WhatsApp avec le message écrit, puis l'envoi est noté pour ne pas écrire deux fois. Le numéro du parent vient de
 * la demande d'inscription ; s'il manque (anciens inscrits, comptes créés à la main), il se saisit ici et se garde
 * sur le compte de l'élève.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, MessageCircle, RefreshCw } from 'lucide-react';
import {
  enregistrerNumeroParent, getBilansParents, noterEnvoiParent,
  type BilansParents, type EleveParent, type LangueMessage, type TypeMessageParent,
} from '../../services/api';
import { waVers } from '../../config/contact';
import { messageErreur } from '../../utils/messageErreur';

const duree = (min: number) => (min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`);
const jourCourt = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '');
/** Un envoi « récent » : moins de 6 jours — le bilan est hebdomadaire, l'alerte ne se répète pas tous les jours. */
const recent = (iso?: string) => !!iso && Date.now() - new Date(iso).getTime() < 6 * 86400000;

function NumeroParent({ eleve, onEnregistre }: { eleve: EleveParent; onEnregistre: (numero: string) => void }) {
  const [valeur, setValeur] = useState('');
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState('');
  const enregistrer = async () => {
    if (valeur.replace(/\D/g, '').length < 8) { setErreur('Numéro invalide'); return; }
    setEnvoi(true); setErreur('');
    try {
      await enregistrerNumeroParent(eleve.student_id, valeur.trim());
      onEnregistre(valeur.trim());
    } catch (e: any) { setErreur(messageErreur(e, 'Enregistrement impossible')); }
    finally { setEnvoi(false); }
  };
  return (
    <div>
      <div className="flex items-center gap-1.5">
        <input
          type="tel" value={valeur} onChange={e => setValeur(e.target.value)} placeholder="06 00 00 00 00"
          aria-label={`Numéro du parent de ${eleve.prenom}`}
          className="w-36 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
        />
        <button type="button" onClick={enregistrer} disabled={envoi} className="rounded-lg bg-gray-900 px-2.5 py-1 text-xs font-semibold text-white disabled:opacity-50">
          {envoi ? '…' : 'Enregistrer'}
        </button>
      </div>
      {erreur && <p className="mt-1 text-xs text-rose-600">{erreur}</p>}
    </div>
  );
}

export default function AdminParents() {
  const [data, setData] = useState<BilansParents | null>(null);
  const [chargement, setChargement] = useState(false);
  const [erreur, setErreur] = useState('');
  const [langue, setLangue] = useState<LangueMessage>('fr');
  const [filtre, setFiltre] = useState<'tous' | 'alerte' | 'sans' | 'anciens'>('tous');
  const [apercu, setApercu] = useState<string | null>(null);

  const charger = useCallback(async () => {
    setChargement(true); setErreur('');
    try { setData((await getBilansParents()).data); }
    catch (e: any) { setErreur(messageErreur(e, 'Lecture des bilans impossible')); }
    finally { setChargement(false); }
  }, []);
  useEffect(() => { void charger(); }, [charger]);

  const modifier = (id: string, f: (e: EleveParent) => EleveParent) =>
    setData(d => (d ? { ...d, eleves: d.eleves.map(e => (e.student_id === id ? f(e) : e)) } : d));

  /** Le clic ouvre WhatsApp (le lien lui-même) ; ici on note seulement l'envoi. */
  const noter = async (e: EleveParent, type: TypeMessageParent) => {
    modifier(e.student_id, x => ({ ...x, envois: { ...x.envois, [type]: new Date().toISOString() } }));
    try { await noterEnvoiParent(e.student_id, type); }
    catch (err: any) { setErreur(messageErreur(err, "L'envoi n'a pas pu être noté")); }
  };

  // Les élèves de cette année d'un côté, ceux des promotions passées de l'autre (compte créé avant le 1er juillet,
  // aucun travail depuis) : on n'écrit pas aux parents d'un élève qui a déjà passé son bac.
  const actuels = useMemo(() => (data?.eleves || []).filter(e => !e.ancien), [data]);
  const anciens = useMemo(() => (data?.eleves || []).filter(e => e.ancien), [data]);
  const eleves = useMemo(() => (filtre === 'anciens' ? anciens : actuels.filter(e =>
    filtre === 'tous' || (filtre === 'alerte' ? e.semaine.alerte : !e.parent_phone))), [actuels, anciens, filtre]);
  const sansParent = actuels.filter(e => !e.parent_phone).length;
  const aAlerter = actuels.filter(e => e.semaine.alerte).length;

  const Bouton = ({ e, type }: { e: EleveParent; type: TypeMessageParent }) => {
    const fait = e.envois[type];
    const style = type === 'absence'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-emerald-600 hover:bg-emerald-700 text-white';
    return (
      <div className="flex flex-col items-start gap-0.5">
        <a
          href={waVers(e.parent_phone, e.messages[type][langue])} target="_blank" rel="noopener noreferrer"
          onClick={() => void noter(e, type)}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold ${recent(fait) ? 'bg-gray-100 text-gray-500 hover:bg-gray-200' : style}`}
        >
          <MessageCircle className="h-4 w-4" />
          {type === 'bilan' ? 'Bilan' : 'Alerte'}
        </a>
        {fait && <span className="inline-flex items-center gap-1 text-xs text-gray-400"><Check className="h-3 w-3" />envoyé le {jourCourt(fait)}</span>}
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Messages aux parents</h2>
          <p className="text-sm text-gray-500">
            Bilan de la semaine (à envoyer le dimanche) et alerte après {data?.seuil_absence ?? 5} jours sans travail. Le bouton ouvre WhatsApp avec le message écrit.
          </p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <div className="inline-flex overflow-hidden rounded-lg border border-gray-200 text-sm">
            {(['fr', 'ar'] as LangueMessage[]).map(l => (
              <button key={l} type="button" onClick={() => setLangue(l)} className={`px-3 py-1.5 font-semibold ${langue === l ? 'bg-gray-900 text-white' : 'bg-white text-gray-600'}`}>
                {l === 'fr' ? 'Français' : 'الدارجة'}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => void charger()} disabled={chargement} className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm text-gray-700 disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${chargement ? 'animate-spin' : ''}`} />Actualiser
          </button>
        </div>
      </div>

      {erreur && <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{erreur}</div>}

      <div className="flex flex-wrap gap-2 text-sm">
        {([
          ['tous', `Élèves de cette année (${actuels.length})`],
          ['alerte', `À alerter (${aAlerter})`],
          ['sans', `Sans numéro de parent (${sansParent})`],
          ['anciens', `Anciens élèves (${anciens.length})`],
        ] as const).map(([cle, libelle]) => (
          <button key={cle} type="button" onClick={() => setFiltre(cle)} className={`rounded-full px-3 py-1.5 font-semibold ${filtre === cle ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 border border-gray-200'}`}>
            {libelle}
          </button>
        ))}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3">Élève</th>
              <th className="px-4 py-3">Parent</th>
              <th className="px-4 py-3">Cette semaine</th>
              <th className="px-4 py-3">Absence</th>
              <th className="px-4 py-3">Messages</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {eleves.map(e => {
              const s = e.semaine;
              return (
                <tr key={e.student_id} className="align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-gray-900">{e.prenom} {e.nom}</div>
                    <div className="text-xs text-gray-400">{e.phone || (e.origine === 'manuel' ? 'Compte créé à la main' : '')}</div>
                  </td>
                  <td className="px-4 py-3">
                    {e.parent_phone
                      ? <span className="tabular-nums text-gray-700">{e.parent_phone}</span>
                      : <NumeroParent eleve={e} onEnregistre={n => modifier(e.student_id, x => ({ ...x, parent_phone: n }))} />}
                  </td>
                  <td className="px-4 py-3">
                    <div className="tabular-nums text-gray-900"><b>{s.jours}</b> jour{s.jours > 1 ? 's' : ''} sur 7 · {duree(s.minutes)}</div>
                    {s.nouveaux.length > 0 && <div className="mt-0.5 text-xs text-emerald-700">Nouveau : {s.nouveaux.join(', ')}{s.nouveaux_total > s.nouveaux.length ? ` (+${s.nouveaux_total - s.nouveaux.length})` : ''}</div>}
                    {s.a_revoir.length > 0 && <div className="mt-0.5 text-xs text-amber-700">À revoir : {s.a_revoir.join(', ')}</div>}
                  </td>
                  <td className="px-4 py-3">
                    {!s.a_commence
                      ? <span className="text-gray-400">Pas encore commencé</span>
                      : s.alerte
                        ? <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700"><AlertTriangle className="h-3.5 w-3.5" />{s.absence_jours} jours</span>
                        : <span className="text-gray-600">{s.absence_jours === 0 ? "Aujourd'hui" : `Il y a ${s.absence_jours} jour${(s.absence_jours || 0) > 1 ? 's' : ''}`}</span>}
                  </td>
                  <td className="px-4 py-3">
                    {e.parent_phone ? (
                      <div className="flex flex-wrap items-start gap-2">
                        <Bouton e={e} type="bilan" />
                        {(s.alerte || !s.a_commence) && <Bouton e={e} type="absence" />}
                        <button type="button" onClick={() => setApercu(apercu === e.student_id ? null : e.student_id)} className="px-1 py-1.5 text-xs text-gray-500 underline">
                          {apercu === e.student_id ? 'Masquer' : 'Lire'}
                        </button>
                      </div>
                    ) : <span className="text-xs text-gray-400">Ajoutez le numéro du parent</span>}
                    {apercu === e.student_id && (
                      <div className="mt-2 space-y-2">
                        {(['bilan', 'absence'] as TypeMessageParent[]).filter(t => t === 'bilan' || s.alerte || !s.a_commence).map(t => (
                          <pre key={t} dir={langue === 'ar' ? 'rtl' : 'ltr'} className="max-w-md whitespace-pre-wrap rounded-lg bg-gray-50 p-3 font-sans text-sm text-gray-700">{e.messages[t][langue]}</pre>
                        ))}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {!eleves.length && (
              <tr><td colSpan={5} className="px-4 py-10 text-center text-gray-400">{chargement ? 'Lecture…' : filtre === 'tous' ? "Aucun élève de cette année n'a encore de compte." : 'Aucun élève dans cette liste.'}</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
