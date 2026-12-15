/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Side } from '@authorod/svitylo-3d-anatomy-atlas/schema';
import { compact, simplify, triangleCount, type MeshData } from './geometry.js';
import { readChunkGlb } from './glb-writer.js';

export interface NamesTuple {
  en: string;
  es: string;
  la?: string;
  uk: string;
}

export interface SculptedMeshResult {
  id: string;
  parent: string;
  system: 'visceral' | 'regions';
  chunk: string;
  side?: Side;
  sourceObject: string;
  standard: MeshData;
  economy: MeshData;
  names: NamesTuple;
}

export interface FemaleSkinRegionSpec {
  maleMeshIndex: number;
  maleId: string;
  femaleId: string;
  parent: string;
  side?: Side;
  highDetail?: boolean;
}

export interface FemaleSkinGroupSpec {
  id: string;
  parent: string;
  side?: Side;
  names: NamesTuple;
}

export const FEMALE_SKIN_GROUPS: FemaleSkinGroupSpec[] = [];

/**
 * All male trunk/neck/shoulder/upper-arm/pelvis/glute/thigh skin regions in `regions/root.glb`
 * that receive the female body contour deformation and are swapped out in female mode.
 * Head/face/ears, distal elbows/forearms/hands, and knees/lower-legs/feet remain shared unchanged.
 */
export const SWAPPED_SKIN_REGIONS: FemaleSkinRegionSpec[] = [
  // Abdomen (14)
  { maleMeshIndex: 6, maleId: 'regions.epigastric_region_l', femaleId: 'regions.female_epigastric_region_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 7, maleId: 'regions.epigastric_region_r', femaleId: 'regions.female_epigastric_region_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 8, maleId: 'regions.hypochondriac_region_l', femaleId: 'regions.female_hypochondriac_region_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 9, maleId: 'regions.hypochondriac_region_r', femaleId: 'regions.female_hypochondriac_region_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 10, maleId: 'regions.hypogastric_region_l', femaleId: 'regions.female_hypogastric_region_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 11, maleId: 'regions.hypogastric_region_r', femaleId: 'regions.female_hypogastric_region_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 12, maleId: 'regions.inguinal_region_l', femaleId: 'regions.female_inguinal_region_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 13, maleId: 'regions.inguinal_region_r', femaleId: 'regions.female_inguinal_region_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 14, maleId: 'regions.lateral_region_of_abdomen_l', femaleId: 'regions.female_lateral_region_of_abdomen_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 15, maleId: 'regions.lateral_region_of_abdomen_r', femaleId: 'regions.female_lateral_region_of_abdomen_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 16, maleId: 'regions.umbilical_region_l', femaleId: 'regions.female_umbilical_region_l', parent: 'regions.regions_of_abdomen', side: 'left' },
  { maleMeshIndex: 17, maleId: 'regions.umbilicus_l', femaleId: 'regions.female_umbilicus_l', parent: 'regions.female_umbilical_region_l', side: 'left' },
  { maleMeshIndex: 18, maleId: 'regions.umbilical_region_r', femaleId: 'regions.female_umbilical_region_r', parent: 'regions.regions_of_abdomen', side: 'right' },
  { maleMeshIndex: 19, maleId: 'regions.umbilicus_r', femaleId: 'regions.female_umbilicus_r', parent: 'regions.female_umbilical_region_r', side: 'right' },

  // Back (14)
  { maleMeshIndex: 20, maleId: 'regions.infrascapular_region_l', femaleId: 'regions.female_infrascapular_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 21, maleId: 'regions.infrascapular_region_r', femaleId: 'regions.female_infrascapular_region_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 22, maleId: 'regions.interscapular_region_l', femaleId: 'regions.female_interscapular_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 23, maleId: 'regions.interscapular_region_r', femaleId: 'regions.female_interscapular_region_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 24, maleId: 'regions.lumbar_region_l', femaleId: 'regions.female_lumbar_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 25, maleId: 'regions.lumbar_region_r', femaleId: 'regions.female_lumbar_region_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 26, maleId: 'regions.sacral_region_l', femaleId: 'regions.female_sacral_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 27, maleId: 'regions.sacral_region_r', femaleId: 'regions.female_sacral_region_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 28, maleId: 'regions.scapular_region_l', femaleId: 'regions.female_scapular_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 29, maleId: 'regions.scapular_region_r', femaleId: 'regions.female_scapular_region_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 30, maleId: 'regions.triangle_of_auscultation_l', femaleId: 'regions.female_triangle_of_auscultation_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 31, maleId: 'regions.triangle_of_auscultation_r', femaleId: 'regions.female_triangle_of_auscultation_r', parent: 'regions.regions_of_back', side: 'right' },
  { maleMeshIndex: 32, maleId: 'regions.vertebral_region_l', femaleId: 'regions.female_vertebral_region_l', parent: 'regions.regions_of_back', side: 'left' },
  { maleMeshIndex: 33, maleId: 'regions.vertebral_region_r', femaleId: 'regions.female_vertebral_region_r', parent: 'regions.regions_of_back', side: 'right' },

  // Thigh, Gluteal & Hip (12)
  { maleMeshIndex: 116, maleId: 'regions.anterior_region_of_thigh_l', femaleId: 'regions.female_anterior_region_of_thigh_l', parent: 'regions.anterior_region_of_thigh', side: 'left' },
  { maleMeshIndex: 117, maleId: 'regions.femoral_triangle_l', femaleId: 'regions.female_femoral_triangle_l', parent: 'regions.female_anterior_region_of_thigh_l', side: 'left' },
  { maleMeshIndex: 118, maleId: 'regions.anterior_region_of_thigh_r', femaleId: 'regions.female_anterior_region_of_thigh_r', parent: 'regions.anterior_region_of_thigh', side: 'right' },
  { maleMeshIndex: 119, maleId: 'regions.femoral_triangle_r', femaleId: 'regions.female_femoral_triangle_r', parent: 'regions.female_anterior_region_of_thigh_r', side: 'right' },
  { maleMeshIndex: 120, maleId: 'regions.posterior_region_of_thigh_l', femaleId: 'regions.female_posterior_region_of_thigh_l', parent: 'regions.femoral_region', side: 'left' },
  { maleMeshIndex: 121, maleId: 'regions.posterior_region_of_thigh_r', femaleId: 'regions.female_posterior_region_of_thigh_r', parent: 'regions.femoral_region', side: 'right' },
  { maleMeshIndex: 122, maleId: 'regions.gluteal_region_l', femaleId: 'regions.female_gluteal_region_l', parent: 'regions.gluteal_region', side: 'left' },
  { maleMeshIndex: 123, maleId: 'regions.gluteal_fold_l', femaleId: 'regions.female_gluteal_fold_l', parent: 'regions.female_gluteal_region_l', side: 'left' },
  { maleMeshIndex: 124, maleId: 'regions.gluteal_region_r', femaleId: 'regions.female_gluteal_region_r', parent: 'regions.gluteal_region', side: 'right' },
  { maleMeshIndex: 125, maleId: 'regions.gluteal_fold_r', femaleId: 'regions.female_gluteal_fold_r', parent: 'regions.female_gluteal_region_r', side: 'right' },
  { maleMeshIndex: 126, maleId: 'regions.hip_region_l', femaleId: 'regions.female_hip_region_l', parent: 'regions.regions_of_lower_limb', side: 'left' },
  { maleMeshIndex: 127, maleId: 'regions.hip_region_r', femaleId: 'regions.female_hip_region_r', parent: 'regions.regions_of_lower_limb', side: 'right' },

  // Neck (18)
  { maleMeshIndex: 178, maleId: 'regions.carotid_triangle_l', femaleId: 'regions.female_carotid_triangle_l', parent: 'regions.infrahyoid_region', side: 'left' },
  { maleMeshIndex: 179, maleId: 'regions.carotid_triangle_r', femaleId: 'regions.female_carotid_triangle_r', parent: 'regions.infrahyoid_region', side: 'right' },
  { maleMeshIndex: 180, maleId: 'regions.muscular_triangle_l', femaleId: 'regions.female_muscular_triangle_l', parent: 'regions.infrahyoid_region', side: 'left' },
  { maleMeshIndex: 181, maleId: 'regions.muscular_triangle_r', femaleId: 'regions.female_muscular_triangle_r', parent: 'regions.infrahyoid_region', side: 'right' },
  { maleMeshIndex: 182, maleId: 'regions.submandibular_triangle_l', femaleId: 'regions.female_submandibular_triangle_l', parent: 'regions.suprahyoid_region', side: 'left' },
  { maleMeshIndex: 183, maleId: 'regions.submandibular_triangle_r', femaleId: 'regions.female_submandibular_triangle_r', parent: 'regions.suprahyoid_region', side: 'right' },
  { maleMeshIndex: 184, maleId: 'regions.submental_triangle_l', femaleId: 'regions.female_submental_triangle_l', parent: 'regions.suprahyoid_region', side: 'left' },
  { maleMeshIndex: 185, maleId: 'regions.submental_triangle_r', femaleId: 'regions.female_submental_triangle_r', parent: 'regions.suprahyoid_region', side: 'right' },
  { maleMeshIndex: 186, maleId: 'regions.greater_supraclavicular_fossa_l', femaleId: 'regions.female_greater_supraclavicular_fossa_l', parent: 'regions.lateral_region_of_neck', side: 'left' },
  { maleMeshIndex: 187, maleId: 'regions.greater_supraclavicular_fossa_r', femaleId: 'regions.female_greater_supraclavicular_fossa_r', parent: 'regions.lateral_region_of_neck', side: 'right' },
  { maleMeshIndex: 188, maleId: 'regions.lateral_region_of_neck_l', femaleId: 'regions.female_lateral_region_of_neck_l', parent: 'regions.lateral_region_of_neck', side: 'left' },
  { maleMeshIndex: 189, maleId: 'regions.lateral_region_of_neck_r', femaleId: 'regions.female_lateral_region_of_neck_r', parent: 'regions.lateral_region_of_neck', side: 'right' },
  { maleMeshIndex: 190, maleId: 'regions.posterior_region_of_neck_l', femaleId: 'regions.female_posterior_region_of_neck_l', parent: 'regions.regions_of_neck', side: 'left' },
  { maleMeshIndex: 191, maleId: 'regions.posterior_region_of_neck_r', femaleId: 'regions.female_posterior_region_of_neck_r', parent: 'regions.regions_of_neck', side: 'right' },
  { maleMeshIndex: 192, maleId: 'regions.sternocleidomastoid_region_l', femaleId: 'regions.female_sternocleidomastoid_region_l', parent: 'regions.sternocleidomastoid_region', side: 'left' },
  { maleMeshIndex: 193, maleId: 'regions.lesser_supraclavicular_fossa_l', femaleId: 'regions.female_lesser_supraclavicular_fossa_l', parent: 'regions.female_sternocleidomastoid_region_l', side: 'left' },
  { maleMeshIndex: 194, maleId: 'regions.sternocleidomastoid_region_r', femaleId: 'regions.female_sternocleidomastoid_region_r', parent: 'regions.sternocleidomastoid_region', side: 'right' },
  { maleMeshIndex: 195, maleId: 'regions.lesser_supraclavicular_fossa_r', femaleId: 'regions.female_lesser_supraclavicular_fossa_r', parent: 'regions.female_sternocleidomastoid_region_r', side: 'right' },

  // Anal perineum (2)
  { maleMeshIndex: 196, maleId: 'regions.anal_region_l', femaleId: 'regions.female_anal_region_l', parent: 'regions.regions_of_perineum', side: 'left' },
  { maleMeshIndex: 197, maleId: 'regions.anal_region_r', femaleId: 'regions.female_anal_region_r', parent: 'regions.regions_of_perineum', side: 'right' },

  // Thorax & Breasts (14)
  { maleMeshIndex: 200, maleId: 'regions.deltopectoral_triangle_l', femaleId: 'regions.female_deltopectoral_triangle_l', parent: 'regions.anterior_region_of_thorax', side: 'left' },
  { maleMeshIndex: 201, maleId: 'regions.deltopectoral_triangle_r', femaleId: 'regions.female_deltopectoral_triangle_r', parent: 'regions.anterior_region_of_thorax', side: 'right' },
  { maleMeshIndex: 202, maleId: 'regions.infraclavicular_fossa_l', femaleId: 'regions.female_infraclavicular_fossa_l', parent: 'regions.anterior_region_of_thorax', side: 'left' },
  { maleMeshIndex: 203, maleId: 'regions.infraclavicular_fossa_r', femaleId: 'regions.female_infraclavicular_fossa_r', parent: 'regions.anterior_region_of_thorax', side: 'right' },
  { maleMeshIndex: 204, maleId: 'regions.pectoral_region_l', femaleId: 'regions.female_pectoral_region_l', parent: 'regions.anterior_region_of_thorax', side: 'left', highDetail: true },
  { maleMeshIndex: 205, maleId: 'regions.inframammary_region_l', femaleId: 'regions.female_inframammary_region_l', parent: 'regions.female_pectoral_region_l', side: 'left', highDetail: true },
  { maleMeshIndex: 206, maleId: 'regions.mammary_region_l', femaleId: 'regions.female_mammary_region_l', parent: 'regions.female_pectoral_region_l', side: 'left', highDetail: true },
  { maleMeshIndex: 207, maleId: 'regions.pectoral_region_r', femaleId: 'regions.female_pectoral_region_r', parent: 'regions.anterior_region_of_thorax', side: 'right', highDetail: true },
  { maleMeshIndex: 208, maleId: 'regions.inframammary_region_r', femaleId: 'regions.female_inframammary_region_r', parent: 'regions.female_pectoral_region_r', side: 'right', highDetail: true },
  { maleMeshIndex: 209, maleId: 'regions.mammary_region_r', femaleId: 'regions.female_mammary_region_r', parent: 'regions.female_pectoral_region_r', side: 'right', highDetail: true },
  { maleMeshIndex: 210, maleId: 'regions.presternal_region_l', femaleId: 'regions.female_presternal_region_l', parent: 'regions.anterior_region_of_thorax', side: 'left', highDetail: true },
  { maleMeshIndex: 211, maleId: 'regions.presternal_region_r', femaleId: 'regions.female_presternal_region_r', parent: 'regions.anterior_region_of_thorax', side: 'right', highDetail: true },
  { maleMeshIndex: 212, maleId: 'regions.lateral_region_of_thorax_l', femaleId: 'regions.female_lateral_region_of_thorax_l', parent: 'regions.regions_of_thorax', side: 'left' },
  { maleMeshIndex: 213, maleId: 'regions.lateral_region_of_thorax_r', femaleId: 'regions.female_lateral_region_of_thorax_r', parent: 'regions.regions_of_thorax', side: 'right' },

  // Shoulder & Upper Arm (10)
  { maleMeshIndex: 242, maleId: 'regions.deltoid_region_l', femaleId: 'regions.female_deltoid_region_l', parent: 'regions.regions_of_upper_limb', side: 'left' },
  { maleMeshIndex: 243, maleId: 'regions.deltoid_region_r', femaleId: 'regions.female_deltoid_region_r', parent: 'regions.regions_of_upper_limb', side: 'right' },
  { maleMeshIndex: 222, maleId: 'regions.anterior_region_of_arm_l', femaleId: 'regions.female_anterior_region_of_arm_l', parent: 'regions.brachial_region', side: 'left' },
  { maleMeshIndex: 223, maleId: 'regions.lateral_bicipital_groove_l', femaleId: 'regions.female_lateral_bicipital_groove_l', parent: 'regions.female_anterior_region_of_arm_l', side: 'left' },
  { maleMeshIndex: 224, maleId: 'regions.medial_bicipital_groove_l', femaleId: 'regions.female_medial_bicipital_groove_l', parent: 'regions.female_anterior_region_of_arm_l', side: 'left' },
  { maleMeshIndex: 225, maleId: 'regions.anterior_region_of_arm_r', femaleId: 'regions.female_anterior_region_of_arm_r', parent: 'regions.brachial_region', side: 'right' },
  { maleMeshIndex: 226, maleId: 'regions.lateral_bicipital_groove_r', femaleId: 'regions.female_lateral_bicipital_groove_r', parent: 'regions.female_anterior_region_of_arm_r', side: 'right' },
  { maleMeshIndex: 227, maleId: 'regions.medial_bicipital_groove_r', femaleId: 'regions.female_medial_bicipital_groove_r', parent: 'regions.female_anterior_region_of_arm_r', side: 'right' },
  { maleMeshIndex: 228, maleId: 'regions.posterior_region_of_arm_l', femaleId: 'regions.female_posterior_region_of_arm_l', parent: 'regions.brachial_region', side: 'left' },
  { maleMeshIndex: 229, maleId: 'regions.posterior_region_of_arm_r', femaleId: 'regions.female_posterior_region_of_arm_r', parent: 'regions.brachial_region', side: 'right' },
];

export const ALL_MALE_SWAPPED_SKIN_IDS: string[] = [
  'regions.urogenital_region_l',
  'regions.urogenital_region_r',
  'regions.pubic_hairs',
  ...SWAPPED_SKIN_REGIONS.map((r) => r.maleId),
];

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/** Raised cosine bell in [0, 1], C1-smooth everywhere and identically 0 for |d| >= r. */
function raisedBell(x: number, center: number, radius: number): number {
  const d = Math.abs(x - center) / radius;
  if (d >= 1) return 0;
  const c = 0.5 + 0.5 * Math.cos(Math.PI * d);
  return c * c;
}

/**
 * Continuous C1 anatomical deformation field mapping adult male surface skin coordinates (+Y up, +Z anterior)
 * to female skeletal & soft-tissue proportions:
 * - Zero displacement above y = 1.495 (jaw/head), below y = 0.525 (knees/legs), and at distal elbows (y <= 1.155, |x| >= 0.195).
 * - Slimmer lower neck & shoulder/clavicle girdle.
 * - Tapered ribcage & hourglass waist around y = 1.07 (keeping thoracic ribs and visceral organs inside).
 * - Smooth sculpted female breasts enveloping HRA mammary adipose tissue while exposing areola and nipple.
 * - Broader pelvis, iliac flare, upper thigh fullness, and fuller gluteal contour clearing HRA female pelvis.
 */
export function deformFemaleBodyVertex(x: number, y: number, z: number): [number, number, number] {
  if (y <= 0.525 || y >= 1.495) return [x, y, z];

  const ax = Math.abs(x);
  const signX = x >= 0 ? 1 : -1;

  // Mask keeping hanging arms/hands (|x| >= 0.215 below shoulder) isolated from hip/waist deformation.
  const torsoMask = smoothstep(0.215, 0.184, ax);
  // Mask that vanishes at the elbow seam (y <= 1.155) for shoulder/upper-arm slimming.
  const upperArmMask = smoothstep(1.155, 1.24, y);
  // Mask vanishing cleanly before jaw/head seam at y = 1.495.
  const neckTopFade = smoothstep(1.495, 1.43, y);

  let nx = x;
  let ny = y;
  let nz = z;

  // 1. Neck slimming (y in [1.39, 1.495])
  const neckW = smoothstep(1.38, 1.43, y) * neckTopFade * smoothstep(0.145, 0.08, ax);
  nx *= 1 - 0.07 * neckW;
  nz = nz - 0.03 * neckW * (nz - 0.045);

  // 2. Narrower female shoulder & deltoid/upper-arm silhouette (vanishes cleanly by y = 1.155 elbow border)
  const shoulderW = smoothstep(1.16, 1.32, y) * neckTopFade * upperArmMask;
  const shoulderShift = 0.014 * shoulderW * smoothstep(0.09, 0.175, ax);
  nx -= signX * shoulderShift;
  nx *= 1 - 0.045 * shoulderW * torsoMask;

  // 3. Ribcage taper & hourglass waist (peaking around y = 1.075)
  const waistBell = raisedBell(y, 1.075, 0.155);
  const thoraxBell = raisedBell(y, 1.28, 0.13);
  const xPinch = (0.142 * waistBell + 0.055 * thoraxBell) * torsoMask;
  nx *= 1 - xPinch;

  // Slight anterior-posterior waist curve + soft lumbar lordosis accent
  const antWaistMask = smoothstep(0.02, 0.11, z);
  const postMask = smoothstep(0.02, -0.05, z);
  nz -= 0.011 * waistBell * torsoMask * antWaistMask;
  nz += 0.008 * waistBell * torsoMask * postMask;

  // 4. Female breast contour centered over HRA mammary glands (cx = +-0.088, cy = 1.285)
  // HRA nipple is at ax=0.0984, y=1.2844, z=0.2427..0.2484; areola z=0.2369..0.2469; fat maxZ=0.2426.
  const antChest = smoothstep(0.075, 0.135, z);
  if (antChest > 0 && ax < 0.185 && y > 1.165 && y < 1.415) {
    const bx = (ax - 0.088) / 0.076;
    const by = y >= 1.285 ? (y - 1.285) / 0.122 : (y - 1.285) / 0.082;
    const r = Math.hypot(bx, by);
    if (r < 1) {
      const profile = Math.pow(0.5 + 0.5 * Math.cos(Math.PI * r), 1.55);
      // Slight gentle anatomical fullness slightly lower around y = 1.275 for natural teardrop slope
      const lowerBias = smoothstep(1.36, 1.23, y) * 0.12 + 0.94;
      let dz = 0.068 * profile * antChest * lowerBias;
      // Add smooth medial cleavage taper so presternal midline stays natural
      const medTaper = smoothstep(0.006, 0.032, ax);
      dz *= 0.25 + 0.75 * medTaper;
      // Keep skin dome gently sitting right underneath the areola & nipple circle so dark-rose areola
      // & nipple sit proud on top of continuous skin-colored breasts while covering yellow fat.
      const drAreola = Math.hypot((ax - 0.0972) / 0.016, (y - 1.2849) / 0.016);
      const areolaRecess = drAreola < 1 ? 0.0045 * (0.5 + 0.5 * Math.cos(Math.PI * drAreola)) : 0;
      const targetZ = nz + dz - areolaRecess;
      // Ensure chest breast envelope reaches z ~ 0.2425 around fat peak except at tiny nipple seat
      nz = Math.max(nz, Math.min(targetZ, 0.2435 - areolaRecess));
      // Subtle inframammary crease gravity settle
      ny -= 0.007 * profile * antChest * smoothstep(1.31, 1.21, y);
    }
  }

  // 5. Pelvis, hip flare & upper thigh curve (y in [0.525, 1.02], strict torsoMask keeps hanging wrists untouched)
  const legBottomFade = smoothstep(0.525, 0.64, y);
  const hipBell = raisedBell(y, 0.855, 0.175);
  const thighFlare = raisedBell(y, 0.75, 0.215) * legBottomFade;
  const latHipScale = (0.125 * hipBell + 0.045 * thighFlare) * torsoMask;
  nx *= 1 + latHipScale;

  // Soft lateral/anterior pelvis fullness for rounded iliac curve clearing female ilium
  const iliacBell = raisedBell(y, 0.915, 0.095) * smoothstep(0.02, 0.09, ax) * torsoMask;
  nx += signX * 0.011 * iliacBell;

  // 6. Fuller, rounded female gluteal projection (posterior y in [0.71, 1.01])
  const gluteBell = raisedBell(y, 0.845, 0.135) * legBottomFade * torsoMask;
  const gluteXProfile = smoothstep(0.002, 0.045, ax) * smoothstep(0.185, 0.11, ax);
  if (postMask > 0 && gluteBell > 0) {
    nz -= 0.024 * gluteBell * postMask * (0.45 + 0.55 * gluteXProfile);
  }
  // Slightly soften lower buttock crease lift
  const foldLift = raisedBell(y, 0.765, 0.035) * smoothstep(0.01, -0.04, z) * torsoMask;
  ny += 0.004 * foldLift;

  return [nx, ny, nz];
}

function weldAndBuildMeshData(
  rawPos: Float32Array,
  rawNrm: Float32Array | null,
  rawIdx: Uint32Array,
  rawMat: Uint8Array,
): MeshData {
  const vertCount = rawPos.length / 3;
  const map = new Map<string, number[]>();
  const remap = new Int32Array(vertCount);
  const posList: number[] = [];
  const nrmAccum: number[] = [];
  const matList: number[] = [];

  for (let v = 0; v < vertCount; v++) {
    const x = rawPos[v * 3]!;
    const y = rawPos[v * 3 + 1]!;
    const z = rawPos[v * 3 + 2]!;
    const mat = rawMat[v]!;
    const nx = rawNrm ? rawNrm[v * 3]! : 0;
    const ny = rawNrm ? rawNrm[v * 3 + 1]! : 1;
    const nz = rawNrm ? rawNrm[v * 3 + 2]! : 0;
    const key = `${Math.round(x * 20000)},${Math.round(y * 20000)},${Math.round(z * 20000)},${mat}`;
    const bucket = map.get(key);
    let target = -1;
    if (bucket && rawNrm) {
      for (const cand of bucket) {
        const dot = nrmAccum[cand * 3]! * nx + nrmAccum[cand * 3 + 1]! * ny + nrmAccum[cand * 3 + 2]! * nz;
        if (dot > 0.7) {
          target = cand;
          break;
        }
      }
    } else if (bucket) {
      target = bucket[0]!;
    }
    if (target < 0) {
      target = posList.length / 3;
      posList.push(x, y, z);
      nrmAccum.push(nx, ny, nz);
      matList.push(mat);
      if (bucket) bucket.push(target);
      else map.set(key, [target]);
    }
    remap[v] = target;
  }

  const outIdx: number[] = [];
  const uniqueVerts = posList.length / 3;
  const smoothNrm = new Float32Array(uniqueVerts * 3);

  for (let i = 0; i < rawIdx.length; i += 3) {
    const a = remap[rawIdx[i]!]!;
    const b = remap[rawIdx[i + 1]!]!;
    const c = remap[rawIdx[i + 2]!]!;
    if (a === b || b === c || a === c) continue;
    const ax = posList[a * 3]!, ay = posList[a * 3 + 1]!, az = posList[a * 3 + 2]!;
    const abx = posList[b * 3]! - ax, aby = posList[b * 3 + 1]! - ay, abz = posList[b * 3 + 2]! - az;
    const acx = posList[c * 3]! - ax, acy = posList[c * 3 + 1]! - ay, acz = posList[c * 3 + 2]! - az;
    const fnx = aby * acz - abz * acy;
    const fny = abz * acx - abx * acz;
    const fnz = abx * acy - aby * acx;
    if (fnx * fnx + fny * fny + fnz * fnz < 1e-22) continue;
    outIdx.push(a, b, c);
    for (const k of [a, b, c]) {
      smoothNrm[k * 3]! += fnx;
      smoothNrm[k * 3 + 1]! += fny;
      smoothNrm[k * 3 + 2]! += fnz;
    }
  }

  const normals = new Float32Array(uniqueVerts * 3);
  for (let v = 0; v < uniqueVerts; v++) {
    let nx = smoothNrm[v * 3]!;
    let ny = smoothNrm[v * 3 + 1]!;
    let nz = smoothNrm[v * 3 + 2]!;
    let len = Math.hypot(nx, ny, nz);
    if (len < 1e-12) {
      nx = nrmAccum[v * 3]!;
      ny = nrmAccum[v * 3 + 1]!;
      nz = nrmAccum[v * 3 + 2]!;
      len = Math.hypot(nx, ny, nz) || 1;
    }
    normals[v * 3] = nx / len;
    normals[v * 3 + 1] = ny / len;
    normals[v * 3 + 2] = nz / len;
  }

  return compact({
    positions: Float32Array.from(posList),
    normals,
    materials: Uint8Array.from(matList),
    indices: Uint32Array.from(outIdx),
  });
}

function finalizeDualQuality(raw: MeshData, matIdx: number, highDetail = false): { standard: MeshData; economy: MeshData } {
  const mat = new Uint8Array(raw.positions.length / 3);
  mat.fill(matIdx);
  const full: MeshData = { ...raw, materials: mat };
  const stdRes = highDetail
    ? simplify(full, { maxError: 0.00012, maxRelativeError: 0.002, ratio: 0.92, keepBelow: 4000, minTriangles: 20 })
    : simplify(full, { maxError: 0.00025, maxRelativeError: 0.004, ratio: 0.72, keepBelow: 1200, minTriangles: 16 });
  const stdTris = triangleCount(stdRes.mesh);
  const ecoMin = Math.max(6, Math.min(24, Math.floor(stdTris * 0.45)));
  const ecoRes = simplify(stdRes.mesh, {
    maxError: 0.0014,
    maxRelativeError: 0.03,
    ratio: 0.36,
    keepBelow: 10,
    minTriangles: ecoMin,
  });
  return { standard: stdRes.mesh, economy: ecoRes.mesh };
}

/**
 * Generates a swept tubular / variable cross-section closed manifold along a 3D spine curve.
 */
function buildLoftedTube(
  spine: { p: [number, number, number]; rx: number; rz: number; rugae?: number }[],
  radialSegs: number,
  capStart: boolean,
  capEnd: boolean,
  matIdx: number,
  flattenH = 0,
): MeshData {
  const ringCount = spine.length;
  const pos: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i < ringCount; i++) {
    const cur = spine[i]!;
    const prev = spine[Math.max(0, i - 1)]!;
    const next = spine[Math.min(ringCount - 1, i + 1)]!;
    let tx = next.p[0] - prev.p[0];
    let ty = next.p[1] - prev.p[1];
    let tz = next.p[2] - prev.p[2];
    const tLen = Math.hypot(tx, ty, tz) || 1;
    tx /= tLen;
    ty /= tLen;
    tz /= tLen;

    // Reference X axis is near anatomical left (+X); compute orthonormal frame
    const refX: [number, number, number] = [1, 0, 0];
    // binormal B = normalize(T x refX)
    let bx = ty * refX[2] - tz * refX[1];
    let by = tz * refX[0] - tx * refX[2];
    let bz = tx * refX[1] - ty * refX[0];
    const bLen = Math.hypot(bx, by, bz) || 1;
    bx /= bLen;
    by /= bLen;
    bz /= bLen;
    // normal U = B x T (roughly +X)
    const ux = by * tz - bz * ty;
    const uy = bz * tx - bx * tz;
    const uz = bx * ty - by * tx;

    const ruga = cur.rugae ? 1 + cur.rugae * Math.sin(i * 1.45) : 1;
    for (let j = 0; j < radialSegs; j++) {
      const a = (j / radialSegs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // H-shaped vaginal cross section pinching front/back center slightly
      const hPinch = flattenH > 0 ? 1 - flattenH * ca * ca * Math.abs(sa) : 1;
      const rx = cur.rx * ruga * ca;
      const rz = cur.rz * hPinch * ruga * sa;
      pos.push(
        cur.p[0] + ux * rx + bx * rz,
        cur.p[1] + uy * rx + by * rz,
        cur.p[2] + uz * rx + bz * rz,
      );
    }
  }

  // Flip winding check later; test determinant
  for (let i = 0; i < ringCount - 1; i++) {
    for (let j = 0; j < radialSegs; j++) {
      const jn = (j + 1) % radialSegs;
      const a = i * radialSegs + j;
      const b = i * radialSegs + jn;
      const c = (i + 1) * radialSegs + j;
      const d = (i + 1) * radialSegs + jn;
      idx.push(a, c, b, b, c, d);
    }
  }

  if (capStart) {
    const cIdx = pos.length / 3;
    pos.push(spine[0]!.p[0], spine[0]!.p[1], spine[0]!.p[2]);
    for (let j = 0; j < radialSegs; j++) {
      const jn = (j + 1) % radialSegs;
      idx.push(cIdx, j, jn);
    }
  }
  if (capEnd) {
    const cIdx = pos.length / 3;
    const last = spine[ringCount - 1]!;
    const base = (ringCount - 1) * radialSegs;
    pos.push(last.p[0], last.p[1], last.p[2]);
    for (let j = 0; j < radialSegs; j++) {
      const jn = (j + 1) % radialSegs;
      idx.push(cIdx, base + jn, base + j);
    }
  }

  // Verify outward normals against centroid-relative orientation; flip winding if inverted
  const pArr = Float32Array.from(pos);
  let iArr = Uint32Array.from(idx);
  const midSpine = spine[Math.floor(ringCount / 2)]!.p;
  let score = 0;
  for (let k = 0; k < iArr.length; k += 3) {
    const ia = iArr[k]!, ib = iArr[k + 1]!, ic = iArr[k + 2]!;
    const ax = pArr[ia * 3]!, ay = pArr[ia * 3 + 1]!, az = pArr[ia * 3 + 2]!;
    const abx = pArr[ib * 3]! - ax, aby = pArr[ib * 3 + 1]! - ay, abz = pArr[ib * 3 + 2]! - az;
    const acx = pArr[ic * 3]! - ax, acy = pArr[ic * 3 + 1]! - ay, acz = pArr[ic * 3 + 2]! - az;
    const fnx = aby * acz - abz * acy;
    const fny = abz * acx - abx * acz;
    const fnz = abx * acy - aby * acx;
    const dot = fnx * (ax - midSpine[0]) + fny * (ay - midSpine[1]) + fnz * (az - midSpine[2]);
    score += dot;
  }
  if (score < 0) {
    const flipped = new Uint32Array(iArr.length);
    for (let k = 0; k < iArr.length; k += 3) {
      flipped[k] = iArr[k]!;
      flipped[k + 1] = iArr[k + 2]!;
      flipped[k + 2] = iArr[k + 1]!;
    }
    iArr = flipped;
  }

  const mat = new Uint8Array(pArr.length / 3);
  mat.fill(matIdx);
  return weldAndBuildMeshData(pArr, null, iArr, mat);
}

/** Merges multiple MeshData parts cleanly into one mesh (e.g. clitoris glans + body + paired crura). */
function mergeMeshParts(parts: MeshData[], matIdx: number): MeshData {
  let totalVerts = 0;
  let totalIdx = 0;
  for (const p of parts) {
    totalVerts += p.positions.length / 3;
    totalIdx += p.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const materials = new Uint8Array(totalVerts);
  materials.fill(matIdx);
  const indices = new Uint32Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const p of parts) {
    const nv = p.positions.length / 3;
    positions.set(p.positions, vOff * 3);
    normals.set(p.normals, vOff * 3);
    for (let i = 0; i < p.indices.length; i++) {
      indices[iOff + i] = p.indices[i]! + vOff;
    }
    vOff += nv;
    iOff += p.indices.length;
  }
  return compact({ positions, normals, materials, indices });
}

/** Smooth 3D ellipsoid shell for subcutaneous mounds (mons pubis, navicular vestibule plate). */
function buildDeformedEllipsoid(
  cx: number,
  cy: number,
  cz: number,
  rx: number,
  ry: number,
  rz: number,
  segsU: number,
  segsV: number,
  matIdx: number,
  deform?: (x: number, y: number, z: number) => [number, number, number],
): MeshData {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let iv = 0; iv <= segsV; iv++) {
    const phi = (iv / segsV) * Math.PI;
    const sp = Math.sin(phi);
    const cp = Math.cos(phi);
    for (let iu = 0; iu < segsU; iu++) {
      const th = (iu / segsU) * Math.PI * 2;
      let px = cx + rx * sp * Math.cos(th);
      let py = cy + ry * cp;
      let pz = cz + rz * sp * Math.sin(th);
      if (deform) [px, py, pz] = deform(px, py, pz);
      pos.push(px, py, pz);
    }
  }
  for (let iv = 0; iv < segsV; iv++) {
    for (let iu = 0; iu < segsU; iu++) {
      const iun = (iu + 1) % segsU;
      const a = iv * segsU + iu;
      const b = iv * segsU + iun;
      const c = (iv + 1) * segsU + iu;
      const d = (iv + 1) * segsU + iun;
      idx.push(a, b, c, b, d, c);
    }
  }
  const pArr = Float32Array.from(pos);
  const iArr = Uint32Array.from(idx);
  const mat = new Uint8Array(pArr.length / 3);
  mat.fill(matIdx);
  return weldAndBuildMeshData(pArr, null, iArr, mat);
}

/**
 * Extracts and deforms all female-swapped skin region meshes from `regions/root.glb`,
 * constructs watertight `regions.female_urogenital_region_l/r` stitched seamlessly along
 * the deformed neighbor perimeter, and sculpts `regions.female_pubic_hairs`.
 */
export async function buildFemaleBodySkinMeshes(
  releaseDir: string,
  materialIndexByKey: Map<string, number>,
  getOrigNames: (maleId: string) => NamesTuple,
): Promise<SculptedMeshResult[]> {
  const glbPath = join(releaseDir, 'standard/regions/root.glb');
  const doc = await readChunkGlb(new Uint8Array(readFileSync(glbPath)));
  const node = doc.nodes[0]!;
  const prim = doc.prims[0]!;
  const mat4 = node.getWorldMatrix();
  const posAttr = prim.getAttribute('POSITION')!;
  const nrmAttr = prim.getAttribute('NORMAL')!;
  const idAttr = prim.getAttribute('_ID')!;
  const idxAttr = prim.getIndices()!;

  const worldPos = (v: number): [number, number, number] => {
    const p = [0, 0, 0];
    posAttr.getElement(v, p);
    return [
      mat4[0]! * p[0]! + mat4[4]! * p[1]! + mat4[8]! * p[2]! + mat4[12]!,
      mat4[1]! * p[0]! + mat4[5]! * p[1]! + mat4[9]! * p[2]! + mat4[13]!,
      mat4[2]! * p[0]! + mat4[6]! * p[1]! + mat4[10]! * p[2]! + mat4[14]!,
    ];
  };

  // Group triangles by meshIndex and record deformed boundary points shared with original 198/199 urogenital.
  const trisByMesh = new Map<number, number[]>();
  const ugOriginalKeys = new Set<string>();
  const ugNeighborMeshes = new Set([10, 11, 12, 13, 116, 117, 118, 119, 120, 121, 196, 197]);
  const e = [0, 0];
  const spatialKey = (w: [number, number, number]) =>
    `${Math.round(w[0] * 5000)},${Math.round(w[1] * 5000)},${Math.round(w[2] * 5000)}`;

  for (let i = 0; i < idxAttr.getCount(); i += 3) {
    const a = idxAttr.getScalar(i);
    const b = idxAttr.getScalar(i + 1);
    const c = idxAttr.getScalar(i + 2);
    idAttr.getElement(a, e);
    const mesh = Math.round(e[0]!);
    if (mesh === 198 || mesh === 199) {
      ugOriginalKeys.add(spatialKey(worldPos(a)));
      ugOriginalKeys.add(spatialKey(worldPos(b)));
      ugOriginalKeys.add(spatialKey(worldPos(c)));
    }
    let arr = trisByMesh.get(mesh);
    if (!arr) {
      arr = [];
      trisByMesh.set(mesh, arr);
    }
    arr.push(a, b, c);
  }

  // Collect exact deformed shared perimeter loop between neighbor meshes and old male 198/199.
  const deformedPerimeterLeft: [number, number, number][] = [];
  const deformedPerimeterRight: [number, number, number][] = [];
  const seenPerimKeys = new Set<string>();

  for (const mIdx of ugNeighborMeshes) {
    const tris = trisByMesh.get(mIdx) ?? [];
    for (const v of tris) {
      const orig = worldPos(v);
      const sk = spatialKey(orig);
      if (!ugOriginalKeys.has(sk) || seenPerimKeys.has(`${mIdx}:${sk}`)) continue;
      seenPerimKeys.add(`${mIdx}:${sk}`);
      const def = deformFemaleBodyVertex(orig[0], orig[1], orig[2]);
      if (def[0] >= -0.0025) deformedPerimeterLeft.push(def);
      if (def[0] <= 0.0025) deformedPerimeterRight.push(def);
    }
  }

  const results: SculptedMeshResult[] = [];
  const p = [0, 0, 0];
  const n = [0, 0, 0];

  for (const spec of SWAPPED_SKIN_REGIONS) {
    const tris = trisByMesh.get(spec.maleMeshIndex);
    if (!tris?.length) throw new Error(`Missing mesh ${spec.maleMeshIndex} (${spec.maleId}) in regions/root.glb`);

    const localMap = new Map<number, number>();
    const localPos: number[] = [];
    const localNrm: number[] = [];
    const localMat: number[] = [];
    const localIdx: number[] = [];

    for (const origV of tris) {
      let lv = localMap.get(origV);
      if (lv === undefined) {
        lv = localPos.length / 3;
        localMap.set(origV, lv);
        posAttr.getElement(origV, p);
        nrmAttr.getElement(origV, n);
        idAttr.getElement(origV, e);
        const wx = mat4[0]! * p[0]! + mat4[4]! * p[1]! + mat4[8]! * p[2]! + mat4[12]!;
        const wy = mat4[1]! * p[0]! + mat4[5]! * p[1]! + mat4[9]! * p[2]! + mat4[13]!;
        const wz = mat4[2]! * p[0]! + mat4[6]! * p[1]! + mat4[10]! * p[2]! + mat4[14]!;
        const [dx, dy, dz] = deformFemaleBodyVertex(wx, wy, wz);
        localPos.push(dx, dy, dz);
        localNrm.push(n[0]!, n[1]!, n[2]!);
        localMat.push(Math.round(e[1]!));
      }
      localIdx.push(lv);
    }

    const welded = weldAndBuildMeshData(
      Float32Array.from(localPos),
      Float32Array.from(localNrm),
      Uint32Array.from(localIdx),
      Uint8Array.from(localMat),
    );

    const stdTris = triangleCount(welded);
    const stdMesh = spec.highDetail
      ? welded
      : simplify(welded, {
          maxError: 0.00018,
          maxRelativeError: 0.003,
          ratio: 0.85,
          keepBelow: 1600,
          minTriangles: Math.min(stdTris, 16),
        }).mesh;

    const actualStdTris = triangleCount(stdMesh);
    const ecoTargetMin = Math.max(4, Math.min(18, Math.floor(actualStdTris * 0.42)));
    const ecoRes = simplify(stdMesh, {
      maxError: 0.0014,
      maxRelativeError: 0.028,
      ratio: 0.4,
      keepBelow: 10,
      minTriangles: ecoTargetMin,
    });

    if (triangleCount(ecoRes.mesh) === 0 || triangleCount(ecoRes.mesh) > actualStdTris) {
      throw new Error(`Female skin simplification error on ${spec.femaleId}`);
    }

    results.push({
      id: spec.femaleId,
      parent: spec.parent,
      system: 'regions',
      chunk: 'regions.female_body',
      side: spec.side,
      sourceObject: `Z-Anatomy BodyParts3D (female adapted)#${spec.maleId}`,
      standard: stdMesh,
      economy: ecoRes.mesh,
      names: getOrigNames(spec.maleId),
    });
  }

  // Build watertight symmetrical Female Urogenital / Vulvar Perineal Skin (l/r) stitched directly to deformed perimeter
  const skinMatIdx = materialIndexByKey.get('skin-in') ?? materialIndexByKey.get('skin-1') ?? 3;
  const hairMatIdx = materialIndexByKey.get('black') ?? 0;

  for (const sideChar of ['l', 'r'] as const) {
    const sign = sideChar === 'l' ? 1 : -1;
    const perimRaw = sideChar === 'l' ? deformedPerimeterLeft : deformedPerimeterRight;
    // Order perimeter points from top-anterior hypogastric border (Y ~ 0.838, Z ~ 0.123)
    // down lateral thigh/inguinal rim to posterior anal border (Y ~ 0.740, Z ~ 0.038).
    const dedup = new Map<string, [number, number, number]>();
    for (const pt of perimRaw) {
      const k = `${Math.round(pt[0] * 1000)},${Math.round(pt[1] * 1000)},${Math.round(pt[2] * 1000)}`;
      dedup.set(k, pt);
    }
    const perim = [...dedup.values()].sort((a, b) => {
      // Top anterior first (higher y + z), bottom posterior last (lower y + z)
      return (b[1] * 1.15 + b[2]) - (a[1] * 1.15 + a[2]);
    });

    // Ensure crisp start and end anchors matching deformed midline junctions
    const topMid = deformFemaleBodyVertex(0, 0.8385, 0.1229);
    const botMid = deformFemaleBodyVertex(0, 0.7395, 0.0378);
    topMid[0] = 0;
    botMid[0] = 0;
    const lateralCurve: [number, number, number][] = [topMid, ...perim.filter((p) => Math.abs(p[0]) > 0.002), botMid];

    const sampleLateral = (v: number): [number, number, number] => {
      const scaled = v * (lateralCurve.length - 1);
      const i0 = Math.min(lateralCurve.length - 2, Math.max(0, Math.floor(scaled)));
      const frac = scaled - i0;
      const p0 = lateralCurve[i0]!;
      const p1 = lateralCurve[i0 + 1]!;
      return [
        p0[0] + (p1[0] - p0[0]) * frac,
        p0[1] + (p1[1] - p0[1]) * frac,
        p0[2] + (p1[2] - p0[2]) * frac,
      ];
    };

    const gridU = 14;
    const gridV = 22;
    const pos: number[] = [];
    const idx: number[] = [];

    for (let iv = 0; iv <= gridV; iv++) {
      const v = iv / gridV;
      const lat = sampleLateral(v);
      // Midline (u = 0) sweeps from topMid across soft mons pubis down into tucked pudendal cleft and out to botMid
      const tMidY = topMid[1] * (1 - v) + botMid[1] * v;
      const tMidZ = topMid[2] * (1 - v) + botMid[2] * v;
      const monsCushion = raisedBell(v, 0.18, 0.18) * 0.011;
      const cleftRecess = raisedBell(v, 0.56, 0.25) * 0.012;
      const midPt: [number, number, number] = [0, tMidY + 0.004 * monsCushion - 0.003 * cleftRecess, tMidZ + monsCushion - cleftRecess];

      for (let iu = 0; iu <= gridU; iu++) {
        const u = iu / gridU;
        // Blend midline <-> exact lateral perimeter; u = 1 preserves exact neighbor seam coordinates!
        const blend = smoothstep(0, 1, u);
        let px = midPt[0] * (1 - blend) + lat[0] * blend;
        let py = midPt[1] * (1 - blend) + lat[1] * blend;
        let pz = midPt[2] * (1 - blend) + lat[2] * blend;
        // Ensure side sign consistency off the exact midline
        if (iu > 0 && px * sign < 0) px = Math.abs(px) * sign;
        // Subtle anatomical fullness over outer labia majora cushion (around u ~ 0.45, v ~ 0.42) fading to 0 at edges u=0,1 and v=0,1
        const edgeWindow = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        const labialPad = raisedBell(u, 0.46, 0.36) * raisedBell(v, 0.45, 0.30);
        pz += 0.009 * labialPad * edgeWindow;
        py -= 0.003 * labialPad * edgeWindow;
        pos.push(px, py, pz);
      }
    }

    const row = gridU + 1;
    for (let iv = 0; iv < gridV; iv++) {
      for (let iu = 0; iu < gridU; iu++) {
        const a = iv * row + iu;
        const b = iv * row + iu + 1;
        const c = (iv + 1) * row + iu;
        const d = (iv + 1) * row + iu + 1;
        if (sideChar === 'l') {
          idx.push(a, c, b, b, c, d);
        } else {
          idx.push(a, b, c, b, d, c);
        }
      }
    }

    const pArr = Float32Array.from(pos);
    const iArr = Uint32Array.from(idx);
    const mat = new Uint8Array(pArr.length / 3);
    mat.fill(skinMatIdx);
    const welded = weldAndBuildMeshData(pArr, null, iArr, mat);
    const { standard, economy } = finalizeDualQuality(welded, skinMatIdx, true);

    results.push({
      id: `regions.female_urogenital_region_${sideChar}`,
      parent: 'regions.regions_of_perineum',
      system: 'regions',
      chunk: 'regions.female_body',
      side: sideChar === 'l' ? 'left' : 'right',
      sourceObject: `Svitylo Female Surface Anatomy#female_urogenital_${sideChar}`,
      standard,
      economy,
      names: {
        en: 'Urogenital region (vulvar perineum)',
        es: 'Región urogenital femenina (periné vulvar)',
        la: 'Regio urogenitalis feminina',
        uk: 'Жіноча сечостатева ділянка',
      },
    });
  }

  // Sculpt feminine inverted triangular pubic hair patch hugging the deformed mons pubis & hypogastrium
  {
    const rows = 16;
    const cols = 18;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let r = 0; r <= rows; r++) {
      const v = r / rows; // 0 = upper horizontal border (~0.870), 1 = inferior vulvar apex (~0.812)
      const baseHalfW = 0.044 * (1 - 0.84 * Math.pow(v, 1.15));
      const yBase = 0.870 - v * 0.058;
      for (let c = 0; c <= cols; c++) {
        const u = (c / cols) * 2 - 1; // -1..1
        const x = u * baseHalfW;
        // Curve gently with anterior abdominal/mons curvature + thin soft thickness above skin
        const y = yBase + 0.004 * Math.cos(u * Math.PI * 0.5) * (1 - v);
        // Sample approximate skin surface Z at (x, y) around pubic crest + mons cushion:
        // At y = 0.870, male hypogastric skin was ~0.146 -> female ~0.147; at y = 0.812, mons surface ~0.125
        const t = clamp((y - 0.812) / 0.058, 0, 1);
        const latDrop = 0.011 * (x / 0.05) * (x / 0.05);
        const z = 0.125 + 0.022 * t - latDrop + 0.0018;
        pos.push(x, y, z);
      }
    }
    const stride = cols + 1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = r * stride + c;
        const b = r * stride + c + 1;
        const c0 = (r + 1) * stride + c;
        const d = (r + 1) * stride + c + 1;
        idx.push(a, c0, b, b, c0, d);
      }
    }
    const pArr = Float32Array.from(pos);
    const iArr = Uint32Array.from(idx);
    const mat = new Uint8Array(pArr.length / 3);
    mat.fill(hairMatIdx);
    const welded = weldAndBuildMeshData(pArr, null, iArr, mat);
    const { standard, economy } = finalizeDualQuality(welded, hairMatIdx, false);
    results.push({
      id: 'regions.female_pubic_hairs',
      parent: 'regions.hairs',
      system: 'regions',
      chunk: 'regions.female_body',
      side: 'median',
      sourceObject: 'Svitylo Female Surface Anatomy#female_pubic_hairs',
      standard,
      economy,
      names: {
        en: 'Pubic hairs',
        es: 'Vello púbico',
        la: 'Pubes',
        uk: 'Лобкове волосся',
      },
    });
  }

  return results;
}

/**
 * Generates anatomically anchored 3D female genitalia meshes (`visceral.vagina`,
 * `visceral.female_urethra`, and `visceral.female_external_genitalia` components)
 * calibrated directly to HRA cervicovaginal junction and female bladder neck anchors.
 */
export function buildFemaleGenitalOrgans(materialIndexByKey: Map<string, number>): SculptedMeshResult[] {
  const mucosaMat = materialIndexByKey.get('mucosa') ?? 66;
  const organMat = materialIndexByKey.get('organ') ?? 69;
  const fatMat = materialIndexByKey.get('fat') ?? 59;
  const skinMat = materialIndexByKey.get('skin-1') ?? 6;
  const veinMat = materialIndexByKey.get('vein') ?? 62;

  const out: SculptedMeshResult[] = [];
  const make = (
    id: string,
    parent: string,
    chunk: string,
    side: Side,
    raw: MeshData,
    matIdx: number,
    highDetail: boolean,
    names: NamesTuple,
  ) => {
    const { standard, economy } = finalizeDualQuality(raw, matIdx, highDetail);
    out.push({
      id,
      parent,
      system: 'visceral',
      chunk,
      side,
      sourceObject: `Svitylo Female Pelvic Anatomy#${id}`,
      standard,
      economy,
      names,
    });
  };

  // 1. Vagina: fibromuscular canal from cervicovaginal junction (x=-0.0035, y=0.858, z=0.049) down-anteriorly to introitus (y=0.772, z=0.079)
  {
    const rawVagina = buildLoftedTube(
      [
        { p: [-0.0035, 0.863, 0.048], rx: 0.0155, rz: 0.0135 },
        { p: [-0.0034, 0.855, 0.050], rx: 0.0175, rz: 0.0145 }, // vaginal fornices around cervix
        { p: [-0.0032, 0.841, 0.055], rx: 0.0158, rz: 0.0110, rugae: 0.045 },
        { p: [-0.0029, 0.824, 0.062], rx: 0.0150, rz: 0.0095, rugae: 0.055 },
        { p: [-0.0026, 0.807, 0.068], rx: 0.0142, rz: 0.0090, rugae: 0.055 },
        { p: [-0.0024, 0.790, 0.074], rx: 0.0132, rz: 0.0085, rugae: 0.045 },
        { p: [-0.0022, 0.775, 0.079], rx: 0.0110, rz: 0.0075 },
      ],
      28,
      true,
      true,
      mucosaMat,
      0.16,
    );
    make(
      'visceral.vagina',
      'visceral.female_internal_genitalia',
      'visceral.female_genital_system',
      'median',
      rawVagina,
      mucosaMat,
      true,
      { en: 'Vagina', es: 'Vagina', la: 'Vagina', uk: 'Піхва' },
    );
  }

  // 2. Female Urethra (~3.8 cm): bladder neck (-0.0038, 0.831, 0.0705) -> urethral meatus in vestibule (-0.002, 0.786, 0.0885)
  {
    const rawUrethra = buildLoftedTube(
      [
        { p: [-0.0038, 0.8315, 0.0702], rx: 0.0044, rz: 0.0044 },
        { p: [-0.0034, 0.8220, 0.0745], rx: 0.0037, rz: 0.0037 },
        { p: [-0.0030, 0.8110, 0.0792], rx: 0.0035, rz: 0.0035 },
        { p: [-0.0025, 0.7990, 0.0840], rx: 0.0035, rz: 0.0035 },
        { p: [-0.0020, 0.7860, 0.0885], rx: 0.0032, rz: 0.0032 },
      ],
      20,
      true,
      true,
      mucosaMat,
    );
    make(
      'visceral.female_urethra',
      'visceral.female_urinary_bladder',
      'visceral.female_urinary_bladder',
      'median',
      rawUrethra,
      mucosaMat,
      true,
      { en: 'Female urethra', es: 'Uretra femenina', la: 'Urethra feminina', uk: 'Жіночий сечівник' },
    );
  }

  // 3. Mons Pubis (subcutaneous adipose prominence anterior to pubic symphysis)
  {
    const rawMons = buildDeformedEllipsoid(-0.001, 0.832, 0.112, 0.040, 0.024, 0.013, 24, 14, fatMat, (x, y, z) => {
      const curveZ = z - 0.004 * (x / 0.04) * (x / 0.04) + 0.005 * smoothstep(0.81, 0.85, y);
      return [x, y, curveZ];
    });
    make(
      'visceral.mons_pubis',
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      'median',
      rawMons,
      fatMat,
      false,
      { en: 'Mons pubis', es: 'Monte del pubis (monte de Venus)', la: 'Mons pubis', uk: 'Лобковий горб' },
    );
  }

  // 4. Labia majora (L/R)
  for (const sideChar of ['l', 'r'] as const) {
    const s = sideChar === 'l' ? 1 : -1;
    const rawMaj = buildLoftedTube(
      [
        { p: [s * 0.007, 0.815, 0.111], rx: 0.0060, rz: 0.0050 },
        { p: [s * 0.014, 0.806, 0.106], rx: 0.0082, rz: 0.0068 },
        { p: [s * 0.017, 0.794, 0.097], rx: 0.0088, rz: 0.0072 },
        { p: [s * 0.016, 0.781, 0.087], rx: 0.0080, rz: 0.0066 },
        { p: [s * 0.012, 0.768, 0.076], rx: 0.0065, rz: 0.0055 },
        { p: [s * 0.005, 0.758, 0.068], rx: 0.0045, rz: 0.0040 },
      ],
      18,
      true,
      true,
      skinMat,
    );
    make(
      `visceral.labium_majus_${sideChar}`,
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      sideChar === 'l' ? 'left' : 'right',
      rawMaj,
      skinMat,
      true,
      { en: 'Labium majus', es: 'Labio mayor de la vulva', la: 'Labium majus pudendi', uk: 'Велика статева губа' },
    );
  }

  // 5. Labia minora (L/R)
  for (const sideChar of ['l', 'r'] as const) {
    const s = sideChar === 'l' ? 1 : -1;
    const rawMin = buildLoftedTube(
      [
        { p: [s * 0.0025, 0.807, 0.105], rx: 0.0022, rz: 0.0030 }, // prepuce / frenulum near clitoral glans
        { p: [s * 0.0065, 0.799, 0.099], rx: 0.0026, rz: 0.0045 },
        { p: [s * 0.0080, 0.789, 0.091], rx: 0.0028, rz: 0.0052 },
        { p: [s * 0.0072, 0.778, 0.082], rx: 0.0024, rz: 0.0044 },
        { p: [s * 0.0045, 0.769, 0.075], rx: 0.0018, rz: 0.0032 },
        { p: [s * 0.0015, 0.764, 0.071], rx: 0.0014, rz: 0.0020 }, // fourchette
      ],
      16,
      true,
      true,
      mucosaMat,
    );
    make(
      `visceral.labium_minus_${sideChar}`,
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      sideChar === 'l' ? 'left' : 'right',
      rawMin,
      mucosaMat,
      true,
      { en: 'Labium minus', es: 'Labio menor de la vulva', la: 'Labium minus pudendi', uk: 'Мала статева губа' },
    );
  }

  // 6. Clitoris (glans + body/knee + paired crura hugging inferior ischiopubic rami)
  {
    const glans = buildDeformedEllipsoid(-0.001, 0.802, 0.103, 0.0032, 0.0036, 0.0042, 16, 12, organMat);
    const body = buildLoftedTube(
      [
        { p: [-0.001, 0.802, 0.101], rx: 0.0030, rz: 0.0030 },
        { p: [-0.001, 0.808, 0.094], rx: 0.0034, rz: 0.0034 },
        { p: [-0.001, 0.806, 0.086], rx: 0.0036, rz: 0.0034 },
      ],
      14,
      true,
      true,
      organMat,
    );
    const crusL = buildLoftedTube(
      [
        { p: [0.001, 0.806, 0.086], rx: 0.0032, rz: 0.0030 },
        { p: [0.011, 0.803, 0.081], rx: 0.0030, rz: 0.0028 },
        { p: [0.021, 0.799, 0.075], rx: 0.0024, rz: 0.0022 },
        { p: [0.027, 0.797, 0.070], rx: 0.0015, rz: 0.0014 },
      ],
      12,
      true,
      true,
      organMat,
    );
    const crusR = buildLoftedTube(
      [
        { p: [-0.003, 0.806, 0.086], rx: 0.0032, rz: 0.0030 },
        { p: [-0.013, 0.803, 0.081], rx: 0.0030, rz: 0.0028 },
        { p: [-0.023, 0.799, 0.075], rx: 0.0024, rz: 0.0022 },
        { p: [-0.029, 0.797, 0.070], rx: 0.0015, rz: 0.0014 },
      ],
      12,
      true,
      true,
      organMat,
    );
    const merged = mergeMeshParts([glans, body, crusL, crusR], organMat);
    make(
      'visceral.clitoris',
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      'median',
      merged,
      organMat,
      true,
      { en: 'Clitoris', es: 'Clítoris', la: 'Clitoris', uk: 'Клітор' },
    );
  }

  // 7. Vestibular Bulbs (L/R) flanking vestibule deep to labia minora
  for (const sideChar of ['l', 'r'] as const) {
    const s = sideChar === 'l' ? 1 : -1;
    const rawBulb = buildLoftedTube(
      [
        { p: [s * 0.004, 0.801, 0.095], rx: 0.0028, rz: 0.0032 },
        { p: [s * 0.012, 0.791, 0.089], rx: 0.0048, rz: 0.0062 },
        { p: [s * 0.014, 0.779, 0.082], rx: 0.0052, rz: 0.0068 },
        { p: [s * 0.012, 0.769, 0.076], rx: 0.0040, rz: 0.0050 },
      ],
      14,
      true,
      true,
      veinMat,
    );
    make(
      `visceral.vestibular_bulb_${sideChar}`,
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      sideChar === 'l' ? 'left' : 'right',
      rawBulb,
      veinMat,
      false,
      { en: 'Vestibular bulb', es: 'Bulbo del vestíbulo', la: 'Bulbus vestibuli', uk: 'Цибулина присінка піхви' },
    );
  }

  // 8. Vestibule of vagina (navicular mucosal cleft uniting urethral & vaginal orifices)
  {
    const rawVestibule = buildLoftedTube(
      [
        { p: [-0.0018, 0.796, 0.094], rx: 0.0040, rz: 0.0022 },
        { p: [-0.0020, 0.786, 0.088], rx: 0.0065, rz: 0.0026 },
        { p: [-0.0021, 0.775, 0.079], rx: 0.0072, rz: 0.0026 },
        { p: [-0.0020, 0.768, 0.074], rx: 0.0038, rz: 0.0020 },
      ],
      16,
      true,
      true,
      mucosaMat,
    );
    make(
      'visceral.vestibule_of_vagina',
      'visceral.female_external_genitalia',
      'visceral.female_genital_system',
      'median',
      rawVestibule,
      mucosaMat,
      false,
      { en: 'Vestibule of vagina', es: 'Vestíbulo de la vagina', la: 'Vestibulum vaginae', uk: 'Присінок піхви' },
    );
  }

  return out;
}
