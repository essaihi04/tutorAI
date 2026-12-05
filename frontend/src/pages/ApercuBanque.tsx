/**
 * Aperçu d'un visuel de la banque du mode libre, seul et sans connexion (05/12/2026).
 *
 * Route publique : /apercu-banque?id=schema:svt_croquis_atp_adp | preset:<id> | modele3d:<id>
 *
 * La page de vérification de la banque (/media/simulations/banque/verifier.html) l'ouvre en iframe pour les
 * schémas, croquis, animations et modèles 3D dessinés par l'application. Le visuel passe par le MÊME tableau que
 * le mode libre après <montrer>ID</montrer> (AIWhiteboard) : un schéma par `schemaId`, une animation ou un modèle 3D
 * par une ligne `scientific`, avec la spécification que le serveur envoie (session_handler._ouvrir_de_la_banque).
 */
import { useMemo } from 'react';
import AIWhiteboard from '../components/session/AIWhiteboard';
import { getSchemaById } from '../components/session/schemas';
import { SCIENTIFIC_PRESETS } from '../components/session/scientific/scientificPresets';
import type { ScientificVisualSpec } from '../components/session/scientific/types';

function lireId(): string {
  try {
    return new URLSearchParams(window.location.search).get('id') || '';
  } catch {
    return '';
  }
}

export default function ApercuBanque() {
  const id = lireId();
  const [genre, cle] = id.includes(':') ? [id.slice(0, id.indexOf(':')), id.slice(id.indexOf(':') + 1)] : ['', id];

  const vue = useMemo(() => {
    if (genre === 'schema') {
      const schema = getSchemaById(cle);
      return schema ? { schemaId: cle, titre: schema.title } : null;
    }
    if (genre === 'preset') {
      const meta = (SCIENTIFIC_PRESETS as Record<string, { title?: string }>)[cle];
      if (!meta) return null;
      const spec = { engine: 'preset', presetId: cle, autoplay: true } as unknown as ScientificVisualSpec;
      return { board: { title: meta.title || cle, lines: [{ type: 'scientific' as const, content: meta.title || cle, scientific: spec }] }, titre: meta.title || cle };
    }
    if (genre === 'modele3d') {
      const spec = { engine: 'three', model: cle, title: cle, autoplay: true, labels: true, focus: 'all' } as unknown as ScientificVisualSpec;
      return { board: { title: cle, lines: [{ type: 'scientific' as const, content: cle, scientific: spec }] }, titre: cle };
    }
    return null;
  }, [genre, cle]);

  if (!vue) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#16221c', color: '#eef3ee', fontFamily: 'system-ui', padding: 24, textAlign: 'center' }}>
        <div>
          <p style={{ color: '#ff8fab', fontSize: 18 }}>Visuel introuvable : « {id || 'aucun identifiant'} »</p>
          <p style={{ color: '#a9bcb0' }}>Formats acceptés : schema:&lt;id&gt;, preset:&lt;id&gt;, modele3d:&lt;id&gt;.</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: '#0f1a14' }} data-apercu-banque={id}>
      <AIWhiteboard
        drawCommands={null}
        isVisible
        schemaId={'schemaId' in vue ? vue.schemaId : null}
        boardContent={'board' in vue ? vue.board : null}
        voiceEnabled={false}
        // sans voix ni serveur : le tableau s'écrit comme si le tuteur parlait (sinon il attend la voix)
        audioActive
        sansDefilement
      />
    </div>
  );
}
