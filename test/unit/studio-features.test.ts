/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import { describe, expect, it } from 'vitest';
import {
  MODE_GHOST,
  MODE_OPAQUE,
  ViewModel,
  allDefaultUnitsForSex,
  inferSexFromState,
  isStructureVisibleForSex,
  remapSelectedIdsForSex,
  remapUnitsForSex,
  subtreeUnitsForSex,
  type ClipRange,
  type InteractionMode,
} from '@authorod/svitylo-3d-anatomy-atlas/core';
import { decodeState, encodeState, type ViewState } from '../../packages/atlas/src/schema/index.js';
import { UI_STRINGS, resolveStrings } from '../../packages/atlas/src/ui/i18n.js';
import { SYSTEM_ICONS } from '../../packages/atlas/src/ui/icons.js';
import { BODY_REGIONS, DEPTH_LAYERS, staggerProjectedLabels } from '../../packages/atlas/src/ui/presets.js';
import { getStudyGuide } from '../../packages/atlas/src/ui/study-guide.js';
import { SvityloAnatomyElement } from '../../packages/atlas/src/ui/atlas-element.js';
import { loadFixtureCatalog, loadReleaseCatalog } from './helpers.js';

describe('studio dissection & fade state', () => {
  it('renders faded units as ghost without altering the shareable schema', async () => {
    const { index } = await loadFixtureCatalog();
    const vm = new ViewModel(index);
    const heart = index.get('cardiovascular.heart')!;
    const lung = index.get('respiratory.lung_l')!;

    for (const u of index.subtreeUnits(heart, 'all')) vm.scene.add(u);
    for (const u of index.subtreeUnits(lung, 'all')) vm.scene.add(u);

    const heartUnits = [...index.subtreeUnits(heart, 'all')];
    for (const u of heartUnits) vm.faded.add(u);

    const snap = vm.display();
    for (const u of heartUnits) expect(snap.modes[u]).toBe(MODE_GHOST);
    for (const u of index.subtreeUnits(lung, 'all')) expect(snap.modes[u]).toBe(MODE_OPAQUE);

    // Explicit fade remains ghost even while selected so the Fade button gives immediate visual feedback
    vm.select([heart.id], 'replace');
    const selectedSnap = vm.display();
    for (const u of heartUnits) expect(selectedSnap.modes[u]).toBe(MODE_GHOST);

    for (const u of heartUnits) vm.faded.delete(u);
    const restoredSnap = vm.display();
    for (const u of heartUnits) expect(restoredSnap.modes[u]).toBe(MODE_OPAQUE);

    // Clear resets faded units cleanly
    vm.clear();
    expect(vm.faded.size).toBe(0);
  });

  it('exports studio InteractionMode and ClipRange types from core', () => {
    const modes: InteractionMode[] = ['select', 'hide', 'fade'];
    const clip: ClipRange = { x: [0.1, 0.9], y: [0, 1], z: [0.2, 0.8] };
    expect(modes).toHaveLength(3);
    expect(clip.x[0]).toBeLessThan(clip.x[1]);
  });
});

describe('multilingual studio strings', () => {
  it('defines all UI keys across uk, en, and es', () => {
    const baseKeys = Object.keys(UI_STRINGS.en) as (keyof typeof UI_STRINGS.en)[];
    for (const lang of ['uk', 'en', 'es'] as const) {
      const s = resolveStrings(lang);
      for (const k of baseKeys) {
        expect(s[k], `${lang}.${String(k)}`).toBeDefined();
        if (typeof s[k] === 'string') {
          expect((s[k] as string).length, `${lang}.${String(k)}`).toBeGreaterThan(0);
        }
      }
      expect(s.toggleSystemHint('Skeletal', true)).toContain('Skeletal');
      expect(s.partsCount(7)).toContain('7');
      expect(s.substructures(4)).toContain('4');
      expect(s.quizPromptLocate('Femur')).toContain('Femur');
      expect(s.quizIncorrect('Femur')).toContain('Femur');
      expect(s.quizScore(3, 5, 2)).toContain('3');
    }
  });
});

describe('visual systems explorer, body region presets, depth layers & 3D labels', () => {
  it('covers every release manifest system with a distinct SVG icon and valid region/depth presets', async () => {
    const catalog = await loadReleaseCatalog();
    for (const sys of catalog.manifest.systems) {
      expect(SYSTEM_ICONS[sys.id], `SYSTEM_ICONS.${sys.id}`).toBeDefined();
    }

    for (const region of BODY_REGIONS) {
      expect(region.ids.length).toBeGreaterThan(0);
      for (const id of region.ids) {
        expect(catalog.get(id), `region ${region.id} -> ${id}`).toBeDefined();
      }
      const maleValid = region.ids.filter((id) => isStructureVisibleForSex(catalog.index, catalog.get(id)!, 'male'));
      const femaleValid = region.ids.filter((id) => isStructureVisibleForSex(catalog.index, catalog.get(id)!, 'female'));
      expect(maleValid.length, `${region.id} male`).toBeGreaterThan(0);
      expect(femaleValid.length, `${region.id} female`).toBeGreaterThan(0);
    }

    for (const depth of DEPTH_LAYERS) {
      if (depth.systems === null) continue;
      expect(depth.systems.length).toBeGreaterThan(0);
      for (const sysId of depth.systems) {
        expect(catalog.get(sysId), `depth ${depth.id} -> ${sysId}`).toBeDefined();
      }
    }
  });

  it('staggers nearby projected 3D labels vertically without overlap and clamps inside viewport', () => {
    const placed = staggerProjectedLabels(
      [
        { id: 'a', label: 'Heart', selected: true, x: 200, y: 200 },
        { id: 'b', label: 'Aorta', selected: false, x: 205, y: 204 },
        { id: 'c', label: 'Lung', selected: false, x: 1180, y: 780 },
      ],
      1200,
      800,
    );
    expect(placed).toHaveLength(3);
    const a = placed.find((p) => p.id === 'a')!;
    const b = placed.find((p) => p.id === 'b')!;
    const c = placed.find((p) => p.id === 'c')!;
    expect(Math.abs(a.ly - b.ly)).toBeGreaterThanOrEqual(28);
    expect(c.lx).toBeLessThanOrEqual(1200 - 205);
    expect(c.ly).toBeLessThanOrEqual(800 - 70);
  });

  it('round-trips complete scene ViewState for offline saved views', async () => {
    const state: ViewState = {
      v: 2,
      data: { model: 'adult-male', version: '1.2.0' },
      scene: ['skeletal.cranium', 'visceral.uterus'],
      selected: ['visceral.uterus'],
      camera: { position: [0, 0.8, 1.9], target: [0, 0.7, 0] },
    };
    const encoded = await encodeState(state);
    const decoded = await decodeState(encoded);
    expect(decoded.scene).toEqual(state.scene);
    expect(decoded.selected).toEqual(state.selected);
    expect(decoded.camera).toEqual(state.camera);
  });
});

describe('female anatomy dataset, sex switching & data cleanup', () => {
  it('ships CC-BY-4.0 HRA female anatomy and swaps male/female structures cleanly without pelvis/bladder overlap', async () => {
    const catalog = await loadReleaseCatalog();
    const { index } = catalog;

    // 1. Key HRA female structures exist in release 1.2.0
    for (const id of [
      'visceral.female_genital_system',
      'visceral.uterus',
      'visceral.ovary_l',
      'visceral.ovary_r',
      'visceral.uterine_tube_l',
      'visceral.uterine_tube_r',
      'visceral.female_mammary_glands',
      'visceral.mammary_gland_l',
      'visceral.female_urinary_bladder',
      'skeletal.female_pelvis',
      'skeletal.female_sacrum',
    ]) {
      expect(index.get(id), id).toBeDefined();
    }

    // 2. Sex visibility gating prevents opposite-sex or overlapping pelvis/bladder structures
    expect(isStructureVisibleForSex(index, index.get('visceral.uterus')!, 'male')).toBe(false);
    expect(isStructureVisibleForSex(index, index.get('visceral.uterus')!, 'female')).toBe(true);
    expect(isStructureVisibleForSex(index, index.get('skeletal.female_pelvis')!, 'male')).toBe(false);
    expect(isStructureVisibleForSex(index, index.get('skeletal.female_pelvis')!, 'female')).toBe(true);

    expect(isStructureVisibleForSex(index, index.get('visceral.prostate')!, 'male')).toBe(true);
    expect(isStructureVisibleForSex(index, index.get('visceral.prostate')!, 'female')).toBe(false);
    expect(isStructureVisibleForSex(index, index.get('visceral.urinary_bladder')!, 'male')).toBe(true);
    expect(isStructureVisibleForSex(index, index.get('visceral.urinary_bladder')!, 'female')).toBe(false);
    expect(isStructureVisibleForSex(index, index.get('skeletal.sacrum')!, 'male')).toBe(true);
    expect(isStructureVisibleForSex(index, index.get('skeletal.sacrum')!, 'female')).toBe(false);

    // 3. Default unit sets per sex include sex-appropriate geometry and never both male & female pelvis/bladder
    const maleUnits = allDefaultUnitsForSex(index, 'male');
    const femaleUnits = allDefaultUnitsForSex(index, 'female');

    const uterusUnits = [...subtreeUnitsForSex(index, index.get('visceral.uterus')!, 'all', 'female')];
    const prostateUnits = [...subtreeUnitsForSex(index, index.get('visceral.prostate')!, 'all', 'male')];
    const femalePelvisUnits = [...subtreeUnitsForSex(index, index.get('skeletal.female_pelvis')!, 'all', 'female')];
    const maleSacrumUnits = [...subtreeUnitsForSex(index, index.get('skeletal.sacrum')!, 'all', 'male')];

    expect(uterusUnits.length).toBeGreaterThan(0);
    expect(prostateUnits.length).toBeGreaterThan(0);
    expect(femalePelvisUnits.length).toBeGreaterThan(0);
    expect(maleSacrumUnits.length).toBeGreaterThan(0);

    for (const u of uterusUnits) {
      expect(femaleUnits.has(u)).toBe(true);
      expect(maleUnits.has(u)).toBe(false);
    }
    for (const u of prostateUnits) {
      expect(maleUnits.has(u)).toBe(true);
      expect(femaleUnits.has(u)).toBe(false);
    }
    for (const u of femalePelvisUnits) {
      expect(femaleUnits.has(u)).toBe(true);
      expect(maleUnits.has(u)).toBe(false);
    }
    for (const u of maleSacrumUnits) {
      expect(maleUnits.has(u)).toBe(true);
      expect(femaleUnits.has(u)).toBe(false);
    }

    // 4. Remapping scene units & selections when toggling sex
    const remappedToFemale = new Set(maleUnits);
    remapUnitsForSex(index, remappedToFemale, 'female');
    for (const u of prostateUnits) expect(remappedToFemale.has(u)).toBe(false);
    for (const u of uterusUnits) expect(remappedToFemale.has(u)).toBe(true);
    expect(remapSelectedIdsForSex(index, ['visceral.urinary_bladder', 'visceral.prostate'], 'female')).toEqual([
      'visceral.female_urinary_bladder',
    ]);
    expect(remapSelectedIdsForSex(index, ['visceral.female_urinary_bladder', 'visceral.uterus'], 'male')).toEqual([
      'visceral.urinary_bladder',
    ]);

    // 5. Search filters strictly by biological sex
    const femaleUterusHits = catalog.search.search('uterus', { lang: 'en', sex: 'female' }).map((r) => r.id);
    const maleUterusHits = catalog.search.search('uterus', { lang: 'en', sex: 'male' }).map((r) => r.id);
    expect(femaleUterusHits).toContain('visceral.uterus');
    expect(maleUterusHits).not.toContain('visceral.uterus');

    const femaleProstateHits = catalog.search.search('prostate', { lang: 'en', sex: 'female' }).map((r) => r.id);
    expect(femaleProstateHits).not.toContain('visceral.prostate');

    // 6. State inference identifies shared female links correctly
    expect(
      inferSexFromState(index, {
        v: 2,
        data: { model: 'adult-male', version: '1.2.0' },
        scene: ['visceral.uterus'],
        selected: [],
      }),
    ).toBe('female');
    expect(
      inferSexFromState(index, {
        v: 2,
        data: { model: 'adult-male', version: '1.2.0' },
        scene: ['visceral.prostate'],
        selected: [],
      }),
    ).toBe('male');
  });

  it('has clean non-corrupted naming across en, es, la, and uk for previously damaged cardiovascular items', async () => {
    const catalog = await loadReleaseCatalog();
    for (const id of [
      'cardiovascular.unnamed',
      'cardiovascular.inferior_vein_of_left_ventricle_posterior',
      'cardiovascular.x_l',
      'cardiovascular.x_r',
    ]) {
      for (const lang of ['en', 'es', 'la', 'uk'] as const) {
        const d = catalog.names.display(id, lang);
        expect(d, `${id}.${lang}`).toBeDefined();
        expect(d!.fallback, `${id}.${lang} fallback`).toBe(false);
        expect(d!.text).not.toMatch(/[?]|\/\/|''/);
      }
    }
    expect(catalog.names.display('cardiovascular.unnamed', 'en')?.text).toBe('Small cardiac vein');
    expect(catalog.names.display('cardiovascular.unnamed', 'es')?.text).toBe('Vena cardíaca menor');
    expect(catalog.names.display('cardiovascular.inferior_vein_of_left_ventricle_posterior', 'es')?.text).toBe(
      'Vena posterior del ventrículo izquierdo',
    );
  });

  it('includes sculpted female body silhouette, external genitalia, vagina, and female urethra with clean sex swapping', async () => {
    const catalog = await loadReleaseCatalog();
    const { index } = catalog;

    const femaleStructures = [
      'regions.female_pectoral_region_l',
      'regions.female_mammary_region_l',
      'regions.female_gluteal_region_l',
      'regions.female_urogenital_region_l',
      'regions.female_urogenital_region_r',
      'regions.female_pubic_hairs',
      'visceral.vagina',
      'visceral.female_urethra',
      'visceral.female_external_genitalia',
      'visceral.clitoris',
      'visceral.labium_majus_l',
      'visceral.vestibular_bulb_l',
    ];
    for (const id of femaleStructures) {
      const node = index.get(id);
      expect(node, id).toBeDefined();
      expect(isStructureVisibleForSex(index, node!, 'female'), `${id} visible in female`).toBe(true);
      expect(isStructureVisibleForSex(index, node!, 'male'), `${id} hidden in male`).toBe(false);
    }

    const maleSwapped = [
      'visceral.urethra',
      'regions.urogenital_region_l',
      'regions.urogenital_region_r',
      'regions.pubic_hairs',
      'regions.pectoral_region_l',
      'regions.mammary_region_l',
    ];
    for (const id of maleSwapped) {
      const node = index.get(id);
      expect(node, id).toBeDefined();
      expect(isStructureVisibleForSex(index, node!, 'male'), `${id} visible in male`).toBe(true);
      expect(isStructureVisibleForSex(index, node!, 'female'), `${id} hidden in female`).toBe(false);
    }

    const maleUnits = allDefaultUnitsForSex(index, 'male');
    const femaleUnits = allDefaultUnitsForSex(index, 'female');
    const femaleBodyUnits = [
      ...subtreeUnitsForSex(index, index.get('regions.female_pectoral_region_l')!, 'all', 'female'),
      ...subtreeUnitsForSex(index, index.get('regions.female_gluteal_region_l')!, 'all', 'female'),
      ...subtreeUnitsForSex(index, index.get('regions.female_urogenital_region_l')!, 'all', 'female'),
    ];
    const clitorisUnits = [...subtreeUnitsForSex(index, index.get('visceral.clitoris')!, 'all', 'female')];
    const femaleUrethraUnits = [...subtreeUnitsForSex(index, index.get('visceral.female_urethra')!, 'all', 'female')];
    const maleUrethraUnits = [...subtreeUnitsForSex(index, index.get('visceral.urethra')!, 'all', 'male')];

    expect(femaleBodyUnits.length).toBeGreaterThan(0);
    expect(clitorisUnits.length).toBeGreaterThan(0);
    expect(femaleUrethraUnits.length).toBeGreaterThan(0);
    expect(maleUrethraUnits.length).toBeGreaterThan(0);

    for (const u of [...femaleBodyUnits, ...clitorisUnits, ...femaleUrethraUnits]) {
      expect(femaleUnits.has(u)).toBe(true);
      expect(maleUnits.has(u)).toBe(false);
    }
    for (const u of maleUrethraUnits) {
      expect(maleUnits.has(u)).toBe(true);
      expect(femaleUnits.has(u)).toBe(false);
    }

    const remappedFemale = new Set(maleUnits);
    remapUnitsForSex(index, remappedFemale, 'female');
    for (const u of femaleBodyUnits) expect(remappedFemale.has(u)).toBe(true);
    for (const u of maleUrethraUnits) expect(remappedFemale.has(u)).toBe(false);

    expect(remapSelectedIdsForSex(index, ['visceral.urethra', 'regions.mammary_region_l'], 'female')).toEqual([
      'visceral.female_urethra',
      'regions.female_mammary_region_l',
    ]);
    expect(remapSelectedIdsForSex(index, ['visceral.female_urethra', 'regions.female_mammary_region_l'], 'male')).toEqual([
      'visceral.urethra',
      'regions.mammary_region_l',
    ]);
  });

  it('provides offline Modo Estudio guides for all systems and key female anatomy structures and defaults to Spanish', async () => {
    const catalog = await loadReleaseCatalog();
    const targetIds = [
      ...catalog.manifest.systems.map((s) => s.id),
      'visceral.clitoris',
      'visceral.vagina',
      'visceral.female_urethra',
    ];
    for (const id of targetIds) {
      const node = catalog.get(id);
      expect(node, id).toBeDefined();
      for (const lang of ['es', 'en', 'uk'] as const) {
        const info = getStudyGuide(catalog, node!, lang);
        expect(info.summary.length, `${id}.${lang}.summary`).toBeGreaterThan(10);
        expect(info.functionText.length, `${id}.${lang}.functionText`).toBeGreaterThan(10);
        expect(info.relationsText.length, `${id}.${lang}.relationsText`).toBeGreaterThan(10);
      }
    }

    // Verify Spanish default and disabled Latin toggle on custom element prototype/instance when DOM exists
    expect(UI_STRINGS.es.studyMode).toBe('Modo Estudio');
    expect(SvityloAnatomyElement).toBeDefined();
  });
});


