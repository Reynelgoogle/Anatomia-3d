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
import { LitElement, css, html, nothing } from 'lit';
import type { AtlasCatalog } from '../core/catalog/catalog.js';
import { isStructureVisibleForSex, subtreeUnitsForSex, type AnatomySex } from '../core/catalog/sex.js';
import type { IndexedStructure } from '../core/catalog/structure-index.js';
import type { Lang } from '../schema/index.js';
import { cssProps } from './css-props.js';
import type { UiStrings } from './i18n.js';
import { icons } from './icons.js';
import { getStudyGuide } from './study-guide.js';
import type { DisplayState } from './tree.js';

export type InfoAction =
  | 'focus'
  | 'isolate'
  | 'clear-isolation'
  | 'hide'
  | 'show'
  | 'fade'
  | 'pin'
  | 'deselect'
  | 'toggle'
  | 'select-related'
  | 'show-attachments';

function findMuscleAttachments(catalog: AtlasCatalog, node: IndexedStructure): string[] {
  if (node.system !== 'muscular') return [];
  const raw = node.id.replace(/^muscular\./, '');
  const sideSuffix = raw.endsWith('_l') ? '_l' : raw.endsWith('_r') ? '_r' : '';
  const base = sideSuffix ? raw.slice(0, -2) : raw;
  const candidates = [
    `insertions.${base}${sideSuffix}`,
    `insertions.${base}_origin${sideSuffix}`,
    `insertions.${base}_insertion${sideSuffix}`,
  ];
  if (!sideSuffix) {
    candidates.push(`insertions.${base}`, `insertions.${base}_origin`, `insertions.${base}_insertion`);
  }
  const seen = new Set<string>();
  const out: string[] = [];
  for (const cid of candidates) {
    if (seen.has(cid)) continue;
    seen.add(cid);
    const target = catalog.get(cid);
    if (target && catalog.index.hasGeometry(target, 'all')) out.push(cid);
  }
  return out;
}

/**
 * Card of one selected structure: the name in the current language (dotted underline while the
 * translation is unreviewed) with the Latin name under it, system/laterality metadata, clickable
 * hierarchy path, substructures, muscle attachments, fade/bookmark actions, and source details.
 */
export class AtlasInfo extends LitElement {
  static override properties = {
    catalog: { attribute: false },
    lang: { attribute: false },
    sex: { attribute: false },
    strings: { attribute: false },
    structureId: { attribute: false },
    display: { attribute: false },
    isolatedHere: { attribute: false },
    viewerAvailable: { attribute: false },
    expanded: { attribute: false },
    pinned: { attribute: false },
    masked: { attribute: false },
    revision: { attribute: false },
    activeTab: { state: true },
  };

  declare catalog: AtlasCatalog | null;
  declare lang: Lang;
  declare sex: AnatomySex;
  declare strings: UiStrings;
  declare structureId: string | null;
  declare display: DisplayState;
  /** The isolation is exactly this structure. */
  declare isolatedHere: boolean;
  declare viewerAvailable: boolean;
  /** Collapsed cards show only the names and the deselect button. */
  declare expanded: boolean;
  declare pinned: boolean;
  /** Hide structure identity while an "Identify highlighted" quiz question is active. */
  declare masked: boolean;
  declare revision: number;
  declare activeTab: 'study' | 'parts';

  constructor() {
    super();
    this.catalog = null;
    this.lang = 'es';
    this.sex = 'male';
    this.structureId = null;
    this.display = 'absent';
    this.isolatedHere = false;
    this.viewerAvailable = true;
    this.expanded = true;
    this.pinned = false;
    this.masked = false;
    this.revision = 0;
    this.activeTab = 'study';
  }

  static override styles = css`
    :host {
      display: block;
      color: var(--_text, #f0f4f8);
      font-size: 14px;
      line-height: 1.45;
      border: 1px solid var(--_line, #344253);
      border-radius: 10px;
      background: var(--_surface-2, #1c2531);
      box-shadow: var(--_shadow, none);
    }
    header {
      display: flex;
      align-items: flex-start;
      gap: 2px;
      padding: 6px 6px 6px 4px;
    }
    .tools {
      flex: none;
      display: flex;
      gap: 2px;
    }
    h2 {
      flex: 1;
      min-width: 0;
      margin: 0;
      font-size: 15.5px;
      line-height: 22px;
      font-weight: 600;
    }
    button {
      font: inherit;
      color: inherit;
      cursor: pointer;
    }
    button.title {
      display: flex;
      align-items: flex-start;
      gap: 4px;
      width: 100%;
      padding: 4px 6px;
      border: 0;
      border-radius: 8px;
      background: transparent;
      text-align: left;
      font-weight: 600;
    }
    button.title:hover {
      background: var(--_surface-3, #f3f4f6);
    }
    .chevron {
      flex: none;
      margin-top: 1px;
      color: var(--_muted, #6b7280);
    }
    .names {
      flex: 1;
      min-width: 0;
      overflow-wrap: anywhere;
    }
    .name {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 0 5px;
    }
    .sys-dot {
      display: inline-block;
      width: 8px;
      height: 8px;
      border-radius: 50%;
      flex: none;
      align-self: center;
      box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.14);
    }
    .side {
      font-weight: 400;
      color: var(--_muted, #6b7280);
    }
    .latin {
      display: block;
      margin-top: 1px;
      font-size: 13px;
      line-height: 18px;
      font-style: italic;
      font-weight: 400;
      color: var(--_muted, #6b7280);
    }
    .tag {
      display: inline-block;
      margin-left: 2px;
      padding: 0 6px;
      border-radius: 999px;
      background: var(--_surface-4, #ecedf1);
      color: var(--_text-2, #374151);
      font-size: 11px;
      font-weight: 500;
      line-height: 18px;
      text-transform: uppercase;
      vertical-align: 1px;
    }
    .icon-button {
      flex: none;
      display: grid;
      place-items: center;
      width: 30px;
      height: 30px;
      padding: 0;
      border: 0;
      border-radius: 8px;
      background: transparent;
      color: var(--_muted, #6b7280);
    }
    .icon-button:hover {
      background: var(--_surface-3, #f3f4f6);
      color: var(--_text, #111827);
    }
    .icon-button[aria-pressed='true'] {
      background: var(--_soft, #e5edff);
      color: var(--_on-soft, #003ab6);
    }
    .body {
      display: flex;
      flex-direction: column;
      gap: 10px;
      padding: 0 12px 12px;
    }
    .meta-strip {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 4px 6px;
      font-size: 12px;
      line-height: 1.4;
      color: var(--_muted, #6b7280);
    }
    .meta-strip strong {
      font-weight: 600;
      color: var(--_text-2, #374151);
    }
    .quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .action-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      min-height: 30px;
      padding: 0 10px;
      border: 1px solid var(--_line, #344253);
      border-radius: 7px;
      background: var(--_surface-3, #242f3d);
      color: var(--_text-2, #a4b0be);
      font-size: 12.5px;
      font-weight: 500;
    }
    .action-chip:hover:not(:disabled) {
      background: var(--_surface-4, #2b3849);
      border-color: var(--_line-strong, #42546a);
      color: var(--_text, #f0f4f8);
    }
    .action-chip[aria-pressed='true'] {
      background: var(--_soft, rgba(53, 167, 216, 0.16));
      border-color: color-mix(in srgb, var(--_primary, #35a7d8) 45%, var(--_line, #344253));
      color: var(--_on-soft, #73d2f6);
    }
    .action-chip .icon {
      width: 14px;
      height: 14px;
    }
    .path {
      margin: -2px 0 0;
      font-size: 12px;
      line-height: 1.5;
      color: var(--_muted, #6b7280);
    }
    .path .sep {
      margin: 0 4px;
    }
    .crumb {
      border: 0;
      padding: 0;
      border-radius: 4px;
      background: transparent;
      color: var(--_text-2, #374151);
      font-size: inherit;
      text-align: left;
      text-decoration: underline;
      text-decoration-color: var(--_line-2, #d1d5db);
      text-underline-offset: 2px;
    }
    .crumb:hover {
      color: var(--_link, #0048e4);
      text-decoration-color: currentColor;
    }
    .sub-block {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .sub-heading {
      margin: 0;
      font-size: 11.5px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--_muted, #6b7280);
    }
    .sub-list {
      display: flex;
      flex-direction: column;
      gap: 2px;
      max-height: 144px;
      overflow-y: auto;
      padding: 4px;
      border: 1px solid var(--_line, #e5e7eb);
      border-radius: 8px;
      background: var(--_surface-2, #f9fafb);
    }
    .sub-item {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 5px 8px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      text-align: left;
      font-size: 12.5px;
      color: var(--_text-2, #374151);
    }
    .sub-item:hover {
      background: var(--_surface-3, #f3f4f6);
      color: var(--_text, #111827);
    }
    .sub-item span:first-child {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    button:disabled {
      opacity: 0.5;
      cursor: default;
    }
    button:focus-visible,
    summary:focus-visible {
      outline: 2px solid var(--_focus, #0151fe);
      outline-offset: 1px;
    }
    .note {
      margin: 0;
      padding: 8px 10px;
      border-radius: 8px;
      background: var(--_warn-soft, #fdf6b2);
      color: var(--_on-warn-soft, #723b13);
      font-size: 12.5px;
    }
    details {
      font-size: 13px;
    }
    summary {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 4px 2px 0;
      border-radius: 6px;
      color: var(--_text-2, #374151);
      font-weight: 500;
      list-style: none;
      cursor: pointer;
    }
    summary::-webkit-details-marker {
      display: none;
    }
    summary .icon {
      transition: transform 0.15s ease;
    }
    details[open] summary .icon {
      transform: rotate(90deg);
    }
    dl {
      display: flex;
      flex-direction: column;
      gap: 6px;
      margin: 8px 0 0;
    }
    dt {
      font-size: 12px;
      color: var(--_muted, #6b7280);
    }
    dd {
      margin: 0;
      min-width: 0;
      overflow-wrap: anywhere;
      color: var(--_text-2, #374151);
    }
    a {
      color: var(--_link, #0048e4);
    }
    .icon {
      width: 16px;
      height: 16px;
      flex: none;
    }
    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      overflow: hidden;
      clip: rect(0 0 0 0);
      white-space: nowrap;
    }
    .study-card {
      display: flex;
      flex-direction: column;
      gap: 8px;
      padding: 11px 12px;
      border: 1px solid color-mix(in srgb, var(--_primary, #35a7d8) 28%, var(--_line, #344253));
      border-radius: 9px;
      background: color-mix(in srgb, var(--_primary, #35a7d8) 7%, var(--_surface, #171e28));
    }
    .study-head {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .study-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      color: var(--_on-soft, #73d2f6);
    }
    .study-badge .icon {
      width: 14px;
      height: 14px;
    }
    .study-summary {
      margin: 0;
      font-size: 13px;
      line-height: 1.48;
      color: var(--_text, #f0f4f8);
    }
    .study-dl {
      display: flex;
      flex-direction: column;
      gap: 7px;
      margin: 0;
    }
    .study-dl div {
      display: flex;
      flex-direction: column;
      gap: 1px;
    }
    .study-dl dt {
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 0.03em;
      text-transform: uppercase;
      color: var(--_muted, #6f7d8d);
    }
    .study-dl dd {
      margin: 0;
      font-size: 12.5px;
      line-height: 1.45;
      color: var(--_text-2, #a4b0be);
    }
    .study-clinical {
      margin: 0;
      padding: 8px 10px;
      border: 1px solid color-mix(in srgb, var(--_primary, #35a7d8) 30%, var(--_line, #344253));
      border-radius: 7px;
      background: var(--_surface, #171e28);
      font-size: 12px;
      line-height: 1.44;
      color: var(--_text-2, #a4b0be);
    }
    .study-clinical strong {
      display: block;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.03em;
      color: var(--_primary, #35a7d8);
      margin-bottom: 2px;
    }
    .info-tabs {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 3px;
      padding: 3px;
      border-radius: 8px;
      background: var(--_surface, #171e28);
      border: 1px solid var(--_line, #344253);
    }
    .info-tab {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 5px;
      min-height: 30px;
      padding: 0 8px;
      border: 0;
      border-radius: 6px;
      background: transparent;
      color: var(--_muted, #6f7d8d);
      font-size: 12px;
      font-weight: 550;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      transition: background-color 0.14s ease, color 0.14s ease;
    }
    .info-tab:hover {
      color: var(--_text, #f0f4f8);
    }
    .info-tab[aria-selected='true'] {
      background: var(--_surface-3, #242f3d);
      color: var(--_text, #f0f4f8);
      font-weight: 600;
      box-shadow: var(--_shadow, 0 1px 2px rgba(0, 0, 0, 0.25));
    }
    @media (pointer: coarse) {
      .icon-button {
        width: 38px;
        height: 38px;
      }
      .action-chip,
      .info-tab {
        min-height: 36px;
      }
    }
    @media (prefers-reduced-motion: reduce) {
      summary .icon,
      .info-tab {
        transition: none;
      }
    }
  `;

  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    if (changed.has('structureId')) {
      this.activeTab = 'study';
    }
  }

  protected override updated(): void {
    this.toggleAttribute('data-expanded', this.expanded);
  }

  private act(action: InfoAction, targetId?: string, relatedIds?: string[]) {
    this.dispatchEvent(
      new CustomEvent('info-action', {
        detail: { action, id: targetId ?? this.structureId, relatedIds },
        bubbles: true,
      }),
    );
  }

  protected override render() {
    const catalog = this.catalog;
    const id = this.structureId;
    const s = this.strings;
    if (!catalog || !id) return nothing;
    const node = catalog.get(id);
    if (!node) return nothing;
    const display = catalog.names.display(id, this.lang);
    const bodyId = `card-${node.index}`;
    const side = node.side === 'left' || node.side === 'right' ? s.sides[node.side] : null;
    const visible = this.display === 'opaque' || this.display === 'ghost' || this.display === 'mixed';
    const hasGeometry = subtreeUnitsForSex(catalog.index, node, 'all', this.sex).length > 0;
    const sysColor = catalog.system(node.system)?.color;
    const label = this.masked ? s.quizHiddenMask : display?.text ?? id;
    return html`
      <header>
        <h2>
          <button class="title" aria-expanded=${String(this.expanded)} aria-controls=${bodyId} @click=${() => this.act('toggle')}>
            <span class="chevron">${this.expanded ? icons.chevronDown : icons.chevronRight}</span>
            <span class="names">
              ${this.masked
                ? html`<span class="name">${s.quizHiddenMask}</span>`
                : html`<span class="name" lang=${display?.lang ?? 'es'}>
                    ${sysColor ? html`<span class="sys-dot" aria-hidden="true" ${cssProps({ background: sysColor })}></span>` : nothing}
                    <span>${display?.text ?? s.missingName}</span>
                    ${side ? html`<span class="side">(${side})</span>` : nothing}
                    ${display?.fallback ? html`<span class="tag" title=${s.nameFallback}>${display.lang}</span>` : nothing}
                  </span>`}
            </span>
          </button>
        </h2>
        ${this.viewerAvailable
          ? html`<div class="tools" role="group" aria-label=${label}>
              <button
                class="icon-button"
                aria-label=${`${s.zoomTo}: ${label}`}
                title=${s.zoomToHint}
                ?disabled=${!visible}
                @click=${() => this.act('focus')}
              >
                ${icons.focus}
              </button>
              <button
                class="icon-button"
                aria-label=${`${s.isolate}: ${label}`}
                aria-pressed=${String(this.isolatedHere)}
                title=${this.isolatedHere ? s.clearIsolation : s.isolateHint}
                ?disabled=${!visible && !this.isolatedHere}
                @click=${() => this.act(this.isolatedHere ? 'clear-isolation' : 'isolate')}
              >
                ${icons.isolate}
              </button>
              <button
                class="icon-button"
                aria-label=${`${visible ? s.hide : s.show}: ${label}`}
                title=${visible ? s.hideHint : s.show}
                ?disabled=${!visible && !hasGeometry}
                @click=${() => this.act(visible ? 'hide' : 'show')}
              >
                ${visible ? icons.eye : this.display === 'absent' ? icons.eyeAdd : icons.eyeOff}
              </button>
            </div>`
          : nothing}
        <button class="icon-button" aria-label=${`${s.deselect}: ${label}`} title=${s.deselect} @click=${() => this.act('deselect')}>
          ${icons.close}
        </button>
      </header>
      ${this.expanded && !this.masked ? this.renderBody(bodyId) : nothing}
    `;
  }

  private renderBody(bodyId: string) {
    const catalog = this.catalog!;
    const id = this.structureId!;
    const node = catalog.get(id)!;
    const names = catalog.names;
    const s = this.strings;
    const ancestors = catalog.index.ancestors(node).reverse();
    const hasGeometry = subtreeUnitsForSex(catalog.index, node, 'all', this.sex).length > 0;
    const visible = this.display === 'opaque' || this.display === 'ghost' || this.display === 'mixed';
    const isFaded = this.display === 'ghost';
    const noteLang = this.lang === 'la' ? 'en' : this.lang;
    const synonyms = names
      .variants(id)
      .filter((v) => (v.lang === this.lang || v.lang === 'la') && v.entry.synonyms?.length);
    const sysName = names.label(node.system, this.lang);
    const sideText = node.side ? s.sides[node.side] : null;
    const attachments = findMuscleAttachments(catalog, node);
    const visibleChildren = node.children.filter((child) => isStructureVisibleForSex(catalog.index, child, this.sex));
    const directChildren = visibleChildren.slice(0, 32);
    const study = getStudyGuide(catalog, node, this.lang);
    const hasParts = ancestors.length > 0 || directChildren.length > 0 || attachments.length > 0 || synonyms.length > 0;
    const tab = hasParts ? this.activeTab : 'study';

    return html`<div class="body" id=${bodyId}>
      <div class="meta-strip">
        <strong>${sysName}</strong>
        <span aria-hidden="true">·</span>
        <span>${s.kindLabels[node.kind]}</span>
        ${sideText ? html`<span aria-hidden="true">·</span><span>${sideText}</span>` : nothing}
      </div>
      <div class="quick-actions">
        ${this.viewerAvailable && hasGeometry
          ? html`<button
              type="button"
              class="action-chip"
              aria-pressed=${String(isFaded)}
              ?disabled=${!visible}
              @click=${() => this.act('fade')}
            >
              ${icons.ghost}
              <span>${isFaded ? s.unfade : s.fade}</span>
            </button>`
          : nothing}
        <button
          type="button"
          class="action-chip"
          aria-pressed=${String(this.pinned)}
          @click=${() => this.act('pin')}
        >
          ${this.pinned ? icons.bookmarkFilled : icons.bookmark}
          <span>${this.pinned ? s.pinRemove : s.pinAdd}</span>
        </button>
        ${this.viewerAvailable && attachments.length
          ? html`<button
              type="button"
              class="action-chip"
              @click=${() => this.act('show-attachments', id, attachments)}
            >
              ${icons.link}
              <span>${s.showAttachments}</span>
            </button>`
          : nothing}
      </div>
      ${hasParts
        ? html`<div class="info-tabs" role="tablist" aria-label=${s.details}>
            <button
              type="button"
              role="tab"
              class="info-tab"
              aria-selected=${String(tab === 'study')}
              @click=${() => (this.activeTab = 'study')}
            >
              ${s.infoTabStudy}
            </button>
            <button
              type="button"
              role="tab"
              class="info-tab"
              aria-selected=${String(tab === 'parts')}
              @click=${() => (this.activeTab = 'parts')}
            >
              ${s.infoTabParts}
            </button>
          </div>`
        : nothing}
      ${tab === 'study'
        ? html`<section class="study-card" aria-label=${s.studyMode}>
              <div class="study-head">
                <span class="study-badge">${icons.info}<span>${s.studyMode}</span></span>
              </div>
              <p class="study-summary">${study.summary}</p>
              <dl class="study-dl">
                <div>
                  <dt>${s.studyFunction}</dt>
                  <dd>${study.functionText}</dd>
                </div>
                <div>
                  <dt>${s.studyRelations}</dt>
                  <dd>${study.relationsText}</dd>
                </div>
              </dl>
              ${study.clinicalNote
                ? html`<p class="study-clinical"><strong>${s.studyClinical}</strong>${study.clinicalNote}</p>`
                : nothing}
            </section>
            ${node.entry.gap
              ? html`<p class="note">${s.gap}: ${s.gapReasons[node.entry.gap.reason]}${node.entry.gap.note?.[noteLang] ?? node.entry.gap.note?.en
                  ? html`. ${node.entry.gap.note?.[noteLang] ?? node.entry.gap.note?.en}`
                  : nothing}</p>`
              : !hasGeometry
                ? html`<p class="note">${s.noGeometry}</p>`
                : nothing}`
        : html`${ancestors.length
              ? html`<p class="path" title=${s.path}>
                  <span class="sr-only">${s.path}: </span>${ancestors.map(
                    (a, i) => html`${i ? html`<span class="sep" aria-hidden="true">→</span>` : nothing}<button
                        type="button"
                        class="crumb"
                        lang=${names.display(a.id, this.lang)?.lang ?? 'en'}
                        @click=${() => this.act('select-related', a.id)}
                      >
                        ${names.label(a.id, this.lang)}
                      </button>`,
                  )}
                </p>`
              : nothing}
            ${directChildren.length
              ? html`<div class="sub-block">
                  <h3 class="sub-heading">${s.substructures(visibleChildren.length)}</h3>
                  <div class="sub-list">
                    ${directChildren.map((child) => {
                      const cSide = child.side === 'left' || child.side === 'right' ? ` (${s.sides[child.side]})` : '';
                      return html`<button
                        type="button"
                        class="sub-item"
                        @click=${() => this.act('select-related', child.id)}
                      >
                        <span>${names.label(child.id, this.lang)}${cSide}</span>
                        ${icons.chevronRight}
                      </button>`;
                    })}
                  </div>
                </div>`
              : nothing}
            ${attachments.length
              ? html`<div class="sub-block">
                  <h3 class="sub-heading">${s.attachments}</h3>
                  <div class="sub-list">
                    ${attachments.map(
                      (aid) => html`<button
                        type="button"
                        class="sub-item"
                        @click=${() => this.act('select-related', aid)}
                      >
                        <span>${names.label(aid, this.lang)}</span>
                        ${icons.chevronRight}
                      </button>`,
                    )}
                  </div>
                </div>`
              : nothing}
            ${synonyms.length
              ? html`<details open>
                  <summary>${icons.chevronRight}${s.synonyms}</summary>
                  <dl>
                    <div>
                      <dt>${s.synonyms}</dt>
                      ${synonyms.map((v) => html`<dd lang=${v.lang}>${v.entry.synonyms!.join(', ')}</dd>`)}
                    </div>
                  </dl>
                </details>`
              : nothing}`}
    </div>`;
  }
}

/** Registers `<svitylo-anatomy-info>`; `defineSvityloAnatomy()` calls it. */
export function defineAtlasInfo(): void {
  if (!customElements.get('svitylo-anatomy-info')) customElements.define('svitylo-anatomy-info', AtlasInfo);
}
