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

export const FEMALE_ONLY_ROOT_IDS = [
  'visceral.female_genital_system',
  'visceral.female_mammary_glands',
  'visceral.female_urinary_bladder',
  'skeletal.female_pelvis',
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
  'skeletal.sacrum',
  'skeletal.coccyx',
  'skeletal.hip_bone_l',
  'skeletal.hip_bone_r',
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
  readonly malePelvisUnits: ReadonlySet<number>;
  readonly femaleGenitalUnits: ReadonlySet<number>;
  readonly femaleBreastUnits: ReadonlySet<number>;
  readonly femaleBladderUnits: ReadonlySet<number>;
  readonly femalePelvisUnits: ReadonlySet<number>;
  readonly femaleVertebralPelvisUnits: ReadonlySet<number>;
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
  const malePelvis = collectSubtrees(index, MALE_PELVIS_IDS);

  const femaleGenital = collectSubtrees(index, ['visceral.female_genital_system']);
  const femaleBreast = collectSubtrees(index, ['visceral.female_mammary_glands']);
  const femaleBladder = collectSubtrees(index, ['visceral.female_urinary_bladder']);
  const femalePelvis = collectSubtrees(index, ['skeletal.female_pelvis']);
  const femaleVertebralPelvis = collectSubtrees(index, ['skeletal.female_sacrum', 'skeletal.female_coccyx']);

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
    malePelvisUnits: malePelvis.units,
    femaleGenitalUnits: femaleGenital.units,
    femaleBreastUnits: femaleBreast.units,
    femaleBladderUnits: femaleBladder.units,
    femalePelvisUnits: femalePelvis.units,
    femaleVertebralPelvisUnits: femaleVertebralPelvis.units,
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
    const hadGenital = hasAny(target, sets.maleGenitalUnits);
    for (const u of sets.maleHiddenInFemaleUnits) target.delete(u);
    if (hadPelvis) for (const u of sets.femalePelvisUnits) target.add(u);
    if (hadBladder) for (const u of sets.femaleBladderUnits) target.add(u);
    if (hadGenital) {
      for (const u of sets.femaleGenitalUnits) target.add(u);
      for (const u of sets.femaleBreastUnits) target.add(u);
    }
    return;
  }

  const hadPelvis = hasAny(target, sets.femalePelvisUnits);
  const hadBladder = hasAny(target, sets.femaleBladderUnits);
  const hadGenital = hasAny(target, sets.femaleGenitalUnits) || hasAny(target, sets.femaleBreastUnits);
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
  if (hadGenital) for (const u of sets.maleGenitalUnits) target.add(u);
  if (hasCardio) for (const u of sets.maleVesselUnits) target.add(u);
}

export function remapSelectedIdsForSex(index: StructureIndex, ids: readonly string[], toSex: AnatomySex): string[] {
  const out: string[] = [];
  for (const id of ids) {
    let mapped = id;
    if (toSex === 'female') {
      if (id === 'visceral.urinary_bladder' && index.get('visceral.female_urinary_bladder')) mapped = 'visceral.female_urinary_bladder';
      else if (id === 'visceral.male_genital_system' && index.get('visceral.female_genital_system')) mapped = 'visceral.female_genital_system';
      else if ((id === 'skeletal.hip_bone_l' || id === 'skeletal.hip_bone_r' || id === 'skeletal.sacrum' || id === 'skeletal.coccyx') && index.get('skeletal.female_pelvis')) {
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
      else if (id === 'visceral.female_genital_system') mapped = 'visceral.male_genital_system';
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
