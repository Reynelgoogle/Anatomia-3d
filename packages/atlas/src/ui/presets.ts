/*!
 * SPDX-License-Identifier: CPAL-1.0
 */
import type { AnatomySex } from '../core/catalog/sex.js';
import type { ViewState } from '../schema/index.js';

export interface BodyRegionPreset {
  id: 'headNeck' | 'thorax' | 'abdomen' | 'pelvis' | 'upperLimb' | 'lowerLimb';
  labelKey: 'regionHeadNeck' | 'regionThorax' | 'regionAbdomen' | 'regionPelvis' | 'regionUpperLimb' | 'regionLowerLimb';
  ids: readonly string[];
}

export const BODY_REGIONS: readonly BodyRegionPreset[] = [
  {
    id: 'headNeck',
    labelKey: 'regionHeadNeck',
    ids: [
      'skeletal.cranium',
      'skeletal.extracranial_bones_of_head',
      'muscular.cranial_part_of_muscular_system',
      'muscular.cervical_part_of_muscular_system',
      'regions.regions_of_head',
      'regions.regions_of_neck',
    ],
  },
  {
    id: 'thorax',
    labelKey: 'regionThorax',
    ids: [
      'skeletal.thoracic_skeleton',
      'joints.thoracic_joints',
      'muscular.thoracic_part_of_muscular_system',
      'visceral.thoracic_cavity',
      'regions.regions_of_thorax',
    ],
  },
  {
    id: 'abdomen',
    labelKey: 'regionAbdomen',
    ids: [
      'muscular.abdominal_part_of_muscular_system',
      'visceral.abdominopelvic_cavity',
      'visceral.digestive_system',
      'regions.regions_of_abdomen',
    ],
  },
  {
    id: 'pelvis',
    labelKey: 'regionPelvis',
    ids: [
      'skeletal.bones_of_pelvic_girdle',
      'skeletal.female_pelvis',
      'skeletal.sacrum',
      'skeletal.female_sacrum',
      'skeletal.coccyx',
      'muscular.pelvic_part_of_muscular_system',
      'muscular.female_perineal_muscles',
      'cardiovascular.female_reproductive_vessels',
      'visceral.urinary_system',
      'visceral.genital_systems',
      'regions.regions_of_perineum',
    ],
  },
  {
    id: 'upperLimb',
    labelKey: 'regionUpperLimb',
    ids: [
      'skeletal.bones_of_upper_limb',
      'joints.joints_of_upper_limb',
      'muscular.muscular_system_of_upper_limb',
      'regions.regions_of_upper_limb',
    ],
  },
  {
    id: 'lowerLimb',
    labelKey: 'regionLowerLimb',
    ids: [
      'skeletal.bones_of_lower_limb',
      'joints.joints_of_lower_limb',
      'muscular.muscular_system_of_lower_limb',
      'regions.regions_of_lower_limb',
    ],
  },
];

export interface DepthLayerPreset {
  id: 'full' | 'noSuperficial' | 'deepMuscles' | 'skeletonOrgans' | 'core';
  labelKey: 'depthFull' | 'depthNoSuperficial' | 'depthDeepMuscles' | 'depthSkeletonOrgans' | 'depthCore';
  systems: readonly string[] | null;
}

export const DEPTH_LAYERS: readonly DepthLayerPreset[] = [
  { id: 'full', labelKey: 'depthFull', systems: null },
  {
    id: 'noSuperficial',
    labelKey: 'depthNoSuperficial',
    systems: ['muscular', 'skeletal', 'joints', 'cardiovascular', 'visceral', 'nervous', 'lymphoid'],
  },
  {
    id: 'deepMuscles',
    labelKey: 'depthDeepMuscles',
    systems: ['muscular', 'skeletal', 'joints'],
  },
  {
    id: 'skeletonOrgans',
    labelKey: 'depthSkeletonOrgans',
    systems: ['skeletal', 'joints', 'visceral', 'cardiovascular'],
  },
  {
    id: 'core',
    labelKey: 'depthCore',
    systems: ['skeletal', 'joints', 'cardiovascular', 'nervous'],
  },
];

export interface SavedAnatomyView {
  id: string;
  name: string;
  createdAt: number;
  sex: AnatomySex;
  state: ViewState;
  sceneCount: number;
}

export interface ProjectedLabelItem {
  id: string;
  label: string;
  selected: boolean;
  ax: number;
  ay: number;
  lx: number;
  ly: number;
}

export interface RawProjectedPoint {
  id: string;
  label: string;
  selected: boolean;
  x: number;
  y: number;
}

/** Places floating callout badges next to projected 3D anchors with vertical anti-overlap staggering. */
export function staggerProjectedLabels(
  points: readonly RawProjectedPoint[],
  viewportWidth: number,
  viewportHeight: number,
): ProjectedLabelItem[] {
  if (viewportWidth <= 0 || viewportHeight <= 0 || points.length === 0) return [];
  const marginY = 26;
  const maxX = Math.max(40, viewportWidth - 205);
  const sorted = [...points].sort((a, b) => a.y - b.y);
  const placed: ProjectedLabelItem[] = [];
  for (const pt of sorted) {
    const ax = Math.max(8, Math.min(viewportWidth - 8, pt.x));
    const ay = Math.max(8, Math.min(viewportHeight - 8, pt.y));
    const lx = Math.max(12, Math.min(maxX, ax + 14));
    let ly = Math.max(marginY, Math.min(viewportHeight - 76, ay));
    for (const prev of placed) {
      if (Math.abs(prev.lx - lx) < 175 && Math.abs(prev.ly - ly) < 28) {
        ly = prev.ly + 28;
      }
    }
    ly = Math.max(marginY, Math.min(viewportHeight - 70, ly));
    placed.push({ id: pt.id, label: pt.label, selected: pt.selected, ax, ay, lx, ly });
  }
  return placed;
}

export type DrawTool = 'pen' | 'arrow' | 'circle';

export interface DrawStroke {
  tool: DrawTool;
  color: string;
  points: { x: number; y: number }[];
}

export const DRAW_COLORS = ['#f43f5e', '#f59e0b', '#10b981', '#3b82f6', '#ffffff'] as const;

export function renderStrokesToContext(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  strokes: readonly DrawStroke[],
): void {
  if (width <= 0 || height <= 0) return;
  const scale = Math.max(1, Math.min(width, height) / 680);
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3 * scale;
  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;
    ctx.strokeStyle = stroke.color;
    ctx.fillStyle = stroke.color;
    if (stroke.tool === 'pen') {
      ctx.beginPath();
      const p0 = stroke.points[0]!;
      ctx.moveTo(p0.x * width, p0.y * height);
      if (stroke.points.length === 1) {
        ctx.lineTo(p0.x * width + 0.5, p0.y * height + 0.5);
      } else {
        for (let i = 1; i < stroke.points.length; i++) {
          const p = stroke.points[i]!;
          ctx.lineTo(p.x * width, p.y * height);
        }
      }
      ctx.stroke();
    } else if (stroke.tool === 'arrow' && stroke.points.length >= 2) {
      const start = stroke.points[0]!;
      const end = stroke.points[stroke.points.length - 1]!;
      const x1 = start.x * width;
      const y1 = start.y * height;
      const x2 = end.x * width;
      const y2 = end.y * height;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const head = 13 * scale;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - head * Math.cos(angle - Math.PI / 6), y2 - head * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - head * Math.cos(angle + Math.PI / 6), y2 - head * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    } else if (stroke.tool === 'circle' && stroke.points.length >= 2) {
      const start = stroke.points[0]!;
      const end = stroke.points[stroke.points.length - 1]!;
      const cx = ((start.x + end.x) / 2) * width;
      const cy = ((start.y + end.y) / 2) * height;
      const rx = Math.max(4, Math.abs(end.x - start.x) * width * 0.5);
      const ry = Math.max(4, Math.abs(end.y - start.y) * height * 0.5);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  ctx.restore();
}
