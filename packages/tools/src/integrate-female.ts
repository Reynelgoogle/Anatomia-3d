/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { NodeIO } from '@gltf-transform/core';
import {
  ManifestSchema,
  canonicalJson,
  type AssetEntry,
  type ChunkEntry,
  type Dictionary,
  type DictionaryEntry,
  type Lang,
  type Manifest,
  type MaterialEntry,
  type Side,
  type StructureEntry,
} from '@authorod/svitylo-3d-anatomy-atlas/schema';
import { bounds, compact, geometryReady, simplify, triangleCount, type MeshData } from './lib/geometry.js';
import { writeChunkGlb } from './lib/glb-writer.js';
import { sha256, writeBytes, writeJson } from './lib/io.js';
import {
  buildFemaleBodySkinMeshes,
  buildFemaleGenitalOrgans,
  type SculptedMeshResult,
} from './lib/female-sculpt.js';

const RELEASE_DIR = join(import.meta.dirname, '../../data/releases/1.2.0');
const CACHE_DIR = '/tmp/hra-female';
const ASSET_ID = 'hra-female';
const SCULPT_ASSET_ID = 'svitylo-female-anatomy';

interface HraSourceSpec {
  file: string;
  url: string;
  scale: number;
  offset: [number, number, number];
}

const PELVIC_SCALE = 0.85;
const PELVIC_OFFSET: [number, number, number] = [0.0069, 0.8443, 0.1149];
const MAMMARY_SCALE = 0.9;
const MAMMARY_OFFSET: [number, number, number] = [0.0054, 0.9319, 0.168];

const SOURCES: Record<string, HraSourceSpec> = {
  uterus: {
    file: 'uterus-female.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/uterus-female/v1.2/assets/3d-vh-f-uterus.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  ovaryL: {
    file: 'ovary-female-left.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/ovary-female-left/v1.3/assets/3d-vh-f-ovary-l.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  ovaryR: {
    file: 'ovary-female-right.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/ovary-female-right/v1.3/assets/3d-vh-f-ovary-r.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  tubeL: {
    file: 'fallopian-tube-female-left.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/fallopian-tube-female-left/v1.2/assets/3d-vh-f-fallopian-tube-l.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  tubeR: {
    file: 'fallopian-tube-female-right.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/fallopian-tube-female-right/v1.2/assets/3d-vh-f-fallopian-tube-r.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  bladder: {
    file: 'urinary-bladder-female.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/urinary-bladder-female/v1.2/assets/3d-vh-f-urinary-bladder.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  pelvis: {
    file: 'pelvis-female.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/pelvis-female/v1.3/assets/3d-vh-f-pelvis.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
  mammaryL: {
    file: 'mammary-gland-female-left.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/mammary-gland-female-left/v1.1/assets/3d-vh-f-mammary-gland-l.glb',
    scale: MAMMARY_SCALE,
    offset: MAMMARY_OFFSET,
  },
  mammaryR: {
    file: 'mammary-gland-female-right.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/mammary-gland-female-right/v1.1/assets/3d-vh-f-mammary-gland-r.glb',
    scale: MAMMARY_SCALE,
    offset: MAMMARY_OFFSET,
  },
  bloodVasculature: {
    file: 'blood-vasculature-female.glb',
    url: 'https://cdn.humanatlas.io/digital-objects/ref-organ/blood-vasculature-female/v1.3/assets/3d-vh-f-blood-vasculature.glb',
    scale: PELVIC_SCALE,
    offset: PELVIC_OFFSET,
  },
};

interface NamesTuple {
  en: string;
  es: string;
  la?: string;
  uk: string;
}

interface GroupSpec {
  id: string;
  parent: string;
  system: 'visceral' | 'skeletal' | 'cardiovascular' | 'muscular';
  side?: Side;
  optional?: boolean;
  names: NamesTuple;
}

interface MeshSpec {
  id: string;
  parent: string;
  system: 'visceral' | 'skeletal' | 'cardiovascular' | 'muscular';
  chunk: string;
  side?: Side;
  sourceKey: keyof typeof SOURCES;
  nodeName: string;
  materialKey: string;
  highRes?: boolean;
  names: NamesTuple;
}

const CUSTOM_MATERIALS: MaterialEntry[] = [
  { key: 'ovary', kind: 'organ', color: '#e6caa3' },
  { key: 'areola', kind: 'skin', color: '#ba7a6a' },
  { key: 'nipple', kind: 'skin', color: '#a86457' },
  { key: 'lactiferous', kind: 'gland', color: '#e8d0ad' },
];

const GROUPS: GroupSpec[] = [
  {
    id: 'visceral.female_genital_system',
    parent: 'visceral.genital_systems',
    system: 'visceral',
    optional: true,
    names: {
      en: 'Female genital system',
      es: 'Sistema genital femenino',
      la: 'Systema genitale femininum',
      uk: 'Жіноча статева система',
    },
  },
  {
    id: 'visceral.female_internal_genitalia',
    parent: 'visceral.female_genital_system',
    system: 'visceral',
    names: {
      en: 'Female internal genitalia',
      es: 'Genitales internos femeninos',
      la: 'Organa genitalia feminina interna',
      uk: 'Внутрішні жіночі статеві органи',
    },
  },
  {
    id: 'visceral.female_external_genitalia',
    parent: 'visceral.female_genital_system',
    system: 'visceral',
    names: {
      en: 'Female external genitalia (vulva)',
      es: 'Genitales externos femeninos (vulva)',
      la: 'Organa genitalia feminina externa',
      uk: 'Зовнішні жіночі статеві органи (вульва)',
    },
  },
  {
    id: 'visceral.uterus',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    side: 'median',
    names: {
      en: 'Uterus',
      es: 'Útero',
      la: 'Uterus',
      uk: 'Матка',
    },
  },
  {
    id: 'visceral.uterine_tube_l',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    side: 'left',
    names: {
      en: 'Uterine tube',
      es: 'Trompa uterina (de Falopio)',
      la: 'Tuba uterina',
      uk: 'Маткова труба',
    },
  },
  {
    id: 'visceral.uterine_tube_r',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    side: 'right',
    names: {
      en: 'Uterine tube',
      es: 'Trompa uterina (de Falopio)',
      la: 'Tuba uterina',
      uk: 'Маткова труба',
    },
  },
  {
    id: 'visceral.female_mammary_glands',
    parent: 'visceral',
    system: 'visceral',
    optional: true,
    names: {
      en: 'Mammary glands (female)',
      es: 'Glándulas mamarias',
      la: 'Glandulae mammariae',
      uk: 'Молочні залози',
    },
  },
  {
    id: 'visceral.mammary_gland_l',
    parent: 'visceral.female_mammary_glands',
    system: 'visceral',
    side: 'left',
    names: {
      en: 'Mammary gland',
      es: 'Glándula mamaria',
      la: 'Glandula mammaria',
      uk: 'Молочна залоза',
    },
  },
  {
    id: 'visceral.mammary_gland_r',
    parent: 'visceral.female_mammary_glands',
    system: 'visceral',
    side: 'right',
    names: {
      en: 'Mammary gland',
      es: 'Glándula mamaria',
      la: 'Glandula mammaria',
      uk: 'Молочна залоза',
    },
  },
  {
    id: 'visceral.female_urinary_bladder',
    parent: 'visceral.urinary_system',
    system: 'visceral',
    side: 'median',
    optional: true,
    names: {
      en: 'Urinary bladder (female)',
      es: 'Vejiga urinaria (femenina)',
      la: 'Vesica urinaria feminina',
      uk: 'Сечовий міхур (жіночий)',
    },
  },
  {
    id: 'skeletal.female_pelvis',
    parent: 'skeletal.bones_of_pelvic_girdle',
    system: 'skeletal',
    optional: true,
    names: {
      en: 'Female pelvis',
      es: 'Pelvis femenina',
      la: 'Pelvis feminina',
      uk: 'Жіночий таз',
    },
  },
  {
    id: 'skeletal.female_hip_bone_l',
    parent: 'skeletal.female_pelvis',
    system: 'skeletal',
    side: 'left',
    names: {
      en: 'Hip bone (female)',
      es: 'Hueso coxal (femenino)',
      la: 'Os coxae femininum',
      uk: 'Кульшова кістка (жіноча)',
    },
  },
  {
    id: 'skeletal.female_hip_bone_r',
    parent: 'skeletal.female_pelvis',
    system: 'skeletal',
    side: 'right',
    names: {
      en: 'Hip bone (female)',
      es: 'Hueso coxal (femenino)',
      la: 'Os coxae femininum',
      uk: 'Кульшова кістка (жіноча)',
    },
  },
  {
    id: 'visceral.clitoris',
    parent: 'visceral.female_external_genitalia',
    system: 'visceral',
    side: 'median',
    names: {
      en: 'Clitoris',
      es: 'Clítoris',
      la: 'Clitoris',
      uk: 'Клітор',
    },
  },
  {
    id: 'visceral.female_uterine_ligaments',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    names: {
      en: 'Uterine and ovarian ligaments',
      es: 'Ligamentos uterinos y ováricos',
      la: 'Ligamenta uteri et ovarii',
      uk: 'Зв’язки матки та яєчника',
    },
  },
  {
    id: 'cardiovascular.female_reproductive_vessels',
    parent: 'cardiovascular',
    system: 'cardiovascular',
    optional: true,
    names: {
      en: 'Female reproductive vessels',
      es: 'Vasos reproductores femeninos',
      la: 'Vasa genitalia feminina',
      uk: 'Судини жіночої статевої системи',
    },
  },
  {
    id: 'muscular.female_perineal_muscles',
    parent: 'muscular.pelvic_part_of_muscular_system',
    system: 'muscular',
    optional: true,
    names: {
      en: 'Female pelvic floor & perineal muscles',
      es: 'Suelo pélvico y periné femenino',
      la: 'Musculi perinei feminini',
      uk: 'М’язи тазового дна і промежини (жіночі)',
    },
  },
];

const MESHES: MeshSpec[] = [
  // Uterus (11)
  {
    id: 'visceral.fundus_of_uterus',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_fundus_of_uterus',
    materialKey: 'organ',
    names: { en: 'Fundus of uterus', es: 'Fondo del útero', la: 'Fundus uteri', uk: 'Дно матки' },
  },
  {
    id: 'visceral.body_of_uterus',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_body_of_uterus',
    materialKey: 'organ',
    names: { en: 'Body of uterus', es: 'Cuerpo del útero', la: 'Corpus uteri', uk: 'Тіло матки' },
  },
  {
    id: 'visceral.anterior_wall_of_uterus',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_anterior_wall_of_uterus',
    materialKey: 'organ',
    names: { en: 'Anterior wall of uterus', es: 'Pared anterior del útero', la: 'Paries anterior uteri', uk: 'Передня стінка матки' },
  },
  {
    id: 'visceral.posterior_wall_of_uterus',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_posterior_wall_of_uterus',
    materialKey: 'organ',
    names: { en: 'Posterior wall of uterus', es: 'Pared posterior del útero', la: 'Paries posterior uteri', uk: 'Задня стінка матки' },
  },
  {
    id: 'visceral.uterine_horn',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'bilateral',
    sourceKey: 'uterus',
    nodeName: 'VH_F_cornua',
    materialKey: 'organ',
    names: { en: 'Uterine horn', es: 'Cuerno uterino', la: 'Cornu uteri', uk: 'Ріг матки' },
  },
  {
    id: 'visceral.lower_uterine_segment',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_lower_uterine_segment',
    materialKey: 'organ',
    names: { en: 'Isthmus of uterus (lower uterine segment)', es: 'Istmo del útero (segmento uterino inferior)', la: 'Isthmus uteri', uk: 'Перешийок матки' },
  },
  {
    id: 'visceral.cervix_of_uterus',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_cervix',
    materialKey: 'mucosa',
    names: { en: 'Cervix of uterus', es: 'Cuello del útero (cérvix)', la: 'Cervix uteri', uk: 'Шийка матки' },
  },
  {
    id: 'visceral.internal_cervical_os',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_internal_cervical_os',
    materialKey: 'mucosa',
    names: { en: 'Internal os of cervix', es: 'Orificio interno del cuello uterino', la: 'Ostium anatomicum uteri internum', uk: 'Внутрішнє вічко шийки матки' },
  },
  {
    id: 'visceral.external_cervical_os',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_external_cervical_os',
    materialKey: 'mucosa',
    names: { en: 'External os of cervix', es: 'Orificio externo del cuello uterino', la: 'Ostium uteri', uk: 'Зовнішнє вічко шийки матки' },
  },
  {
    id: 'visceral.cervicovaginal_junction',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'median',
    sourceKey: 'uterus',
    nodeName: 'VH_F_cervicovaginal_junction',
    materialKey: 'mucosa',
    names: { en: 'Cervicovaginal junction', es: 'Unión cervicovaginal', uk: 'Шийково-піхвовий перехід' },
  },
  {
    id: 'visceral.abdominal_ostium_of_uterine_tube',
    parent: 'visceral.uterus',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'bilateral',
    sourceKey: 'uterus',
    nodeName: 'VH_F_abdominal_ostium_of_uterine_tube',
    materialKey: 'mucosa',
    names: { en: 'Uterine ostium of uterine tube', es: 'Orificio uterino de la trompa uterina', la: 'Ostium uterinum tubae uterinae', uk: 'Матковий отвір маткової труби' },
  },

  // Ovaries (2)
  {
    id: 'visceral.ovary_l',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'left',
    sourceKey: 'ovaryL',
    nodeName: 'VH_F_left_ovary',
    materialKey: 'ovary',
    names: { en: 'Ovary', es: 'Ovario', la: 'Ovarium', uk: 'Яєчник' },
  },
  {
    id: 'visceral.ovary_r',
    parent: 'visceral.female_internal_genitalia',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'right',
    sourceKey: 'ovaryR',
    nodeName: 'VH_F_right_ovary',
    materialKey: 'ovary',
    names: { en: 'Ovary', es: 'Ovario', la: 'Ovarium', uk: 'Яєчник' },
  },

  // Uterine tubes (4 left + 4 right)
  {
    id: 'visceral.isthmus_of_uterine_tube_l',
    parent: 'visceral.uterine_tube_l',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'left',
    sourceKey: 'tubeL',
    nodeName: 'VH_F_isthmus_of_fallopian_tube_L',
    materialKey: 'organ',
    names: { en: 'Isthmus of uterine tube', es: 'Istmo de la trompa uterina', la: 'Isthmus tubae uterinae', uk: 'Перешийок маткової труби' },
  },
  {
    id: 'visceral.ampulla_of_uterine_tube_l',
    parent: 'visceral.uterine_tube_l',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'left',
    sourceKey: 'tubeL',
    nodeName: 'VH_F_ampulla_of_uterine_tube_L',
    materialKey: 'organ',
    names: { en: 'Ampulla of uterine tube', es: 'Ampolla de la trompa uterina', la: 'Ampulla tubae uterinae', uk: 'Ампула маткової труби' },
  },
  {
    id: 'visceral.infundibulum_of_uterine_tube_l',
    parent: 'visceral.uterine_tube_l',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'left',
    sourceKey: 'tubeL',
    nodeName: 'VH_F_uterine_tube_infundibulum_L',
    materialKey: 'organ',
    names: { en: 'Infundibulum of uterine tube', es: 'Infundíbulo de la trompa uterina', la: 'Infundibulum tubae uterinae', uk: 'Лійка маткової труби' },
  },
  {
    id: 'visceral.fimbriae_of_uterine_tube_l',
    parent: 'visceral.uterine_tube_l',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'left',
    sourceKey: 'tubeL',
    nodeName: 'VH_F_fibria_of_uterine_tube_L',
    materialKey: 'mucosa',
    names: { en: 'Fimbriae of uterine tube', es: 'Fimbrias de la trompa uterina', la: 'Fimbriae tubae uterinae', uk: 'Торочки маткової труби' },
  },
  {
    id: 'visceral.isthmus_of_uterine_tube_r',
    parent: 'visceral.uterine_tube_r',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'right',
    sourceKey: 'tubeR',
    nodeName: 'VH_F_isthmus_of_fallopian_tube_R',
    materialKey: 'organ',
    names: { en: 'Isthmus of uterine tube', es: 'Istmo de la trompa uterina', la: 'Isthmus tubae uterinae', uk: 'Перешийок маткової труби' },
  },
  {
    id: 'visceral.ampulla_of_uterine_tube_r',
    parent: 'visceral.uterine_tube_r',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'right',
    sourceKey: 'tubeR',
    nodeName: 'VH_F_ampulla_of_uterine_tube_R',
    materialKey: 'organ',
    names: { en: 'Ampulla of uterine tube', es: 'Ampolla de la trompa uterina', la: 'Ampulla tubae uterinae', uk: 'Ампула маткової труби' },
  },
  {
    id: 'visceral.infundibulum_of_uterine_tube_r',
    parent: 'visceral.uterine_tube_r',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'right',
    sourceKey: 'tubeR',
    nodeName: 'VH_F_uterine_tube_infundibulum_R',
    materialKey: 'organ',
    names: { en: 'Infundibulum of uterine tube', es: 'Infundíbulo de la trompa uterina', la: 'Infundibulum tubae uterinae', uk: 'Лійка маткової труби' },
  },
  {
    id: 'visceral.fimbriae_of_uterine_tube_r',
    parent: 'visceral.uterine_tube_r',
    system: 'visceral',
    chunk: 'visceral.female_genital_system',
    side: 'right',
    sourceKey: 'tubeR',
    nodeName: 'VH_F_fibria_of_uterine_tube_R',
    materialKey: 'mucosa',
    names: { en: 'Fimbriae of uterine tube', es: 'Fimbrias de la trompa uterina', la: 'Fimbriae tubae uterinae', uk: 'Торочки маткової труби' },
  },

  // Mammary glands (8 left + 8 right)
  ...(['l', 'r'] as const).flatMap((sideChar): MeshSpec[] => {
    const suffix = sideChar.toUpperCase();
    const side: Side = sideChar === 'l' ? 'left' : 'right';
    const sourceKey = sideChar === 'l' ? 'mammaryL' : 'mammaryR';
    const parent = `visceral.mammary_gland_${sideChar}`;
    return [
      {
        id: `visceral.mammary_adipose_tissue_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_fat_${suffix}`,
        materialKey: 'fat',
        highRes: true,
        names: { en: 'Adipose tissue of breast', es: 'Tejido adiposo de la mama', la: 'Corpus adiposum mammae', uk: 'Жирова тканина молочної залози' },
      },
      {
        id: `visceral.suspensory_ligaments_of_breast_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_suspensory_ligaments_${suffix}`,
        materialKey: 'ligament',
        highRes: true,
        names: { en: 'Suspensory ligaments of breast (Cooper)', es: 'Ligamentos suspensorios de la mama (de Cooper)', la: 'Ligamenta suspensoria mammaria', uk: 'Підтримувальні зв’язки молочної залози' },
      },
      {
        id: `visceral.lobes_of_mammary_gland_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_mammary_lobes_${suffix}`,
        materialKey: 'gland',
        highRes: true,
        names: { en: 'Lobes of mammary gland', es: 'Lóbulos de la glándula mamaria', la: 'Lobi glandulae mammariae', uk: 'Частки молочної залози' },
      },
      {
        id: `visceral.lactiferous_ducts_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_main_lactiferous_ducts_${suffix}`,
        materialKey: 'lactiferous',
        highRes: true,
        names: { en: 'Lactiferous ducts', es: 'Conductos galactóforos', la: 'Ductus lactiferi', uk: 'Молочні протоки' },
      },
      {
        id: `visceral.lactiferous_sinuses_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_main_lactiferous_sinuses_${suffix}`,
        materialKey: 'gland',
        names: { en: 'Lactiferous sinuses', es: 'Senos galactóforos', la: 'Sinus lactiferi', uk: 'Молочні синуси' },
      },
      {
        id: `visceral.areola_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_areola_${suffix}`,
        materialKey: 'areola',
        highRes: true,
        names: { en: 'Areola', es: 'Areola mamaria', la: 'Areola mammae', uk: 'Грудне кружальце (ареола)' },
      },
      {
        id: `visceral.areolar_glands_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_areolar_tubercles_${suffix}`,
        materialKey: 'areola',
        names: { en: 'Areolar tubercles (Montgomery glands)', es: 'Tubérculos areolares (glándulas de Montgomery)', la: 'Tubercula areolae', uk: 'Горбки ареоли (залози Монтгомері)' },
      },
      {
        id: `visceral.nipple_${sideChar}`,
        parent,
        system: 'visceral',
        chunk: 'visceral.female_mammary_glands',
        side,
        sourceKey,
        nodeName: `VH_F_nipple_${suffix}`,
        materialKey: 'nipple',
        names: { en: 'Nipple', es: 'Pezón', la: 'Papilla mammaria', uk: 'Сосок молочної залози' },
      },
    ];
  }),

  // Female urinary bladder (6)
  {
    id: 'visceral.female_bladder_dome',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'median',
    sourceKey: 'bladder',
    nodeName: 'VH_F_fundus_of_urinary_bladder_dome',
    materialKey: 'intestine',
    highRes: true,
    names: { en: 'Apex and body of urinary bladder (female)', es: 'Vértice y cuerpo de la vejiga urinaria (femenina)', la: 'Corpus vesicae urinariae', uk: 'Тіло сечового міхура (жіночого)' },
  },
  {
    id: 'visceral.female_bladder_base',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'median',
    sourceKey: 'bladder',
    nodeName: 'VH_F_fundus_of_urinary_bladder_base',
    materialKey: 'intestine',
    highRes: true,
    names: { en: 'Fundus of urinary bladder (female)', es: 'Fondo de la vejiga urinaria (femenina)', la: 'Fundus vesicae', uk: 'Дно сечового міхура (жіночого)' },
  },
  {
    id: 'visceral.female_bladder_neck',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'median',
    sourceKey: 'bladder',
    nodeName: 'VH_F_urinary_bladder_neck_smooth_muscle',
    materialKey: 'organ',
    names: { en: 'Neck of urinary bladder (female)', es: 'Cuello de la vejiga urinaria (femenina)', la: 'Cervix vesicae', uk: 'Шийка сечового міхура (жіночого)' },
  },
  {
    id: 'visceral.female_trigone_of_bladder',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'median',
    sourceKey: 'bladder',
    nodeName: 'VH_F_trigone_of_urinary_bladder',
    materialKey: 'mucosa',
    names: { en: 'Trigone of urinary bladder (female)', es: 'Trígono vesical (femenino)', la: 'Trigonum vesicae', uk: 'Сечоміхуровий трикутник (жіночий)' },
  },
  {
    id: 'visceral.female_ureteric_orifice_l',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'left',
    sourceKey: 'bladder',
    nodeName: 'VH_F_ureteral_orifice_L',
    materialKey: 'mucosa',
    names: { en: 'Ureteric orifice (female)', es: 'Orificio ureteral (femenino)', la: 'Ostium ureteris', uk: 'Вічко сечовода (жіноче)' },
  },
  {
    id: 'visceral.female_ureteric_orifice_r',
    parent: 'visceral.female_urinary_bladder',
    system: 'visceral',
    chunk: 'visceral.female_urinary_bladder',
    side: 'right',
    sourceKey: 'bladder',
    nodeName: 'VH_F_ureteral_orifice_R',
    materialKey: 'mucosa',
    names: { en: 'Ureteric orifice (female)', es: 'Orificio ureteral (femenino)', la: 'Ostium ureteris', uk: 'Вічко сечовода (жіноче)' },
  },

  // Female pelvis (14)
  {
    id: 'skeletal.female_sacrum',
    parent: 'skeletal.female_pelvis',
    system: 'skeletal',
    chunk: 'skeletal.female_pelvis',
    side: 'median',
    sourceKey: 'pelvis',
    nodeName: 'VH_F_sacrum',
    materialKey: 'bone-2',
    highRes: true,
    names: { en: 'Sacrum (female)', es: 'Sacro (femenino)', la: 'Os sacrum', uk: 'Крижова кістка (жіноча)' },
  },
  {
    id: 'skeletal.female_coccyx',
    parent: 'skeletal.female_pelvis',
    system: 'skeletal',
    chunk: 'skeletal.female_pelvis',
    side: 'median',
    sourceKey: 'pelvis',
    nodeName: 'VH_F_coccyx',
    materialKey: 'bone-2',
    names: { en: 'Coccyx (female)', es: 'Cóccix (femenino)', la: 'Os coccygis', uk: 'Куприкова кістка (жіноча)' },
  },
  ...(['l', 'r'] as const).flatMap((sideChar): MeshSpec[] => {
    const suffix = sideChar.toUpperCase();
    const side: Side = sideChar === 'l' ? 'left' : 'right';
    const parent = `skeletal.female_hip_bone_${sideChar}`;
    return [
      {
        id: `skeletal.female_ilium_compact_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_ilium_compact_bone_${suffix}`,
        materialKey: 'bone',
        names: { en: 'Ilium, compact bone (female)', es: 'Ilion, hueso compacto (femenino)', la: 'Os ilium (substantia compacta)', uk: 'Клубова кістка, компактна речовина (жіноча)' },
      },
      {
        id: `skeletal.female_ilium_spongy_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_ilium_spongy_bone_${suffix}`,
        materialKey: 'bone-4',
        names: { en: 'Ilium, spongy bone (female)', es: 'Ilion, hueso esponjoso (femenino)', la: 'Os ilium (substantia spongiosa)', uk: 'Клубова кістка, губчаста речовина (жіноча)' },
      },
      {
        id: `skeletal.female_ischium_compact_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_ischium_compact_bone_${suffix}`,
        materialKey: 'bone',
        names: { en: 'Ischium, compact bone (female)', es: 'Isquion, hueso compacto (femenino)', la: 'Os ischii (substantia compacta)', uk: 'Сіднична кістка, компактна речовина (жіноча)' },
      },
      {
        id: `skeletal.female_ischium_spongy_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_ischium_spongy_bone_${suffix}`,
        materialKey: 'bone-4',
        names: { en: 'Ischium, spongy bone (female)', es: 'Isquion, hueso esponjoso (femenino)', la: 'Os ischii (substantia spongiosa)', uk: 'Сіднична кістка, губчаста речовина (жіноча)' },
      },
      {
        id: `skeletal.female_pubis_compact_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_pubis_compact_bone_${suffix}`,
        materialKey: 'bone',
        names: { en: 'Pubis, compact bone (female)', es: 'Pubis, hueso compacto (femenino)', la: 'Os pubis (substantia compacta)', uk: 'Лобкова кістка, компактна речовина (жіноча)' },
      },
      {
        id: `skeletal.female_pubis_spongy_${sideChar}`,
        parent,
        system: 'skeletal',
        chunk: 'skeletal.female_pelvis',
        side,
        sourceKey: 'pelvis',
        nodeName: `VH_F_pubis_spongy_bone_${suffix}`,
        materialKey: 'bone-4',
        names: { en: 'Pubis, spongy bone (female)', es: 'Pubis, hueso esponjoso (femenino)', la: 'Os pubis (substantia spongiosa)', uk: 'Лобкова кістка, губчаста речовина (жіноча)' },
      },
    ];
  }),
  // Female uterine vessels (4, real HRA Visible Human Female CC-BY-4.0)
  {
    id: 'cardiovascular.uterine_artery_l',
    parent: 'cardiovascular.female_reproductive_vessels',
    system: 'cardiovascular',
    chunk: 'cardiovascular.female_reproductive_vessels',
    side: 'left',
    sourceKey: 'bloodVasculature',
    nodeName: 'VH_F_left_uterine_artery',
    materialKey: 'artery',
    names: { en: 'Uterine artery', es: 'Arteria uterina', la: 'Arteria uterina', uk: 'Маткова артерія' },
  },
  {
    id: 'cardiovascular.uterine_artery_r',
    parent: 'cardiovascular.female_reproductive_vessels',
    system: 'cardiovascular',
    chunk: 'cardiovascular.female_reproductive_vessels',
    side: 'right',
    sourceKey: 'bloodVasculature',
    nodeName: 'VH_F_right_uterine_artery',
    materialKey: 'artery',
    names: { en: 'Uterine artery', es: 'Arteria uterina', la: 'Arteria uterina', uk: 'Маткова артерія' },
  },
  {
    id: 'cardiovascular.uterine_vein_l',
    parent: 'cardiovascular.female_reproductive_vessels',
    system: 'cardiovascular',
    chunk: 'cardiovascular.female_reproductive_vessels',
    side: 'left',
    sourceKey: 'bloodVasculature',
    nodeName: 'VH_F_left_uterine_vein',
    materialKey: 'vein',
    names: { en: 'Uterine vein', es: 'Vena uterina', la: 'Vena uterina', uk: 'Маткова вена' },
  },
  {
    id: 'cardiovascular.uterine_vein_r',
    parent: 'cardiovascular.female_reproductive_vessels',
    system: 'cardiovascular',
    chunk: 'cardiovascular.female_reproductive_vessels',
    side: 'right',
    sourceKey: 'bloodVasculature',
    nodeName: 'VH_F_right_uterine_vein',
    materialKey: 'vein',
    names: { en: 'Uterine vein', es: 'Vena uterina', la: 'Vena uterina', uk: 'Маткова вена' },
  },
];

async function ensureCached(spec: HraSourceSpec): Promise<string> {
  mkdirSync(CACHE_DIR, { recursive: true });
  const target = join(CACHE_DIR, spec.file);
  if (existsSync(target) && statSync(target).size > 1000) return target;
  console.log(`Downloading ${spec.url}...`);
  const res = await fetch(spec.url);
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${spec.url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  writeFileSync(target, buf);
  return target;
}

function transformMat4Point(m: number[], x: number, y: number, z: number): [number, number, number] {
  return [
    m[0]! * x + m[4]! * y + m[8]! * z + m[12]!,
    m[1]! * x + m[5]! * y + m[9]! * z + m[13]!,
    m[2]! * x + m[6]! * y + m[10]! * z + m[14]!,
  ];
}

function transformMat4Dir(m: number[], x: number, y: number, z: number): [number, number, number] {
  const nx = m[0]! * x + m[4]! * y + m[8]! * z;
  const ny = m[1]! * x + m[5]! * y + m[9]! * z;
  const nz = m[2]! * x + m[6]! * y + m[10]! * z;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}

/**
 * Welds duplicate/UV-seam vertices that share identical spatial positions and compatible normals,
 * then recomputes smooth area-weighted vertex normals and returns compact indexed triangles.
 */
function buildMeshData(
  rawPos: Float32Array,
  rawNrm: Float32Array | null,
  rawIdx: Uint32Array,
  matIndex: number,
): MeshData {
  const vertCount = rawPos.length / 3;
  const map = new Map<string, number[]>();
  const remap = new Int32Array(vertCount);
  const posList: number[] = [];
  const nrmAccum: number[] = [];

  for (let v = 0; v < vertCount; v++) {
    const x = rawPos[v * 3]!;
    const y = rawPos[v * 3 + 1]!;
    const z = rawPos[v * 3 + 2]!;
    const nx = rawNrm ? rawNrm[v * 3]! : 0;
    const ny = rawNrm ? rawNrm[v * 3 + 1]! : 1;
    const nz = rawNrm ? rawNrm[v * 3 + 2]! : 0;
    const key = `${Math.round(x * 20000)},${Math.round(y * 20000)},${Math.round(z * 20000)}`;
    const bucket = map.get(key);
    let target = -1;
    if (bucket && rawNrm) {
      for (const candidate of bucket) {
        const dot = nrmAccum[candidate * 3]! * nx + nrmAccum[candidate * 3 + 1]! * ny + nrmAccum[candidate * 3 + 2]! * nz;
        if (dot > 0.75) {
          target = candidate;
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
    outIdx.push(a, b, c);
    const ax = posList[a * 3]!, ay = posList[a * 3 + 1]!, az = posList[a * 3 + 2]!;
    const abx = posList[b * 3]! - ax, aby = posList[b * 3 + 1]! - ay, abz = posList[b * 3 + 2]! - az;
    const acx = posList[c * 3]! - ax, acy = posList[c * 3 + 1]! - ay, acz = posList[c * 3 + 2]! - az;
    const fnx = aby * acz - abz * acy;
    const fny = abz * acx - abx * acz;
    const fnz = abx * acy - aby * acx;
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

  const materials = new Uint8Array(uniqueVerts);
  materials.fill(matIndex);
  return compact({
    positions: Float32Array.from(posList),
    normals,
    materials,
    indices: Uint32Array.from(outIdx),
  });
}

function listFiles(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const name of readdirSync(d)) {
      const p = join(d, name);
      if (statSync(p).isDirectory()) walk(p);
      else out.push(relative(dir, p).split('\\').join('/'));
    }
  };
  walk(dir);
  return out.sort();
}

const round6 = (v: number) => Math.round(v * 1e6) / 1e6;

async function main() {
  await geometryReady();
  const io = new NodeIO();

  const manifestPath = join(RELEASE_DIR, 'manifest.json');
  const origManifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest;

  // Read existing dictionaries first so female-deformed skin regions inherit exact terminology.
  const origDicts = {} as Record<Lang, Dictionary>;
  for (const lang of origManifest.languages) {
    origDicts[lang] = JSON.parse(readFileSync(join(RELEASE_DIR, `names/${lang}.json`), 'utf8')) as Dictionary;
  }

  const materials: MaterialEntry[] = [...origManifest.materials.filter((m) => !new Set(CUSTOM_MATERIALS.map((cm) => cm.key)).has(m.key)), ...CUSTOM_MATERIALS];
  if (materials.length > 255) throw new Error(`Material table overflow: ${materials.length}`);
  const materialIndexByKey = new Map(materials.map((m, i) => [m.key, i]));

  const sculptedOrgans = buildFemaleGenitalOrgans(materialIndexByKey);
  const sculptedSkin = await buildFemaleBodySkinMeshes(RELEASE_DIR, materialIndexByKey, (maleId) => ({
    en: origDicts.en.entries[maleId]?.name ?? maleId,
    es: origDicts.es.entries[maleId]?.name ?? origDicts.en.entries[maleId]?.name ?? maleId,
    ...(origDicts.la.entries[maleId]?.name ? { la: origDicts.la.entries[maleId]!.name } : {}),
    uk: origDicts.uk.entries[maleId]?.name ?? origDicts.en.entries[maleId]?.name ?? maleId,
  }));
  const allSculpted: SculptedMeshResult[] = [...sculptedOrgans, ...sculptedSkin];

  // Strip any previous run of hra-female or svitylo-female-anatomy to keep script idempotent.
  const newStructureIds = new Set([
    ...GROUPS.map((g) => g.id),
    ...MESHES.map((m) => m.id),
    ...allSculpted.map((s) => s.id),
  ]);
  const newChunkIds = new Set([
    ...MESHES.map((m) => m.chunk),
    'regions.female_body',
    'cardiovascular.female_reproductive_vessels',
    'muscular.female_perineal_muscles',
  ]);

  const baseStructures = origManifest.structures.filter(
    (s) => s.asset !== ASSET_ID && s.asset !== SCULPT_ASSET_ID && !newStructureIds.has(s.id),
  );
  const baseChunks = origManifest.chunks.filter((c) => !newChunkIds.has(c.id));
  const baseAssets = origManifest.assets.filter((a) => a.id !== ASSET_ID && a.id !== SCULPT_ASSET_ID);

  let baseMeshCount = 0;
  for (const c of baseChunks) baseMeshCount = Math.max(baseMeshCount, c.meshStart + c.meshCount);

  // Load all HRA source GLBs.
  const loadedDocs = new Map<string, Awaited<ReturnType<NodeIO['read']>>>();
  for (const [k, spec] of Object.entries(SOURCES)) {
    const file = await ensureCached(spec);
    loadedDocs.set(k, await io.read(file));
  }

  const sculptedByChunk = new Map<string, SculptedMeshResult[]>();
  for (const s of allSculpted) {
    const list = sculptedByChunk.get(s.chunk) ?? [];
    list.push(s);
    sculptedByChunk.set(s.chunk, list);
  }

  const chunkMeta: { id: string; system: 'visceral' | 'skeletal' | 'regions' | 'cardiovascular' | 'muscular'; priority: number; specs: MeshSpec[]; sculpted: SculptedMeshResult[] }[] = [
    {
      id: 'visceral.female_genital_system',
      system: 'visceral',
      priority: 57,
      specs: MESHES.filter((m) => m.chunk === 'visceral.female_genital_system'),
      sculpted: sculptedByChunk.get('visceral.female_genital_system') ?? [],
    },
    {
      id: 'visceral.female_mammary_glands',
      system: 'visceral',
      priority: 57,
      specs: MESHES.filter((m) => m.chunk === 'visceral.female_mammary_glands'),
      sculpted: sculptedByChunk.get('visceral.female_mammary_glands') ?? [],
    },
    {
      id: 'visceral.female_urinary_bladder',
      system: 'visceral',
      priority: 57,
      specs: MESHES.filter((m) => m.chunk === 'visceral.female_urinary_bladder'),
      sculpted: sculptedByChunk.get('visceral.female_urinary_bladder') ?? [],
    },
    {
      id: 'skeletal.female_pelvis',
      system: 'skeletal',
      priority: 24,
      specs: MESHES.filter((m) => m.chunk === 'skeletal.female_pelvis'),
      sculpted: sculptedByChunk.get('skeletal.female_pelvis') ?? [],
    },
    {
      id: 'cardiovascular.female_reproductive_vessels',
      system: 'cardiovascular',
      priority: 45,
      specs: MESHES.filter((m) => m.chunk === 'cardiovascular.female_reproductive_vessels'),
      sculpted: sculptedByChunk.get('cardiovascular.female_reproductive_vessels') ?? [],
    },
    {
      id: 'muscular.female_perineal_muscles',
      system: 'muscular',
      priority: 36,
      specs: MESHES.filter((m) => m.chunk === 'muscular.female_perineal_muscles'),
      sculpted: sculptedByChunk.get('muscular.female_perineal_muscles') ?? [],
    },
    {
      id: 'regions.female_body',
      system: 'regions',
      priority: 18,
      specs: [],
      sculpted: sculptedByChunk.get('regions.female_body') ?? [],
    },
  ];

  let nextMeshIdx = baseMeshCount;
  const meshIdxByStructureId = new Map<string, number>();
  const meshTrisByMeshIdx = new Map<number, { standard: number; economy: number }>();
  const appendedChunks: ChunkEntry[] = [];
  let minB: [number, number, number] = [...origManifest.bounds.min];
  let maxB: [number, number, number] = [...origManifest.bounds.max];

  for (const chunkSpec of chunkMeta) {
    const chunkMeshStart = nextMeshIdx;
    const stdEntries: { meshIndex: number; mesh: MeshData }[] = [];
    const ecoEntries: { meshIndex: number; mesh: MeshData }[] = [];

    for (const mSpec of chunkSpec.specs) {
      const doc = loadedDocs.get(mSpec.sourceKey)!;
      const srcSpec = SOURCES[mSpec.sourceKey]!;
      const node = doc.getRoot().listNodes().find((n) => n.getName() === mSpec.nodeName && n.getMesh());
      if (!node || !node.getMesh()) throw new Error(`Missing node ${mSpec.nodeName} in ${srcSpec.file}`);
      const matIdx = materialIndexByKey.get(mSpec.materialKey);
      if (matIdx === undefined) throw new Error(`Unknown material ${mSpec.materialKey}`);

      const prims = node.getMesh()!.listPrimitives();
      const posArr: number[] = [];
      const nrmArr: number[] = [];
      const idxArr: number[] = [];
      const matrix = node.getWorldMatrix();
      let hasAllNormals = true;
      let vBase = 0;

      for (const prim of prims) {
        const pAcc = prim.getAttribute('POSITION');
        if (!pAcc) continue;
        const nAcc = prim.getAttribute('NORMAL');
        if (!nAcc) hasAllNormals = false;
        const vCount = pAcc.getCount();
        const pTmp = [0, 0, 0];
        const nTmp = [0, 1, 0];
        for (let v = 0; v < vCount; v++) {
          pAcc.getElement(v, pTmp);
          const wp = transformMat4Point(matrix, pTmp[0]!, pTmp[1]!, pTmp[2]!);
          posArr.push(
            wp[0] * srcSpec.scale + srcSpec.offset[0],
            wp[1] * srcSpec.scale + srcSpec.offset[1],
            wp[2] * srcSpec.scale + srcSpec.offset[2],
          );
          if (nAcc) {
            nAcc.getElement(v, nTmp);
            const wn = transformMat4Dir(matrix, nTmp[0]!, nTmp[1]!, nTmp[2]!);
            nrmArr.push(wn[0], wn[1], wn[2]);
          }
        }
        const iAcc = prim.getIndices();
        if (iAcc) {
          for (let i = 0; i < iAcc.getCount(); i++) idxArr.push(iAcc.getScalar(i) + vBase);
        } else {
          for (let i = 0; i < vCount; i++) idxArr.push(vBase + i);
        }
        vBase += vCount;
      }

      const welded = buildMeshData(
        Float32Array.from(posArr),
        hasAllNormals ? Float32Array.from(nrmArr) : null,
        Uint32Array.from(idxArr),
        matIdx,
      );

      const rawTris = triangleCount(welded);
      const stdOpts = mSpec.highRes
        ? { maxError: 0.0005, maxRelativeError: 0.008, ratio: 0.16, keepBelow: 2500, minTriangles: 200 }
        : { maxError: 0.0002, maxRelativeError: 0.004, ratio: 0.55, keepBelow: 1200, minTriangles: 100 };
      const stdRes = simplify(welded, stdOpts);
      const ecoOpts = { maxError: 0.0012, maxRelativeError: 0.025, ratio: 0.25, keepBelow: 350, minTriangles: 60 };
      const ecoRes = simplify(stdRes.mesh, ecoOpts);

      const stdTris = triangleCount(stdRes.mesh);
      const ecoTris = triangleCount(ecoRes.mesh);
      if (stdTris === 0 || ecoTris === 0 || ecoTris > stdTris) {
        throw new Error(`Invalid simplification for ${mSpec.id}: raw=${rawTris}, std=${stdTris}, eco=${ecoTris}`);
      }

      const mb = bounds(stdRes.mesh.positions);
      minB = [Math.min(minB[0], mb.min[0]), Math.min(minB[1], mb.min[1]), Math.min(minB[2], mb.min[2])];
      maxB = [Math.max(maxB[0], mb.max[0]), Math.max(maxB[1], mb.max[1]), Math.max(maxB[2], mb.max[2])];

      const meshIndex = nextMeshIdx++;
      meshIdxByStructureId.set(mSpec.id, meshIndex);
      meshTrisByMeshIdx.set(meshIndex, { standard: stdTris, economy: ecoTris });
      stdEntries.push({ meshIndex, mesh: stdRes.mesh });
      ecoEntries.push({ meshIndex, mesh: ecoRes.mesh });
      console.log(`  ${mSpec.id.padEnd(46)} raw=${String(rawTris).padStart(6)} -> std=${String(stdTris).padStart(6)}, eco=${String(ecoTris).padStart(5)}`);
    }

    for (const sc of chunkSpec.sculpted) {
      const stdTris = triangleCount(sc.standard);
      const ecoTris = triangleCount(sc.economy);
      if (stdTris === 0 || ecoTris === 0 || ecoTris > stdTris) {
        throw new Error(`Invalid sculpted geometry for ${sc.id}: std=${stdTris}, eco=${ecoTris}`);
      }
      const mb = bounds(sc.standard.positions);
      minB = [Math.min(minB[0], mb.min[0]), Math.min(minB[1], mb.min[1]), Math.min(minB[2], mb.min[2])];
      maxB = [Math.max(maxB[0], mb.max[0]), Math.max(maxB[1], mb.max[1]), Math.max(maxB[2], mb.max[2])];

      const meshIndex = nextMeshIdx++;
      meshIdxByStructureId.set(sc.id, meshIndex);
      meshTrisByMeshIdx.set(meshIndex, { standard: stdTris, economy: ecoTris });
      stdEntries.push({ meshIndex, mesh: sc.standard });
      ecoEntries.push({ meshIndex, mesh: sc.economy });
      console.log(`  ${sc.id.padEnd(46)} sculpted std=${String(stdTris).padStart(6)}, eco=${String(ecoTris).padStart(5)}`);
    }

    const totalMeshesInChunk = chunkSpec.specs.length + chunkSpec.sculpted.length;
    const fileRefs = {} as ChunkEntry['files'];
    const slug = chunkSpec.id.slice(chunkSpec.system.length + 1);
    for (const quality of ['standard', 'economy'] as const) {
      const entries = quality === 'standard' ? stdEntries : ecoEntries;
      const written = await writeChunkGlb(chunkSpec.id, entries, {
        chunk: chunkSpec.id,
        meshStart: chunkMeshStart,
        meshCount: totalMeshesInChunk,
        quality,
      });
      const relPath = `${quality}/${chunkSpec.system}/${slug}.glb`;
      const buf = writeBytes(join(RELEASE_DIR, relPath), written.bytes);
      fileRefs[quality] = {
        path: relPath,
        bytes: buf.byteLength,
        sha256: sha256(buf),
        triangles: written.triangles,
        vertices: written.vertices,
      };
    }

    appendedChunks.push({
      id: chunkSpec.id,
      system: chunkSpec.system,
      meshStart: chunkMeshStart,
      meshCount: totalMeshesInChunk,
      priority: chunkSpec.priority,
      files: fileRefs,
    });
  }

  const femaleStructures: StructureEntry[] = [
    ...GROUPS.map((g): StructureEntry => ({
      id: g.id,
      parent: g.parent,
      system: g.system,
      kind: 'group',
      ...(g.side ? { side: g.side } : {}),
      ...(g.optional ? { optional: true } : {}),
      review: { status: 'unreviewed' },
    })),
    ...MESHES.map((m): StructureEntry => ({
      id: m.id,
      parent: m.parent,
      system: m.system,
      kind: 'structure',
      ...(m.side ? { side: m.side } : {}),
      ...(m.system === 'cardiovascular' || m.system === 'muscular' ? { optional: true } : {}),
      meshes: [meshIdxByStructureId.get(m.id)!],
      asset: ASSET_ID,
      review: { status: 'unreviewed' },
      source: { object: `${SOURCES[m.sourceKey]!.file}#${m.nodeName}` },
    })),
    ...allSculpted.map((sc): StructureEntry => ({
      id: sc.id,
      parent: sc.parent,
      system: sc.system,
      kind: 'structure',
      ...(sc.side ? { side: sc.side } : {}),
      ...(sc.system === 'regions' || sc.system === 'cardiovascular' || sc.system === 'muscular' || sc.id === 'visceral.female_urethra' ? { optional: true } : {}),
      meshes: [meshIdxByStructureId.get(sc.id)!],
      asset: SCULPT_ASSET_ID,
      review: { status: 'unreviewed' },
      source: { object: sc.sourceObject },
    })),
  ];

  const hraFemaleAsset: AssetEntry = {
    id: ASSET_ID,
    title: '3D Reference Organs: Uterus v1.2, Ovaries v1.3, Fallopian Tubes v1.2, Urinary Bladder Female v1.2, Pelvis Female v1.3, Mammary Glands v1.1, Uterine Vessels v1.3 (Human Reference Atlas)',
    authors: ['Kristen Browne', 'Heidi Schlehlein', 'Human Reference Atlas, HuBMAP'],
    source: {
      name: 'HRA 3D Reference Object Library (Visible Human Female): uterus-female v1.2, ovary-female-left/right v1.3, fallopian-tube-female-left/right v1.2, urinary-bladder-female v1.2, pelvis-female v1.3, mammary-gland-female-left/right v1.1, blood-vasculature-female v1.3 (uterine arteries & veins)',
      url: 'https://humanatlas.io/3d-reference-library',
      version: 'uterus v1.2, ovary v1.3, fallopian-tube v1.2, urinary-bladder-female v1.2, pelvis-female v1.3, mammary-gland v1.1, blood-vasculature-female v1.3',
      date: '2024-06-15',
    },
    license: {
      id: 'CC-BY-4.0',
      name: 'Creative Commons Attribution 4.0 International',
      url: 'https://creativecommons.org/licenses/by/4.0/',
    },
    changes: 'Uniformly scaled and translated without rotation onto the atlas body coordinate frame (+Y up, +Z anterior, metres): pelvic organs, uterine vessels, and female pelvis fitted to the sacrum and pelvic girdle (scale 0.85); mammary glands fitted symmetrically to the mammary regions and pectoral fascia (scale 0.90); vertices welded across UV seams, smooth normals recomputed, palette materials assigned, and geometry simplified into standard and economy GLB chunks.',
    attribution: 'Browne K., Schlehlein H., Human Reference Atlas (HuBMAP) 3D Reference Organs (Visible Human Female: Uterus v1.2, Ovary L/R v1.3, Fallopian Tube L/R v1.2, Urinary Bladder Female v1.2, Pelvis Female v1.3, Mammary Gland L/R v1.1, Blood Vasculature Female v1.3), https://humanatlas.io/3d-reference-library, CC BY 4.0. Adapted for Svitylo 3D Anatomy Atlas.',
    permissionBasis: 'The HRA 3D Reference Object Library publishes all Visible Human Female reference organs under CC BY 4.0, permitting commercial use and adaptation with attribution.',
    commercialUse: 'allowed',
    audit: { status: 'pending' },
    included: true,
  };

  const svityloFemaleAsset: AssetEntry = {
    id: SCULPT_ASSET_ID,
    title: 'Female Surface Silhouette, External Genitalia (Vulva), Clitoris, Glands, Uterine Ligaments, Pelvic Vessels & Perineal Musculature (Svitylo 3D Anatomy Atlas, adapted from Z-Anatomy BodyParts3D)',
    authors: ['authorOd', 'Z-Anatomy contributors', 'BodyParts3D (DBCLS)'],
    source: {
      name: 'Svitylo 3D Anatomy Atlas & Z-Anatomy BodyParts3D female morphological adaptation',
      url: 'https://www.z-anatomy.com/',
      version: '1.2.0',
      date: '2026-12-18',
    },
    license: {
      id: 'CC-BY-SA-4.0',
      name: 'Creative Commons Attribution-ShareAlike 4.0 International',
      url: 'https://creativecommons.org/licenses/by-sa/4.0/',
    },
    changes: 'Adapted surface regions of neck, thorax, breasts, abdomen, hips, glutes, and thighs to female pelvic and mammary contours, replaced external perineal cap seamlessly along shared loop with vulvar perineum & feminine pubic hair, and generated anatomically anchored vagina, female urethra, mons pubis, labia majora/minora, sub-parted clitoris (glans, prepuce, body, crura), vestibular bulbs, Bartholin & Skene glands, uterine/ovarian ligaments, ovarian/vaginal/clitoral vessels, and female pelvic floor & perineal muscles.',
    attribution: 'Female surface morphology adapted from Z-Anatomy / BodyParts3D (DBCLS, CC BY-SA 4.0); female pelvic urogenital, ligamentous, vascular, and perineal structures modelled for Svitylo 3D Anatomy Atlas.',
    permissionBasis: 'Adapted under CC BY-SA 4.0 (Z-Anatomy / BodyParts3D) permitting commercial use and derivative works with attribution and ShareAlike.',
    commercialUse: 'allowed',
    audit: { status: 'pending' },
    included: true,
  };

  // Update dictionaries (en, es, la, uk).
  const nameSources: Record<Lang, Map<string, NamesTuple>> = {
    en: new Map(),
    es: new Map(),
    la: new Map(),
    uk: new Map(),
  };
  for (const item of [...GROUPS, ...MESHES, ...allSculpted]) {
    for (const lang of ['en', 'es', 'la', 'uk'] as const) nameSources[lang].set(item.id, item.names);
  }

  const newDictRefs: Manifest['dictionaries'] = {};
  for (const lang of origManifest.languages) {
    const dictPath = join(RELEASE_DIR, `names/${lang}.json`);
    const dict = JSON.parse(readFileSync(dictPath, 'utf8')) as Dictionary;
    // Remove previous additions if any
    for (const id of newStructureIds) {
      delete dict.entries[id];
    }
    dict.missing = dict.missing.filter((id) => !newStructureIds.has(id));

    for (const id of newStructureIds) {
      const tuple = nameSources[lang].get(id)!;
      const val = tuple[lang];
      if (!val) {
        dict.missing.push(id);
        continue;
      }
      const entry: DictionaryEntry =
        lang === 'en'
          ? { name: val, status: 'unreviewed', origin: 'editorial', source: 'HRA (CC BY 4.0), Z-Anatomy (CC BY-SA 4.0) & Terminologia Anatomica 2' }
          : lang === 'es'
            ? { name: val, status: 'unreviewed', origin: 'editorial', source: 'Traducción al español basada en HRA, Z-Anatomy y Terminología Anatómica' }
            : lang === 'la'
              ? { name: val, status: 'unreviewed', origin: 'editorial', source: 'Terminologia Anatomica 2 (editorial)' }
              : { name: val, status: 'unreviewed', origin: 'draft', source: 'Atlas Ukrainian drafts (female integration)' };
      dict.entries[id] = entry;
    }

    const buf = writeJson(dictPath, dict, true);
    newDictRefs[lang] = { path: `names/${lang}.json`, bytes: buf.byteLength, sha256: sha256(buf) };
  }

  // Update reports/coverage.json + reports/COVERAGE.md + ATTRIBUTION.md + LICENSES.md
  const coveragePath = join(RELEASE_DIR, 'reports/coverage.json');
  const coverage = JSON.parse(readFileSync(coveragePath, 'utf8')) as any;
  const allStructures = [...baseStructures, ...femaleStructures];
  const allChunks = [...baseChunks, ...appendedChunks];
  const allAssets = [...baseAssets, hraFemaleAsset, svityloFemaleAsset];

  // Add added chunk triangles on top of base systems.
  const addedTrisBySys = new Map<string, { standard: number; economy: number; structs: number; geom: number }>();
  for (const s of femaleStructures) {
    const cur = addedTrisBySys.get(s.system) ?? { standard: 0, economy: 0, structs: 0, geom: 0 };
    cur.structs++;
    if (s.meshes?.length) {
      cur.geom++;
      const t = meshTrisByMeshIdx.get(s.meshes[0]!);
      if (t) {
        cur.standard += t.standard;
        cur.economy += t.economy;
      }
    }
    addedTrisBySys.set(s.system, cur);
  }

  // Recompute per-system & total counts from coverage baseline if needed, or simpler: read actual chunk refs!
  const chunkStdTrisBySys = new Map<string, number>();
  const chunkEcoTrisBySys = new Map<string, number>();
  let totalStdBytes = 0;
  let totalEcoBytes = 0;
  let totalStdTris = 0;
  let totalEcoTris = 0;
  for (const c of allChunks) {
    chunkStdTrisBySys.set(c.system, (chunkStdTrisBySys.get(c.system) ?? 0) + c.files.standard.triangles);
    chunkEcoTrisBySys.set(c.system, (chunkEcoTrisBySys.get(c.system) ?? 0) + c.files.economy.triangles);
    totalStdTris += c.files.standard.triangles;
    totalEcoTris += c.files.economy.triangles;
    totalStdBytes += c.files.standard.bytes;
    totalEcoBytes += c.files.economy.bytes;
  }

  coverage.systems = origManifest.systems.map((sys) => {
    const list = allStructures.filter((s) => s.system === sys.id);
    return {
      id: sys.id,
      structures: list.length,
      withGeometry: list.filter((s) => (s.meshes?.length ?? 0) > 0).length,
      gaps: list.filter((s) => s.gap).length,
      trianglesStandard: chunkStdTrisBySys.get(sys.id) ?? 0,
      trianglesEconomy: chunkEcoTrisBySys.get(sys.id) ?? 0,
    };
  });

  let metadataBytes = 0;
  for (const ref of Object.values(newDictRefs)) if (ref) metadataBytes += ref.bytes;

  // Prepare attribution & licenses text.
  const attrLines = [`# Attribution — ${origManifest.model} ${origManifest.version}`, ''];
  attrLines.push('This data release contains material from the following sources. Their licences are kept; the atlas code licence does not apply to them.', '');
  for (const a of allAssets.filter((x) => x.included)) {
    attrLines.push(`## ${a.title}`, '', a.attribution, '', `- Licence: [${a.license.name}](${a.license.url})`, `- Source: [${a.source.name}](${a.source.url}), ${a.source.version}`, `- Changes: ${a.changes}`, `- Licence audit: ${a.audit.status}`, '');
  }
  const attrBuf = writeBytes(join(RELEASE_DIR, 'ATTRIBUTION.md'), `${attrLines.join('\n')}\n`);

  const licLines = ['# Licences of the data', '', '| Asset | Licence | Commercial use | Included | Audit |', '| --- | --- | --- | --- | --- |'];
  for (const a of allAssets) {
    licLines.push(`| ${a.title} | [${a.license.id}](${a.license.url}) | ${a.commercialUse} | ${a.included ? 'yes' : 'no'} | ${a.audit.status} |`);
  }
  licLines.push('', 'Full licence texts are published at the linked URLs. Assets with non-commercial or unverified terms are never included in the standard data set.', '');
  const licBuf = writeBytes(join(RELEASE_DIR, 'LICENSES.md'), `${licLines.join('\n')}\n`);

  // Update coverage.names from dicts
  for (const lang of origManifest.languages) {
    const dict = JSON.parse(readFileSync(join(RELEASE_DIR, `names/${lang}.json`), 'utf8')) as Dictionary;
    const vals = Object.values(dict.entries);
    const machine = vals.filter((e) => e.origin === 'draft' && e.source?.includes('machine-assisted')).length;
    coverage.names[lang] = {
      present: vals.length,
      reviewed: vals.filter((e) => e.status === 'reviewed').length,
      drafts: vals.filter((e) => e.origin === 'draft').length,
      machine,
      missing: dict.missing.length,
    };
  }

  // Approximate provisional manifest size + write coverage.json
  coverage.totals = {
    structures: allStructures.length,
    withGeometry: allStructures.filter((s) => (s.meshes?.length ?? 0) > 0).length,
    gaps: allStructures.filter((s) => s.gap).length,
    groupsWithoutGeometry: 0,
    chunks: allChunks.length,
    triangles: { standard: totalStdTris, economy: totalEcoTris },
    bytes: { standard: totalStdBytes, economy: totalEcoBytes, metadata: metadataBytes },
  };
  coverage.review = {
    anatomyReviewed: allStructures.filter((s) => s.review.status === 'reviewed').length,
    anatomyUnreviewed: allStructures.filter((s) => s.review.status === 'unreviewed').length,
    needsCorrection: allStructures.filter((s) => s.review.status === 'needs-correction').length,
  };

  const covBuf = writeJson(coveragePath, coverage);

  const mdLines: string[] = [];
  mdLines.push(`# Coverage report — ${origManifest.model} ${origManifest.version} (${origManifest.channel})`, '');
  mdLines.push('The dataset is a general-coverage adult model with male anatomy default and optional CC-BY-4.0 Human Reference Atlas female anatomy (pelvis, urinary bladder, uterus, ovaries, uterine tubes, mammary glands).', '');
  mdLines.push('## Systems', '', '| System | Structures | With geometry | Gaps | Triangles (standard) | Triangles (economy) |', '| --- | ---: | ---: | ---: | ---: | ---: |');
  for (const s of coverage.systems) {
    mdLines.push(`| ${s.id} | ${s.structures} | ${s.withGeometry} | ${s.gaps} | ${s.trianglesStandard.toLocaleString('en')} | ${s.trianglesEconomy.toLocaleString('en')} |`);
  }
  mdLines.push('', '## Totals', '');
  mdLines.push(`- Structures: ${coverage.totals.structures} (with geometry: ${coverage.totals.withGeometry}, declared gaps: ${coverage.totals.gaps})`);
  mdLines.push(`- Chunks: ${coverage.totals.chunks}`);
  mdLines.push(`- Triangles: standard ${coverage.totals.triangles.standard.toLocaleString('en')}, economy ${coverage.totals.triangles.economy.toLocaleString('en')}`);
  writeBytes(join(RELEASE_DIR, 'reports/COVERAGE.md'), `${mdLines.join('\n')}\n`);

  const newManifestBody: Omit<Manifest, 'contentHash'> = {
    schemaVersion: origManifest.schemaVersion,
    model: origManifest.model,
    version: origManifest.version,
    channel: origManifest.channel,
    title: origManifest.title,
    generatedAt: origManifest.generatedAt,
    generator: origManifest.generator,
    coordinates: origManifest.coordinates,
    bounds: { min: minB.map(round6) as [number, number, number], max: maxB.map(round6) as [number, number, number] },
    ...(origManifest.source ? { source: origManifest.source } : {}),
    languages: origManifest.languages,
    dictionaries: newDictRefs,
    systems: origManifest.systems,
    structures: allStructures,
    meshCount: nextMeshIdx,
    chunks: allChunks,
    materials,
    aliases: origManifest.aliases,
    issues: origManifest.issues,
    assets: allAssets,
    notices: origManifest.notices,
    reports: {
      coverage: { path: 'reports/coverage.json', bytes: covBuf.byteLength, sha256: sha256(covBuf) },
      attribution: { path: 'ATTRIBUTION.md', bytes: attrBuf.byteLength, sha256: sha256(attrBuf) },
      licenses: { path: 'LICENSES.md', bytes: licBuf.byteLength, sha256: sha256(licBuf) },
    },
  };

  const manifest: Manifest = { ...newManifestBody, contentHash: sha256(canonicalJson(newManifestBody)) };
  const checked = ManifestSchema.safeParse(manifest);
  if (!checked.success) {
    throw new Error(`Invalid manifest:\n${checked.error.issues.map((i) => `- ${i.path.join('.')}: ${i.message}`).join('\n')}`);
  }
  writeJson(manifestPath, manifest, true);

  // Recompute SHA256SUMS over all files in release directory.
  const allFiles = listFiles(RELEASE_DIR).filter((f) => f !== 'SHA256SUMS');
  const sums = allFiles.map((f) => `${sha256(readFileSync(join(RELEASE_DIR, f)))}  ${f}`).join('\n') + '\n';
  writeBytes(join(RELEASE_DIR, 'SHA256SUMS'), sums);

  console.log(`\nDone! Added ${femaleStructures.length} structures (${MESHES.length} meshes) in ${appendedChunks.length} chunks.`);
  console.log(`Total structures: ${manifest.structures.length}, meshCount: ${manifest.meshCount}, chunks: ${manifest.chunks.length}`);
  console.log(`Bounds: min=${JSON.stringify(manifest.bounds.min)} max=${JSON.stringify(manifest.bounds.max)}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
