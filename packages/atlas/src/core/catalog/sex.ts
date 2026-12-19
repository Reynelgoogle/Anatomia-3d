/*!
 * SPDX-License-Identifier: CPAL-1.0
 *
 * The contents of this file are subject to the Common Public Attribution License
 * Version 1.0 (the "License"); you may not use this file except in compliance with
 * the License. You may obtain a copy of the License at
 * https://opensource.org/license/CPAL-1.0 and in the accompanying LICENSE.md.
 * The License is based on the Mozilla Public License Version 1.1 but Sections 14
 * and 15 have been added to cover use of software over a computer network and
 * provide for limited attribution for the Original Developer. In addition,
 * Exhibit A has been modified to be consistent with Exhibit B.
 *
 * Software distributed under the License is distributed on an "AS IS" basis,
 * WITHOUT WARRANTY OF ANY KIND, either express or implied. See the License for
 * the specific language governing rights and limitations under the License.
 *
 * The Original Code is Svitylo 3D Anatomy Atlas.
 * The Original Developer is the Initial Developer.
 * The Initial Developer of the Original Code is authorOd.
 * All portions of the code written by authorOd are Copyright (c) 2026 authorOd.
 * All Rights Reserved.
 * Contributor(s): see the source history and accompanying copyright notices.
 */
import type { ViewState } from '../../schema/index.js';
import type { ExpandMode, IndexedStructure, StructureIndex } from './structure-index.js';

export type AnatomySex = 'male' | 'female';

export const FEMALE_SKIN_IDS = [
  'regions.female_epigastric_region_l',
  'regions.female_epigastric_region_r',
  'regions.female_hypochondriac_region_l',
  'regions.female_hypochondriac_region_r',
  'regions.female_hypogastric_region_l',
  'regions.female_hypogastric_region_r',
  'regions.female_inguinal_region_l',
  'regions.female_inguinal_region_r',
  'regions.female_lateral_region_of_abdomen_l',
  'regions.female_lateral_region_of_abdomen_r',
  'regions.female_umbilical_region_l',
  'regions.female_umbilicus_l',
  'regions.female_umbilical_region_r',
  'regions.female_umbilicus_r',
  'regions.female_infrascapular_region_l',
  'regions.female_infrascapular_region_r',
  'regions.female_interscapular_region_l',
  'regions.female_interscapular_region_r',
  'regions.female_lumbar_region_l',
  'regions.female_lumbar_region_r',
  'regions.female_sacral_region_l',
  'regions.female_sacral_region_r',
  'regions.female_scapular_region_l',
  'regions.female_scapular_region_r',
  'regions.female_triangle_of_auscultation_l',
  'regions.female_triangle_of_auscultation_r',
  'regions.female_vertebral_region_l',
  'regions.female_vertebral_region_r',
  'regions.female_anterior_region_of_thigh_l',
  'regions.female_femoral_triangle_l',
  'regions.female_anterior_region_of_thigh_r',
  'regions.female_femoral_triangle_r',
  'regions.female_posterior_region_of_thigh_l',
  'regions.female_posterior_region_of_thigh_r',
  'regions.female_gluteal_region_l',
  'regions.female_gluteal_fold_l',
  'regions.female_gluteal_region_r',
  'regions.female_gluteal_fold_r',
  'regions.female_hip_region_l',
  'regions.female_hip_region_r',
  'regions.female_carotid_triangle_l',
  'regions.female_carotid_triangle_r',
  'regions.female_muscular_triangle_l',
  'regions.female_muscular_triangle_r',
  'regions.female_submandibular_triangle_l',
  'regions.female_submandibular_triangle_r',
  'regions.female_submental_triangle_l',
  'regions.female_submental_triangle_r',
  'regions.female_greater_supraclavicular_fossa_l',
  'regions.female_greater_supraclavicular_fossa_r',
  'regions.female_lateral_region_of_neck_l',
  'regions.female_lateral_region_of_neck_r',
  'regions.female_posterior_region_of_neck_l',
  'regions.female_posterior_region_of_neck_r',
  'regions.female_sternocleidomastoid_region_l',
  'regions.female_lesser_supraclavicular_fossa_l',
  'regions.female_sternocleidomastoid_region_r',
  'regions.female_lesser_supraclavicular_fossa_r',
  'regions.female_anal_region_l',
  'regions.female_anal_region_r',
  'regions.female_deltopectoral_triangle_l',
  'regions.female_deltopectoral_triangle_r',
  'regions.female_infraclavicular_fossa_l',
  'regions.female_infraclavicular_fossa_r',
  'regions.female_pectoral_region_l',
  'regions.female_inframammary_region_l',
  'regions.female_mammary_region_l',
  'regions.female_pectoral_region_r',
  'regions.female_inframammary_region_r',
  'regions.female_mammary_region_r',
  'regions.female_presternal_region_l',
  'regions.female_presternal_region_r',
  'regions.female_lateral_region_of_thorax_l',
  'regions.female_lateral_region_of_thorax_r',
  'regions.female_deltoid_region_l',
  'regions.female_deltoid_region_r',
  'regions.female_anterior_region_of_arm_l',
  'regions.female_lateral_bicipital_groove_l',
  'regions.female_medial_bicipital_groove_l',
  'regions.female_anterior_region_of_arm_r',
  'regions.female_lateral_bicipital_groove_r',
  'regions.female_medial_bicipital_groove_r',
  'regions.female_posterior_region_of_arm_l',
  'regions.female_posterior_region_of_arm_r',
  'regions.female_urogenital_region_l',
  'regions.female_urogenital_region_r',
  'regions.female_pubic_hairs',
] as const;

export const MALE_SKIN_SWAPPED_IDS: readonly string[] = FEMALE_SKIN_IDS.map((id) =>
  id.replace('regions.female_', 'regions.'),
);

const FEMALE_SKIN_SET = new Set<string>(FEMALE_SKIN_IDS);
const MALE_SKIN_SET = new Set<string>(MALE_SKIN_SWAPPED_IDS);

export const FEMALE_ONLY_ROOT_IDS = [
  'visceral.female_genital_system',
  'visceral.female_mammary_glands',
  'visceral.female_urinary_bladder',
  'visceral.female_urethra',
  'skeletal.female_pelvis',
  'cardiovascular.female_reproductive_vessels',
  'muscular.female_perineal_muscles',
  ...FEMALE_SKIN_IDS,
] as const;

export const MALE_ONLY_ROOT_IDS = [
  'visceral.male_genital_system',
  'cardiovascular.left_testicular_artery',
  'cardiovascular.right_testicular_artery_r',
  'cardiovascular.left_testicular_vein',
  'cardiovascular.right_testicular_vein',
  'cardiovascular.deep_artery_of_penis_l',
  'cardiovascular.dorsal_artery_of_penis_l',
  'cardiovascular.deep_artery_of_penis_r',
  'cardiovascular.dorsal_artery_of_penis_r',
  'cardiovascular.superficial_dorsal_veins_of_penis',
  'cardiovascular.deep_dorsal_vein_of_penis',
] as const;

export const MALE_SWAPPED_IN_FEMALE_IDS = [
  'visceral.urinary_bladder',
  'visceral.urethra',
  'skeletal.sacrum',
  'skeletal.coccyx',
  'skeletal.hip_bone_l',
  'skeletal.hip_bone_r',
  ...MALE_SKIN_SWAPPED_IDS,
] as const;

const MALE_VESSEL_IDS = [
  'cardiovascular.left_testicular_artery',
  'cardiovascular.right_testicular_artery_r',
  'cardiovascular.left_testicular_vein',
  'cardiovascular.right_testicular_vein',
  'cardiovascular.deep_artery_of_penis_l',
  'cardiovascular.dorsal_artery_of_penis_l',
  'cardiovascular.deep_artery_of_penis_r',
  'cardiovascular.dorsal_artery_of_penis_r',
  'cardiovascular.superficial_dorsal_veins_of_penis',
  'cardiovascular.deep_dorsal_vein_of_penis',
] as const;

export const FEMALE_SURFACE_LANDMARK_IDS = [
  // Real HRA surface breast landmarks (without internal yellow adipose fat pad)
  'visceral.areola_l',
  'visceral.areola_r',
  'visceral.areolar_glands_l',
  'visceral.areolar_glands_r',
  'visceral.nipple_l',
  'visceral.nipple_r',
  // External genital surface landmarks (visible in pudendal cleft)
  'visceral.mons_pubis',
  'visceral.labium_majus_l',
  'visceral.labium_majus_r',
  'visceral.labium_minus_l',
  'visceral.labium_minus_r',
  'visceral.prepuce_of_clitoris',
  'visceral.glans_of_clitoris',
  'visceral.vestibule_of_vagina',
] as const;

const MALE_PELVIS_IDS = ['skeletal.sacrum', 'skeletal.coccyx', 'skeletal.hip_bone_l', 'skeletal.hip_bone_r'] as const;

export interface SexUnitSets {
  readonly femaleOnlyNodes: ReadonlySet<number>;
  readonly femaleOnlyUnits: ReadonlySet<number>;
  readonly maleOnlyNodes: ReadonlySet<number>;
  readonly maleOnlyUnits: ReadonlySet<number>;
  readonly maleHiddenInFemaleNodes: ReadonlySet<number>;
  readonly maleHiddenInFemaleUnits: ReadonlySet<number>;
  readonly maleGenitalUnits: ReadonlySet<number>;
  readonly maleVesselUnits: ReadonlySet<number>;
  readonly maleBladderUnits: ReadonlySet<number>;
  readonly maleUrethraUnits: ReadonlySet<number>;
  readonly malePelvisUnits: ReadonlySet<number>;
  readonly femaleGenitalUnits: ReadonlySet<number>;
  readonly femaleBreastUnits: ReadonlySet<number>;
  readonly femaleSurfaceLandmarkUnits: ReadonlySet<number>;
  readonly femaleBladderUnits: ReadonlySet<number>;
  readonly femaleUrethraUnits: ReadonlySet<number>;
  readonly femalePelvisUnits: ReadonlySet<number>;
  readonly femaleVertebralPelvisUnits: ReadonlySet<number>;
  readonly femaleVesselUnits: ReadonlySet<number>;
  readonly femalePerinealUnits: ReadonlySet<number>;
  readonly maleSkinUnits: ReadonlySet<number>;
  readonly femaleSkinUnits: ReadonlySet<number>;
  readonly skinPairs: readonly (readonly [number, number])[];
}

const cache = new WeakMap<StructureIndex, SexUnitSets>();

function collectSubtrees(index: StructureIndex, ids: readonly string[]): { nodes: Set<number>; units: Set<number> } {
  const nodes = new Set<number>();
  const units = new Set<number>();
  const walk = (node: IndexedStructure) => {
    nodes.add(node.index);
    if (node.meshes.length > 0) units.add(node.index);
    for (const child of node.children) walk(child);
  };
  for (const id of ids) {
    const node = index.get(id);
    if (node) walk(node);
  }
  return { nodes, units };
}

export function getSexUnitSets(index: StructureIndex): SexUnitSets {
  const cached = cache.get(index);
  if (cached) return cached;

  const femaleOnly = collectSubtrees(index, FEMALE_ONLY_ROOT_IDS);
  const maleOnly = collectSubtrees(index, MALE_ONLY_ROOT_IDS);
  const maleSwapped = collectSubtrees(index, MALE_SWAPPED_IN_FEMALE_IDS);

  const maleHiddenInFemaleNodes = new Set([...maleOnly.nodes, ...maleSwapped.nodes]);
  const maleHiddenInFemaleUnits = new Set([...maleOnly.units, ...maleSwapped.units]);

  const maleGenital = collectSubtrees(index, ['visceral.male_genital_system']);
  const maleVessel = collectSubtrees(index, MALE_VESSEL_IDS);
  const maleBladder = collectSubtrees(index, ['visceral.urinary_bladder']);
  const maleUrethra = collectSubtrees(index, ['visceral.urethra']);
  const malePelvis = collectSubtrees(index, MALE_PELVIS_IDS);

  const femaleGenital = collectSubtrees(index, ['visceral.female_genital_system']);
  const femaleBreast = collectSubtrees(index, ['visceral.female_mammary_glands']);
  const femaleSurfaceLandmarks = collectSubtrees(index, FEMALE_SURFACE_LANDMARK_IDS);
  const femaleBladder = collectSubtrees(index, ['visceral.female_urinary_bladder']);
  const femaleUrethra = collectSubtrees(index, ['visceral.female_urethra']);
  const femalePelvis = collectSubtrees(index, ['skeletal.female_pelvis']);
  const femaleVertebralPelvis = collectSubtrees(index, ['skeletal.female_sacrum', 'skeletal.female_coccyx']);
  const femaleVessel = collectSubtrees(index, ['cardiovascular.female_reproductive_vessels']);
  const femalePerineal = collectSubtrees(index, ['muscular.female_perineal_muscles']);

  const maleSkinUnits = new Set<number>();
  const femaleSkinUnits = new Set<number>();
  const skinPairs: [number, number][] = [];
  for (const femaleId of FEMALE_SKIN_IDS) {
    const maleId = femaleId.replace('regions.female_', 'regions.');
    const fNode = index.get(femaleId);
    const mNode = index.get(maleId);
    if (fNode && fNode.meshes.length > 0 && mNode && mNode.meshes.length > 0) {
      skinPairs.push([mNode.index, fNode.index]);
      maleSkinUnits.add(mNode.index);
      femaleSkinUnits.add(fNode.index);
    }
  }

  const sets: SexUnitSets = {
    femaleOnlyNodes: femaleOnly.nodes,
    femaleOnlyUnits: femaleOnly.units,
    maleOnlyNodes: maleOnly.nodes,
    maleOnlyUnits: maleOnly.units,
    maleHiddenInFemaleNodes,
    maleHiddenInFemaleUnits,
    maleGenitalUnits: maleGenital.units,
    maleVesselUnits: maleVessel.units,
    maleBladderUnits: maleBladder.units,
    maleUrethraUnits: maleUrethra.units,
    malePelvisUnits: malePelvis.units,
    femaleGenitalUnits: femaleGenital.units,
    femaleBreastUnits: femaleBreast.units,
    femaleSurfaceLandmarkUnits: femaleSurfaceLandmarks.units,
    femaleBladderUnits: femaleBladder.units,
    femaleUrethraUnits: femaleUrethra.units,
    femalePelvisUnits: femalePelvis.units,
    femaleVertebralPelvisUnits: femaleVertebralPelvis.units,
    femaleVesselUnits: femaleVessel.units,
    femalePerinealUnits: femalePerineal.units,
    maleSkinUnits,
    femaleSkinUnits,
    skinPairs,
  };
  cache.set(index, sets);
  return sets;
}

export function isStructureVisibleForSex(index: StructureIndex, node: IndexedStructure, sex: AnatomySex): boolean {
  const sets = getSexUnitSets(index);
  if (sex === 'female') return !sets.maleHiddenInFemaleNodes.has(node.index);
  return !sets.femaleOnlyNodes.has(node.index);
}

export function allDefaultUnitsForSex(index: StructureIndex, sex: AnatomySex): Set<number> {
  const units = index.allDefaultUnits();
  if (sex === 'male') return units;
  const sets = getSexUnitSets(index);
  for (const u of sets.maleHiddenInFemaleUnits) units.delete(u);
  for (const u of sets.femaleOnlyUnits) units.add(u);
  return units;
}

export function subtreeUnitsForSex(index: StructureIndex, node: IndexedStructure, mode: ExpandMode, sex: AnatomySex): number[] {
  const units = new Set(index.subtreeUnits(node, mode));
  const sets = getSexUnitSets(index);
  if (sex === 'female') {
    for (const u of sets.maleHiddenInFemaleUnits) units.delete(u);
    for (const fRootId of FEMALE_ONLY_ROOT_IDS) {
      const fRoot = index.get(fRootId);
      if (fRoot && index.contains(node, fRoot)) {
        for (const u of index.subtreeUnits(fRoot, mode)) units.add(u);
      }
    }
    if (node.id === 'skeletal.vertebral_column') {
      for (const u of sets.femaleVertebralPelvisUnits) units.add(u);
    }
    if (node.id === 'regions') {
      for (const u of sets.femaleSurfaceLandmarkUnits) units.add(u);
    } else if (node.id === 'regions.female_mammary_region_l' || node.id === 'regions.female_pectoral_region_l') {
      for (const id of ['visceral.areola_l', 'visceral.areolar_glands_l', 'visceral.nipple_l']) {
        const lm = index.get(id);
        if (lm) for (const u of index.subtreeUnits(lm, mode)) units.add(u);
      }
    } else if (node.id === 'regions.female_mammary_region_r' || node.id === 'regions.female_pectoral_region_r') {
      for (const id of ['visceral.areola_r', 'visceral.areolar_glands_r', 'visceral.nipple_r']) {
        const lm = index.get(id);
        if (lm) for (const u of index.subtreeUnits(lm, mode)) units.add(u);
      }
    }
  } else if (!sets.femaleOnlyNodes.has(node.index)) {
    for (const u of sets.femaleOnlyUnits) units.delete(u);
  }
  return [...units];
}

function hasAny(set: ReadonlySet<number>, subset: ReadonlySet<number>): boolean {
  for (const u of subset) {
    if (set.has(u)) return true;
  }
  return false;
}

/** Swaps male <-> female structures inside a unit set while preserving loaded regions/systems. */
export function remapUnitsForSex(index: StructureIndex, target: Set<number>, toSex: AnatomySex): void {
  if (target.size === 0) return;
  const sets = getSexUnitSets(index);
  if (toSex === 'female') {
    const hadPelvis = hasAny(target, sets.malePelvisUnits);
    const hadBladder = hasAny(target, sets.maleBladderUnits);
    const hadUrethra = hasAny(target, sets.maleUrethraUnits);
    const hadGenital = hasAny(target, sets.maleGenitalUnits);
    let hasCardio = false;
    let hasPelvicMuscle = false;
    for (const u of target) {
      const sys = index.structures[u]?.system;
      if (sys === 'cardiovascular') hasCardio = true;
      else if (sys === 'muscular') hasPelvicMuscle = true;
      if (hasCardio && hasPelvicMuscle) break;
    }
    const activeSkin = sets.skinPairs.filter(([m]) => target.has(m));
    const hasBreastSkin =
      target.has(index.get('regions.mammary_region_l')?.index ?? -1) ||
      target.has(index.get('regions.female_mammary_region_l')?.index ?? -1) ||
      target.has(index.get('regions.mammary_region_r')?.index ?? -1) ||
      target.has(index.get('regions.female_mammary_region_r')?.index ?? -1);
    const hasVulvaSkin =
      target.has(index.get('regions.urogenital_region_l')?.index ?? -1) ||
      target.has(index.get('regions.female_urogenital_region_l')?.index ?? -1) ||
      target.has(index.get('regions.urogenital_region_r')?.index ?? -1) ||
      target.has(index.get('regions.female_urogenital_region_r')?.index ?? -1);
    for (const u of sets.maleHiddenInFemaleUnits) target.delete(u);
    if (hadPelvis) for (const u of sets.femalePelvisUnits) target.add(u);
    if (hadBladder) for (const u of sets.femaleBladderUnits) target.add(u);
    if (hadUrethra) for (const u of sets.femaleUrethraUnits) target.add(u);
    if (hadGenital) {
      for (const u of sets.femaleGenitalUnits) target.add(u);
      for (const u of sets.femaleBreastUnits) target.add(u);
      for (const u of sets.femalePerinealUnits) target.add(u);
    }
    if (hasPelvicMuscle) for (const u of sets.femalePerinealUnits) target.add(u);
    if (hasCardio) for (const u of sets.femaleVesselUnits) target.add(u);
    for (const [, f] of activeSkin) target.add(f);
    if (hasBreastSkin) {
      for (const id of [
        'visceral.areola_l',
        'visceral.areola_r',
        'visceral.areolar_glands_l',
        'visceral.areolar_glands_r',
        'visceral.nipple_l',
        'visceral.nipple_r',
      ]) {
        const lm = index.get(id);
        if (lm && lm.meshes.length > 0) target.add(lm.index);
      }
    }
    if (hasVulvaSkin) {
      for (const id of [
        'visceral.mons_pubis',
        'visceral.labium_majus_l',
        'visceral.labium_majus_r',
        'visceral.labium_minus_l',
        'visceral.labium_minus_r',
        'visceral.prepuce_of_clitoris',
        'visceral.glans_of_clitoris',
        'visceral.vestibule_of_vagina',
      ]) {
        const lm = index.get(id);
        if (lm && lm.meshes.length > 0) target.add(lm.index);
      }
    }
    return;
  }

  const hadPelvis = hasAny(target, sets.femalePelvisUnits);
  const hadBladder = hasAny(target, sets.femaleBladderUnits);
  const hadUrethra = hasAny(target, sets.femaleUrethraUnits);
  const hadGenital = hasAny(target, sets.femaleGenitalUnits) || hasAny(target, sets.femaleBreastUnits);
  const activeSkin = sets.skinPairs.filter(([, f]) => target.has(f));
  let hasCardio = false;
  for (const u of target) {
    if (index.structures[u]?.system === 'cardiovascular') {
      hasCardio = true;
      break;
    }
  }
  for (const u of sets.femaleOnlyUnits) target.delete(u);
  if (hadPelvis) for (const u of sets.malePelvisUnits) target.add(u);
  if (hadBladder) for (const u of sets.maleBladderUnits) target.add(u);
  if (hadBladder || hadUrethra) for (const u of sets.maleUrethraUnits) target.add(u);
  if (hadGenital) for (const u of sets.maleGenitalUnits) target.add(u);
  if (hasCardio) for (const u of sets.maleVesselUnits) target.add(u);
  for (const [m] of activeSkin) target.add(m);
}

export function remapSelectedIdsForSex(index: StructureIndex, ids: readonly string[], toSex: AnatomySex): string[] {
  const out: string[] = [];
  for (const id of ids) {
    let mapped = id;
    if (toSex === 'female') {
      if (id === 'visceral.urinary_bladder' && index.get('visceral.female_urinary_bladder')) mapped = 'visceral.female_urinary_bladder';
      else if (id === 'visceral.urethra' && index.get('visceral.female_urethra')) mapped = 'visceral.female_urethra';
      else if (id === 'visceral.male_genital_system' && index.get('visceral.female_genital_system')) mapped = 'visceral.female_genital_system';
      else if (MALE_SKIN_SET.has(id)) {
        const candidate = `regions.female_${id.slice('regions.'.length)}`;
        if (index.get(candidate)) mapped = candidate;
      } else if ((id === 'skeletal.hip_bone_l' || id === 'skeletal.hip_bone_r' || id === 'skeletal.sacrum' || id === 'skeletal.coccyx') && index.get('skeletal.female_pelvis')) {
        mapped = id === 'skeletal.hip_bone_l'
          ? 'skeletal.female_hip_bone_l'
          : id === 'skeletal.hip_bone_r'
            ? 'skeletal.female_hip_bone_r'
            : id === 'skeletal.sacrum'
              ? 'skeletal.female_sacrum'
              : 'skeletal.female_coccyx';
      }
    } else {
      if (id === 'visceral.female_urinary_bladder') mapped = 'visceral.urinary_bladder';
      else if (id === 'visceral.female_urethra') mapped = 'visceral.urethra';
      else if (id === 'visceral.female_genital_system') mapped = 'visceral.male_genital_system';
      else if (FEMALE_SKIN_SET.has(id)) mapped = `regions.${id.slice('regions.female_'.length)}`;
      else if (id === 'skeletal.female_hip_bone_l') mapped = 'skeletal.hip_bone_l';
      else if (id === 'skeletal.female_hip_bone_r') mapped = 'skeletal.hip_bone_r';
      else if (id === 'skeletal.female_sacrum') mapped = 'skeletal.sacrum';
      else if (id === 'skeletal.female_coccyx') mapped = 'skeletal.coccyx';
    }
    const node = index.get(mapped);
    if (node && isStructureVisibleForSex(index, node, toSex) && !out.includes(node.id)) {
      out.push(node.id);
    }
  }
  return out;
}

export function inferSexFromState(index: StructureIndex, state: ViewState): AnatomySex | null {
  const sets = getSexUnitSets(index);
  const refs = [
    ...state.scene,
    ...(state.selected ?? []),
    ...(state.isolate ?? []),
    ...(state.surroundings?.extra ?? []),
  ];
  let hasFemale = false;
  let hasMaleOnly = false;
  for (const ref of refs) {
    const id = ref.startsWith('=') ? ref.slice(1) : ref;
    const node = index.get(id);
    if (!node) continue;
    if (sets.femaleOnlyNodes.has(node.index)) hasFemale = true;
    if (sets.maleOnlyNodes.has(node.index)) hasMaleOnly = true;
  }
  if (hasFemale && !hasMaleOnly) return 'female';
  if (hasMaleOnly && !hasFemale) return 'male';
  return null;
}
