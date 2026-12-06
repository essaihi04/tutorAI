import type { ScientificSchema } from './types';
import { SVG_DEFS } from './svgDefs';

import * as svtModule from './schemas_svt';
import * as svtEnergySketchModule from './schemas_svt_energy_sketches';
import * as physModule from './schemas_physics';
import * as physSketchModule from './schemas_physics_sketches';
import * as physWavesModule from './schemas_physics_waves_reference';
import * as chemModule from './schemas_chemistry';
import * as chemSketchModule from './schemas_chemistry_sketches';
import * as mathModule from './schemas_math';
import * as mathSketchModule from './schemas_math_sketches';
// La banque des visuels du tuteur, un fichier par cours (04/12/2026).
import * as cours_math_ch1_limites_continuite from './cours/math_ch1_limites_continuite';
import * as cours_math_ch2_derivation_etude_fonctions from './cours/math_ch2_derivation_etude_fonctions';
import * as cours_math_ch3_suites_numeriques from './cours/math_ch3_suites_numeriques';
import * as cours_math_ch4_primitives from './cours/math_ch4_primitives';
import * as cours_math_ch5_fonctions_ln from './cours/math_ch5_fonctions_ln';
import * as cours_math_ch6_nombres_complexes from './cours/math_ch6_nombres_complexes';
import * as cours_phys_ch10_cinetique from './cours/phys_ch10_cinetique';
import * as cours_phys_ch11_transformations_deux_sens from './cours/phys_ch11_transformations_deux_sens';
import * as cours_phys_ch12_etat_equilibre from './cours/phys_ch12_etat_equilibre';
import * as cours_phys_ch13_acides_bases from './cours/phys_ch13_acides_bases';
import * as cours_phys_ch1_waves_exemple from './cours/phys_ch1_waves_exemple';
import * as cours_phys_ch2_ondes_periodiques from './cours/phys_ch2_ondes_periodiques';
import * as cours_phys_ch3_ondes_lumineuses from './cours/phys_ch3_ondes_lumineuses';
import * as cours_phys_ch4_radioactivite from './cours/phys_ch4_radioactivite';
import * as cours_phys_ch5_energie_nucleaire from './cours/phys_ch5_energie_nucleaire';
import * as cours_phys_ch6_dipole_RC from './cours/phys_ch6_dipole_RC';
import * as cours_phys_ch7_dipole_RL from './cours/phys_ch7_dipole_RL';
import * as cours_phys_ch8_circuit_RLC from './cours/phys_ch8_circuit_RLC';
import * as cours_phys_ch9_transformations_lentes_rapides from './cours/phys_ch9_transformations_lentes_rapides';
import * as cours_svt_ch1_reactions_responsables_liberation_energie from './cours/svt_ch1_reactions_responsables_liberation_energie';
import * as cours_svt_ch2_role_muscle_strie_squelettique from './cours/svt_ch2_role_muscle_strie_squelettique';
import * as cours_svt_ch3_notion_information_genetique from './cours/svt_ch3_notion_information_genetique';
import * as cours_svt_ch4_relation_gene_proteine from './cours/svt_ch4_relation_gene_proteine';

// ═══════════════════════════════════════════════════════════════
// Central Schema Registry
// ═══════════════════════════════════════════════════════════════

function collectSchemas(module: Record<string, unknown>): ScientificSchema[] {
  const schemas: ScientificSchema[] = [];
  for (const key of Object.keys(module)) {
    const val = module[key];
    if (val && typeof val === 'object' && 'id' in val && 'layers' in val && 'viewBox' in val) {
      schemas.push(val as ScientificSchema);
    }
  }
  return schemas;
}

const ALL_SCHEMAS: ScientificSchema[] = [
  ...collectSchemas(svtModule),
  ...collectSchemas(svtEnergySketchModule),
  ...collectSchemas(physModule),
  ...collectSchemas(physSketchModule),
  ...collectSchemas(physWavesModule),
  ...collectSchemas(chemModule),
  ...collectSchemas(chemSketchModule),
  ...collectSchemas(mathModule),
  ...collectSchemas(mathSketchModule),
  ...collectSchemas(cours_math_ch1_limites_continuite),
  ...collectSchemas(cours_math_ch2_derivation_etude_fonctions),
  ...collectSchemas(cours_math_ch3_suites_numeriques),
  ...collectSchemas(cours_math_ch4_primitives),
  ...collectSchemas(cours_math_ch5_fonctions_ln),
  ...collectSchemas(cours_math_ch6_nombres_complexes),
  ...collectSchemas(cours_phys_ch10_cinetique),
  ...collectSchemas(cours_phys_ch11_transformations_deux_sens),
  ...collectSchemas(cours_phys_ch12_etat_equilibre),
  ...collectSchemas(cours_phys_ch13_acides_bases),
  ...collectSchemas(cours_phys_ch1_waves_exemple),
  ...collectSchemas(cours_phys_ch2_ondes_periodiques),
  ...collectSchemas(cours_phys_ch3_ondes_lumineuses),
  ...collectSchemas(cours_phys_ch4_radioactivite),
  ...collectSchemas(cours_phys_ch5_energie_nucleaire),
  ...collectSchemas(cours_phys_ch6_dipole_RC),
  ...collectSchemas(cours_phys_ch7_dipole_RL),
  ...collectSchemas(cours_phys_ch8_circuit_RLC),
  ...collectSchemas(cours_phys_ch9_transformations_lentes_rapides),
  ...collectSchemas(cours_svt_ch1_reactions_responsables_liberation_energie),
  ...collectSchemas(cours_svt_ch2_role_muscle_strie_squelettique),
  ...collectSchemas(cours_svt_ch3_notion_information_genetique),
  ...collectSchemas(cours_svt_ch4_relation_gene_proteine),
];

// Index by id for O(1) lookup
const SCHEMA_BY_ID = new Map<string, ScientificSchema>();
for (const s of ALL_SCHEMAS) {
  SCHEMA_BY_ID.set(s.id, s);
}

// ═══════════════════════════════════════════════════════════════
// Public API
// ═══════════════════════════════════════════════════════════════

/** Get a schema by its exact id */
export function getSchemaById(id: string): ScientificSchema | undefined {
  return SCHEMA_BY_ID.get(id);
}

/** Get all schemas */
export function getAllSchemas(): ScientificSchema[] {
  return ALL_SCHEMAS;
}

/** Get schemas filtered by subject */
export function getSchemasBySubject(subject: ScientificSchema['subject']): ScientificSchema[] {
  return ALL_SCHEMAS.filter(s => s.subject === subject);
}

/**
 * Search schemas by keyword(s). Returns schemas ranked by relevance score.
 * Supports French, Arabic, and technical terms.
 */
export function searchSchemas(query: string, subject?: ScientificSchema['subject']): ScientificSchema[] {
  const normalised = query.toLowerCase().trim();
  if (!normalised) return [];

  const tokens = normalised.split(/[\s,;]+/).filter(t => t.length > 1);

  const scored: { schema: ScientificSchema; score: number }[] = [];

  for (const schema of ALL_SCHEMAS) {
    if (subject && schema.subject !== subject) continue;

    let score = 0;

    // Exact id match — highest priority
    if (schema.id === normalised) {
      score += 100;
    }

    // Title match
    const titleLower = schema.title.toLowerCase();
    for (const token of tokens) {
      if (titleLower.includes(token)) score += 10;
    }

    // Keyword match
    for (const kw of schema.keywords) {
      const kwLower = kw.toLowerCase();
      for (const token of tokens) {
        if (kwLower === token) score += 8;
        else if (kwLower.includes(token) || token.includes(kwLower)) score += 4;
      }
    }

    // Category match
    for (const token of tokens) {
      if (schema.category.includes(token)) score += 2;
    }

    if (score > 0) {
      scored.push({ schema, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.map(s => s.schema);
}

/**
 * Find the single best schema matching a query string.
 * Returns undefined if no match found.
 */
export function findBestSchema(query: string, subject?: ScientificSchema['subject']): ScientificSchema | undefined {
  const results = searchSchemas(query, subject);
  return results.length > 0 ? results[0] : undefined;
}

// Re-export types and defs
export type { ScientificSchema, SchemaLayer, SchemaAnnotation, SchemaHighlight } from './types';
export { SVG_DEFS };
