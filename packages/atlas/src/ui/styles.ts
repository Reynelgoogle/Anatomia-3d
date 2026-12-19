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
import { css } from 'lit';

/*
 * Design tokens of the Svitylo design system (svitylo resources/css/colors.css): surfaces,
 * lines, text, the primary blue and the light buttons, in a light and a dark theme. The 3D scene
 * uses a theme-aware backdrop (light in light mode, dark in dark mode) while the model keeps
 * its own materials/lighting. The public --svitylo-anatomy-* properties override tokens.
 */
const lightTokens = css`
  color-scheme: light;
  --_app: var(--svitylo-anatomy-bg, #f4f6f9);
  --_surface: var(--svitylo-anatomy-panel-bg, #ffffff);
  --_surface-2: #f8fafc;
  --_surface-3: #eef2f6;
  --_surface-4: #e2e8f0;
  --_line: var(--svitylo-anatomy-border, #dce3ec);
  --_line-strong: #c4cfdd;
  --_text: var(--svitylo-anatomy-text, #101828);
  --_text-2: #344054;
  --_muted: var(--svitylo-anatomy-muted, #667085);
  --_primary: var(--svitylo-anatomy-accent, #0277b5);
  --_primary-hover: #015f92;
  --_on-primary: #ffffff;
  --_soft: #e0f2fe;
  --_soft-hover: #bae6fd;
  --_on-soft: #075985;
  --_grey: #eef2f6;
  --_grey-hover: #e2e8f0;
  --_on-grey: #344054;
  --_focus: var(--svitylo-anatomy-focus, #0277b5);
  --_link: var(--svitylo-anatomy-link, #026aa2);
  --_danger: #d92d20;
  --_danger-soft: #fee4e2;
  --_on-danger-soft: #912018;
  --_warn-soft: #fef0c7;
  --_on-warn-soft: #7a2e0e;
  --_draft-line: #e3a008;
  --_tooltip: #101828;
  --_on-tooltip: #ffffff;
  --_shadow: 0 1px 2px rgba(16, 24, 40, 0.06);
  --_shadow-lg: 0 12px 26px -6px rgba(16, 24, 40, 0.16), 0 4px 10px -4px rgba(16, 24, 40, 0.08);
  --_backdrop: rgba(8, 13, 21, 0.65);
`;

const darkTokens = css`
  color-scheme: dark;
  --_app: var(--svitylo-anatomy-bg, #10151d);
  --_surface: var(--svitylo-anatomy-panel-bg, #171e28);
  --_surface-2: #1c2531;
  --_surface-3: #242f3d;
  --_surface-4: #2b3849;
  --_line: var(--svitylo-anatomy-border, #344253);
  --_line-strong: #42546a;
  --_text: var(--svitylo-anatomy-text, #f0f4f8);
  --_text-2: #a4b0be;
  --_muted: var(--svitylo-anatomy-muted, #6f7d8d);
  --_primary: var(--svitylo-anatomy-accent, #35a7d8);
  --_primary-hover: #4bb8e7;
  --_on-primary: #07141f;
  --_soft: rgba(53, 167, 216, 0.16);
  --_soft-hover: rgba(53, 167, 216, 0.25);
  --_on-soft: #73d2f6;
  --_grey: #242f3d;
  --_grey-hover: #2d3b4c;
  --_on-grey: #d8e1eb;
  --_focus: var(--svitylo-anatomy-focus, #36b9e8);
  --_link: var(--svitylo-anatomy-link, #5bc6ef);
  --_danger: #ef6b73;
  --_danger-soft: rgba(239, 107, 115, 0.16);
  --_on-danger-soft: #fca5ab;
  --_warn-soft: rgba(245, 180, 65, 0.16);
  --_on-warn-soft: #fcd37d;
  --_draft-line: #f5b441;
  --_tooltip: #1c2531;
  --_on-tooltip: #f0f4f8;
  --_shadow: 0 1px 3px rgba(0, 0, 0, 0.35);
  --_shadow-lg: 0 16px 34px -8px rgba(0, 0, 0, 0.65), 0 4px 12px -4px rgba(0, 0, 0, 0.45);
  --_backdrop: rgba(6, 9, 14, 0.78);
`;

const lightSceneTokens = css`
  --_scene: var(--svitylo-anatomy-scene-bg, #e6ebf2);
  --_scene-mid: #f7f9fc;
  --_scene-surface: rgba(255, 255, 255, 0.92);
  --_scene-surface-solid: #ffffff;
  --_scene-line: #d5dde7;
  --_scene-text: #101828;
  --_scene-text-2: #344054;
  --_scene-muted: #667085;
  --_scene-accent: #0277b5;
  --_scene-accent-soft: rgba(2, 119, 181, 0.14);
`;

const darkSceneTokens = css`
  --_scene: var(--svitylo-anatomy-scene-bg, #10151d);
  --_scene-mid: #192230;
  --_scene-surface: rgba(23, 30, 40, 0.92);
  --_scene-surface-solid: #171e28;
  --_scene-line: #344253;
  --_scene-text: #f0f4f8;
  --_scene-text-2: #a4b0be;
  --_scene-muted: #6f7d8d;
  --_scene-accent: #36b9e8;
  --_scene-accent-soft: rgba(54, 185, 232, 0.2);
`;

/** Tokens shared by the element and its parts (tree, search, cards): dark-first studio defaults. */
export const themeStyles = css`
  :host {
    ${darkTokens}
    ${darkSceneTokens}
    --_radius: var(--svitylo-anatomy-radius, 7px);
    --_radius-lg: 10px;
    --_font: var(
      --svitylo-anatomy-font,
      Inter,
      'Plus Jakarta Sans',
      ui-sans-serif,
      system-ui,
      -apple-system,
      'Segoe UI',
      Roboto,
      'Helvetica Neue',
      Arial,
      'Noto Sans',
      sans-serif
    );
  }
  @media (prefers-color-scheme: light) {
    :host([theme='auto']) {
      ${lightTokens}
      ${lightSceneTokens}
    }
  }
  :host([theme='light']) {
    ${lightTokens}
    ${lightSceneTokens}
  }
  :host([theme='dark']) {
    ${darkTokens}
    ${darkSceneTokens}
  }
`;

export const elementStyles = css`
  ${themeStyles}
  :host {
    display: block;
    position: relative;
    /* Own stacking context: the logo stays on top inside the atlas, never over the page's dialogs. */
    isolation: isolate;
    height: 100%;
    min-height: 420px;
    overflow: hidden;
    container-type: inline-size;
    background: var(--_app);
    color: var(--_text);
    font-family: var(--_font);
    font-size: var(--svitylo-anatomy-font-size, 14px);
    line-height: 1.45;
    -webkit-tap-highlight-color: transparent;
  }
  :host([data-pseudo-fullscreen]) {
    position: fixed;
    inset: 0;
    z-index: 2147483000;
    height: 100dvh;
  }
  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }
  button,
  select,
  input {
    font: inherit;
    color: inherit;
  }
  :focus-visible {
    outline: 2px solid var(--_focus);
    outline-offset: 2px;
  }
  .icon {
    width: 20px;
    height: 20px;
    flex: none;
  }
  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    clip-path: inset(50%);
    white-space: nowrap;
  }
  [hidden] {
    display: none !important;
  }

  /* ------------------------------------------------------------------ buttons */
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-width: 40px;
    min-height: 40px;
    padding: 0 12px;
    border: 0;
    border-radius: var(--_radius);
    background: var(--_grey);
    color: var(--_on-grey);
    font-size: 14px;
    font-weight: 500;
    line-height: 20px;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }
  .btn:hover {
    background: var(--_grey-hover);
  }
  .btn.ghost {
    background: transparent;
    color: var(--_text-2);
  }
  .btn.ghost:hover {
    background: var(--_surface-3);
    color: var(--_text);
  }
  .btn.primary {
    background: var(--_primary);
    color: var(--_on-primary);
    font-weight: 600;
  }
  .btn.primary:hover {
    background: var(--_primary-hover);
  }
  .btn[aria-pressed='true'],
  .btn[aria-expanded='true'].settings-button {
    background: var(--_soft);
    color: var(--_on-soft);
  }
  .btn[aria-pressed='true']:hover {
    background: var(--_soft-hover);
  }
  .btn:disabled {
    opacity: 0.5;
    cursor: default;
    pointer-events: none;
  }
  .btn.small {
    min-width: 32px;
    min-height: 32px;
    padding: 0 10px;
    gap: 6px;
    font-size: 13px;
  }
  .btn.small .icon {
    width: 18px;
    height: 18px;
  }
  .btn.icon-only {
    padding: 0;
  }
  .badge-count {
    min-width: 18px;
    height: 18px;
    padding: 0 5px;
    border-radius: 999px;
    background: var(--_primary);
    color: var(--_on-primary);
    font-size: 11px;
    font-weight: 600;
    line-height: 18px;
    text-align: center;
  }

  /* ------------------------------------------------------------------ layout */
  .shell {
    --_left-w: var(--_left-size, var(--svitylo-anatomy-panel-width, 300px));
    --_right-w: var(--svitylo-anatomy-info-width, 340px);
    position: relative;
    display: grid;
    grid-template-columns: var(--_left-w) minmax(0, 1fr) var(--_right-w);
    grid-template-rows: auto minmax(0, 1fr);
    height: 100%;
  }
  .shell[data-left-collapsed] {
    --_left-w: 0px;
  }
  .shell[data-left-collapsed] > aside.panel {
    display: none;
  }
  .shell[data-right-collapsed] {
    --_right-w: 0px;
  }
  .shell[data-right-collapsed] > aside.info {
    display: none;
  }

  /* ------------------------------------------------------------------ top bar */
  header.bar {
    grid-column: 1 / -1;
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    min-height: calc(54px + env(safe-area-inset-top));
    padding: env(safe-area-inset-top) max(12px, env(safe-area-inset-right)) 0 max(12px, env(safe-area-inset-left));
    background: var(--_surface);
    border-bottom: 1px solid var(--_line);
  }
  .brand {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    min-height: 34px;
    padding: 4px 8px 4px 6px;
    border: 0;
    border-radius: var(--_radius);
    background: transparent;
    color: var(--_text);
    cursor: pointer;
    text-align: left;
    transition: background-color 0.12s ease;
  }
  .brand:hover {
    background: var(--_surface-3);
  }
  .brand-mark {
    width: 22px;
    height: 22px;
    color: var(--_primary);
    flex: none;
  }
  .brand-copy {
    display: flex;
    flex-direction: column;
    line-height: 1.1;
  }
  .brand-name {
    font-size: 14px;
    font-weight: 700;
    letter-spacing: -0.01em;
    color: var(--_text);
    white-space: nowrap;
  }
  .brand-sub {
    font-size: 9.5px;
    font-weight: 600;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--_muted);
    white-space: nowrap;
  }
  header svitylo-anatomy-search {
    flex: 1 1 240px;
    max-width: 480px;
    min-width: 0;
  }
  .actions {
    display: flex;
    align-items: center;
    gap: 4px;
    margin-left: auto;
  }
  .header-sep {
    flex: none;
    width: 1px;
    height: 20px;
    margin: 0 4px;
    background: var(--_line);
  }
  .actions ::slotted(*) {
    flex: none;
  }
  .panel-toggle {
    position: relative;
  }
  .panel-toggle .badge-count {
    position: absolute;
    top: 2px;
    right: 0;
  }
  .menu-anchor {
    position: relative;
  }
  .popover {
    position: absolute;
    top: calc(100% + 8px);
    right: 0;
    z-index: 60;
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: 300px;
    max-width: calc(100cqw - 24px);
    padding: 8px;
    border: 1px solid var(--_line);
    border-radius: var(--_radius-lg);
    background: var(--_surface);
    color: var(--_text);
    box-shadow: var(--_shadow-lg);
  }
  .popover-section {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-bottom: 6px;
    margin-bottom: 6px;
    border-bottom: 1px solid var(--_line);
  }
  .menu-item {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    min-height: 40px;
    padding: 0 10px;
    border: 0;
    border-radius: var(--_radius);
    background: transparent;
    color: var(--_text-2);
    font-size: 14px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }
  .menu-item:hover {
    background: var(--_surface-3);
    color: var(--_text);
  }
  .menu-item:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .field,
  .toggle-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 44px;
    padding: 4px 10px;
    border-radius: var(--_radius);
    font-size: 14px;
    color: var(--_text-2);
  }
  .toggle-row {
    cursor: pointer;
  }
  .toggle-row:hover {
    background: var(--_surface-3);
  }
  .toggle-row small {
    display: block;
    font-size: 12px;
    line-height: 1.35;
    color: var(--_muted);
  }
  select.lang {
    min-height: 36px;
    padding: 0 8px;
    border: 1px solid var(--_line-strong);
    border-radius: var(--_radius);
    background: var(--_surface-2);
    color: var(--_text);
  }
  .lang-picker {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 8px 0 10px;
    border: 1px solid var(--_line);
    border-radius: var(--_radius);
    background: var(--_surface-2);
    color: var(--_text-2);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.12s ease, border-color 0.12s ease;
  }
  .lang-picker:hover {
    background: var(--_surface-3);
    border-color: var(--_line-strong);
    color: var(--_text);
  }
  .lang-picker:focus-within {
    outline: 2px solid var(--_focus);
    outline-offset: 2px;
  }
  .lang-picker .icon {
    width: 17px;
    height: 17px;
    color: var(--_muted);
  }
  select.header-lang {
    min-width: 0;
    max-width: 98px;
    padding: 4px 2px;
    border: 0;
    background: transparent;
    color: inherit;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    outline: none;
  }
  select.header-lang option {
    background: var(--_surface);
    color: var(--_text);
  }
  @container (max-width: 480px) {
    .lang-picker {
      padding: 0 6px;
      gap: 4px;
    }
    select.header-lang {
      max-width: 78px;
    }
  }
  .sex-toggle {
    position: relative;
    flex: none;
    box-sizing: border-box;
    display: inline-grid;
    grid-template-columns: 1fr 1fr;
    align-items: center;
    width: 68px;
    height: 34px;
    padding: 3px;
    border: 1px solid var(--_line);
    border-radius: 999px;
    background: var(--_surface-2);
    cursor: pointer;
    transition: border-color 0.15s ease, background-color 0.15s ease;
  }
  .sex-toggle:hover {
    border-color: var(--_line-strong);
  }
  .sex-toggle:focus-visible {
    outline: 2px solid var(--_primary);
    outline-offset: 2px;
  }
  .sex-toggle-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 30px;
    height: 26px;
    border-radius: 999px;
    background: #2563eb;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.32);
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), background-color 0.2s ease;
  }
  .sex-toggle[data-sex='female'] .sex-toggle-thumb {
    transform: translateX(30px);
    background: #c81e62;
  }
  .sex-toggle-opt {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 30px;
    height: 26px;
    color: var(--_text-2);
    transition: color 0.15s ease;
  }
  .sex-toggle-opt[data-active='true'] {
    color: #ffffff;
  }
  .sex-toggle-opt .icon {
    width: 16px;
    height: 16px;
    stroke-width: 2.1;
  }
  .sex-field-ctrl {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    flex: none;
  }
  .sex-state-text {
    font-size: 13px;
    font-weight: 500;
    color: var(--_text-2);
  }
  .seg-switch {
    flex: none;
    display: inline-flex;
    align-items: center;
    gap: 2px;
    padding: 3px;
    border: 1px solid var(--_line);
    border-radius: var(--_radius);
    background: var(--_surface-2);
  }
  .seg-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-height: 28px;
    padding: 0 9px;
    border: 0;
    border-radius: calc(var(--_radius) - 2px);
    background: transparent;
    color: var(--_text-2);
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1;
    white-space: nowrap;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }
  .seg-btn:hover {
    background: var(--_surface-3);
    color: var(--_text);
  }
  .seg-btn[aria-pressed='true'] {
    background: var(--_soft);
    color: var(--_on-soft);
    font-weight: 600;
  }
  .seg-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: rgba(127, 127, 127, 0.14);
    font-size: 10px;
    line-height: 1;
    font-variant-numeric: tabular-nums;
  }
  .lang-switch .seg-btn {
    min-width: 40px;
    font-size: 12px;
    font-weight: 700;
    letter-spacing: 0.02em;
  }
  .sex-toggle.lang-toggle .sex-toggle-thumb {
    background: var(--_surface-4);
  }
  .sex-toggle.lang-toggle[data-lang='es'] .sex-toggle-thumb {
    transform: translateX(30px);
    background: var(--_primary);
  }
  .sex-toggle.lang-toggle .sex-toggle-opt {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.03em;
  }
  .saved-switch {
    width: 100%;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .saved-switch .seg-btn {
    width: 100%;
  }
  .saved-panel {
    gap: 10px;
  }
  @media (prefers-reduced-motion: reduce) {
    .sex-toggle-thumb,
    .sex-toggle-opt {
      transition: none;
    }
  }
  /* A checkbox drawn as a switch (role="switch"). */
  input.switch {
    appearance: none;
    flex: none;
    position: relative;
    width: 40px;
    height: 22px;
    margin: 0;
    border-radius: 999px;
    background: var(--_line-strong);
    cursor: pointer;
    transition: background-color 0.15s ease;
  }
  input.switch::after {
    content: '';
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #ffffff;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 0.15s ease;
  }
  input.switch:checked {
    background: var(--_primary);
  }
  input.switch:checked::after {
    transform: translateX(18px);
  }
  input.switch:disabled {
    opacity: 0.5;
    cursor: default;
  }

  /* ------------------------------------------------------------------ left panel */
  aside.panel {
    grid-column: 1;
    grid-row: 2;
    position: relative;
    min-width: 0;
    min-height: 0;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 10px 8px max(8px, env(safe-area-inset-bottom)) max(8px, env(safe-area-inset-left));
    background: var(--_surface);
    border-right: 1px solid var(--_line);
  }
  aside.panel svitylo-anatomy-tree {
    flex: 1;
    min-height: 0;
  }
  .panel-head {
    display: none;
    align-items: center;
    justify-content: space-between;
    min-height: 38px;
    padding: 0 4px 2px 8px;
  }
  .panel-head .close-panel {
    display: none;
  }
  .panel-head h2 {
    margin: 0;
    font-size: 16px;
    font-weight: 600;
    letter-spacing: -0.01em;
  }
  .panel-status,
  .visibility-status {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .panel-status:empty,
  .visibility-status:empty {
    display: none;
  }
  .status-line {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 40px;
    padding: 4px 4px 4px 12px;
    border-radius: var(--_radius);
    background: var(--_surface-2);
    border: 1px solid var(--_line);
    font-size: 13px;
    color: var(--_text-2);
  }
  .status-line > span {
    min-width: 0;
  }
  button.status-line.action {
    justify-content: flex-start;
    gap: 8px;
    width: 100%;
    padding: 4px 12px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }
  button.status-line.action:hover {
    background: var(--_surface-3);
    color: var(--_text);
  }
  .status-line .icon {
    width: 18px;
    height: 18px;
  }
  .resize-handle {
    position: absolute;
    top: 0;
    right: -4px;
    bottom: 0;
    z-index: 6;
    width: 8px;
    cursor: col-resize;
    touch-action: none;
  }
  .resize-handle::after {
    content: '';
    position: absolute;
    top: 0;
    bottom: 0;
    left: 3px;
    width: 2px;
    background: var(--_line-strong);
    opacity: 0.7;
    transition: background-color 0.15s ease, opacity 0.15s ease, width 0.15s ease, box-shadow 0.15s ease;
  }
  .resize-handle:hover::after,
  .resize-handle:focus-visible::after,
  .resize-handle[data-active]::after {
    background: var(--_primary);
    opacity: 1;
    width: 3px;
    box-shadow: 0 0 0 1px color-mix(in srgb, var(--_primary) 18%, transparent);
  }
  .resize-handle:focus-visible {
    outline: none;
  }

  /* ------------------------------------------------------------------ banners (progress, notices) */
  .banner {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 8px 8px 8px 12px;
    border-radius: var(--_radius);
    background: var(--_surface-2);
    border: 1px solid var(--_line);
    font-size: 13px;
    color: var(--_text-2);
  }
  .banner > span {
    flex: 1 1 auto;
    min-width: 0;
  }
  .banner[data-kind='error'] {
    background: var(--_danger-soft);
    border-color: transparent;
    color: var(--_on-danger-soft);
  }
  .banner .btn {
    min-height: 32px;
    min-width: 32px;
    font-size: 13px;
  }
  .banner .btn.icon-only .icon {
    width: 18px;
    height: 18px;
  }
  .bar-progress {
    flex: none;
    width: 72px;
    height: 6px;
    border-radius: 3px;
    background: var(--_line);
    overflow: hidden;
  }
  .bar-progress > span {
    display: block;
    height: 100%;
    background: var(--_primary);
  }

  /* ------------------------------------------------------------------ stage */
  main.stage {
    grid-column: 2;
    grid-row: 2;
    position: relative;
    min-width: 0;
    min-height: 0;
    overflow: hidden;
    background: radial-gradient(110% 85% at 50% 42%, var(--_scene-mid) 0%, var(--_scene) 74%);
    container: stage / inline-size;
  }
  .viewport {
    position: absolute;
    inset: 0;
    outline: none;
  }
  .viewport:focus-visible {
    box-shadow: inset 0 0 0 2px var(--_focus);
  }
  .progress-line {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    z-index: 5;
    height: 3px;
    background: color-mix(in srgb, var(--_scene-text) 10%, transparent);
  }
  .progress-line > span {
    display: block;
    height: 100%;
    background: var(--_scene-accent);
    transition: width 0.2s ease;
  }
  .center {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 24px;
    pointer-events: none;
  }
  /* Scene overlays follow the active theme (light backdrop filter to preserve WebGL2 fps). */
  .card,
  .glass {
    background: var(--_scene-surface);
    border: 1px solid var(--_scene-line);
    box-shadow: var(--_shadow-lg);
    color: var(--_scene-text);
    -webkit-backdrop-filter: blur(4px);
    backdrop-filter: blur(4px);
  }
  @supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
    .card,
    .glass {
      background: var(--_scene-surface-solid);
    }
  }
  .card {
    pointer-events: auto;
    max-width: 440px;
    padding: 24px 24px 20px;
    border-radius: 16px;
    text-align: center;
  }
  .card h2 {
    margin: 0 0 8px;
    font-size: 18px;
    font-weight: 600;
  }
  .card p {
    margin: 0 0 16px;
    color: var(--_scene-muted);
    line-height: 1.5;
  }
  .card .btn.primary {
    min-height: 44px;
    padding: 0 20px;
  }
  /* Progress and notices over the scene when the structures panel is not shown. */
  .status {
    position: absolute;
    top: 12px;
    left: 12px;
    right: 12px;
    z-index: 5;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    pointer-events: none;
  }
  .status .banner {
    pointer-events: auto;
    max-width: min(560px, 100%);
    background: var(--_scene-surface-solid);
    border-color: var(--_scene-line);
    color: var(--_scene-text);
  }
  .status .banner[data-kind='error'] {
    background: var(--_danger-soft);
    color: var(--_on-danger-soft);
  }
  .status .banner .btn {
    background: var(--_surface-3);
    color: var(--_text);
  }

  .scene-controls {
    position: absolute;
    left: max(16px, env(safe-area-inset-left));
    right: max(16px, env(safe-area-inset-right));
    bottom: max(14px, env(safe-area-inset-bottom));
    z-index: 4;
    display: flex;
    pointer-events: none;
  }
  .scene-controls::before,
  .scene-controls::after {
    content: '';
    flex: 1 1 0;
  }
  .pill {
    position: relative;
    flex: 0 1 auto;
    min-width: 0;
    pointer-events: auto;
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 4px 6px;
    border-radius: 12px;
  }
  .pill > * {
    flex: none;
  }
  .pill-btn {
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--_scene-text-2);
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }
  /* Buttons with a text label: the current view. */
  .pill-btn.text {
    display: flex;
    align-items: center;
    gap: 5px;
    width: auto;
    min-width: 0;
    padding: 0 10px;
    font-size: 12.5px;
    font-weight: 500;
    white-space: nowrap;
  }
  .pill-btn.text .icon {
    flex: none;
  }
  .pill-label {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .views-anchor {
    position: relative;
  }
  .views-menu {
    position: absolute;
    left: 0;
    bottom: calc(100% + 10px);
    z-index: 12;
    min-width: 170px;
    padding: 6px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    pointer-events: auto;
    color: var(--_scene-text);
  }
  /* Transparency of the surroundings: a slider on the bar (in its menu on narrow layouts). */
  .transparency {
    display: flex;
    align-items: center;
    gap: 7px;
    min-width: 0;
    height: 34px;
    padding: 0 8px 0 6px;
    color: var(--_scene-text-2);
    font-size: 12.5px;
    font-variant-numeric: tabular-nums;
  }
  .pill > .transparency {
    flex: 0 1 auto;
  }
  .transparency .icon {
    opacity: 0.8;
  }
  .transparency[data-active] .icon {
    color: var(--_scene-accent);
    opacity: 1;
  }
  .transparency input[type='range'] {
    flex: 1 1 96px;
    width: 96px;
    min-width: 48px;
    margin: 0;
    accent-color: var(--_scene-accent);
  }
  .transparency-value {
    flex: none;
    min-width: 2.6em;
    text-align: end;
  }
  .views-button .icon {
    width: 15px;
    height: 15px;
    opacity: 0.8;
  }
  .pill-btn:hover {
    background: color-mix(in srgb, var(--_scene-text) 9%, transparent);
    color: var(--_scene-text);
  }
  .pill-btn[aria-pressed='true'],
  .pill-btn[aria-expanded='true'],
  .pill-btn[data-active] {
    background: var(--_scene-accent-soft);
    color: var(--_scene-text);
  }
  .pill-btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .pill-btn:focus-visible {
    outline: 2px solid var(--_focus);
    outline-offset: 0;
  }
  .pill .sep {
    flex: none;
    width: 1px;
    height: 18px;
    margin: 0 3px;
    background: var(--_scene-line);
  }
  /* Menus above the scene controls follow the active theme. */
  .pill-popover {
    position: absolute;
    left: 50%;
    bottom: calc(100% + 10px);
    transform: translateX(-50%);
    pointer-events: auto;
    padding: 6px;
    border-radius: 12px;
    color: var(--_scene-text);
  }
  .transparency-popover {
    display: flex;
    flex-direction: column;
    gap: 2px;
    width: min(320px, calc(100cqw - 24px));
    padding: 10px 12px 4px;
  }
  .transparency-title {
    padding: 0 2px;
    font-size: 13px;
    font-weight: 500;
    color: var(--_scene-text);
  }
  .transparency-popover .transparency {
    padding: 0 2px;
  }
  .transparency-popover .transparency input[type='range'] {
    width: auto;
  }
  /* The transparency slider is on the bar; on a narrow scene a button opens it above the bar. */
  .transparency-button {
    display: none;
  }
  @container stage (min-width: 581px) {
    .transparency-popover {
      display: none;
    }
  }
  /* A narrow scene (phones, small windows): hide redundant zoom/orbit buttons — pinch/drag handles them. */
  @container stage (max-width: 580px) {
    .zoom-part,
    .rotate-part,
    .pill > .transparency {
      display: none;
    }
    .transparency-button {
      display: grid;
    }
    .scene-controls {
      left: max(10px, env(safe-area-inset-left));
      right: max(10px, env(safe-area-inset-right));
      bottom: max(10px, env(safe-area-inset-bottom));
    }
  }
  /*
   * Narrow layouts: the surroundings level at the end of the camera bar, in the same block, where
   * wide ones have the logo. The block takes the width of the scene and the level the rest of it;
   * on a scene too narrow for one row the level is the first row of the block.
   */
  .scene-controls[data-level]::before,
  .scene-controls[data-level]::after {
    display: none;
  }
  .scene-controls[data-level] > .pill {
    flex: 1 1 auto;
    max-width: 680px;
    margin: 0 auto;
  }
  .pill > .level-bar {
    display: flex;
    flex: 1 1 auto;
    align-items: center;
    gap: 2px;
    min-width: 0;
  }
  .level-bar > .pill-btn {
    width: 34px;
  }
  .level-bar .level-short {
    display: none;
  }
  /* A phone: the short label, and the separators between the camera buttons give way to the level. */
  @container stage (max-width: 540px) {
    .scene-controls[data-level] .sep:not(.level-sep),
    .level-bar .level-long {
      display: none;
    }
    .level-bar .level-short {
      display: inline;
    }
  }
  @container stage (max-width: 460px) {
    .scene-controls[data-level] > .pill {
      flex-wrap: wrap;
      justify-content: center;
      border-radius: 22px;
      padding: 6px 8px;
      row-gap: 4px;
    }
    .pill > .level-bar {
      flex-basis: 100%;
      order: -1;
    }
    .scene-controls[data-level] .level-sep {
      display: none;
    }
  }
  .level-bar > .stepper-label {
    flex: 1 1 auto;
    min-width: 0;
    padding: 0 2px;
  }
  .level-bar .stepper-level {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 12px;
    color: var(--_scene-text);
  }
  .level-bar .stepper-name {
    font-size: 11px;
    color: var(--_scene-muted);
  }
  .level-bar[data-off] .stepper-level {
    color: var(--_scene-muted);
  }
  /* A chosen level (the next selections keep it). */
  .level-bar[data-explicit] .stepper-level {
    color: var(--_scene-accent);
  }
  /* ------------------------------------------------------------------ right panel */
  aside.info {
    grid-column: 3;
    grid-row: 2;
    min-width: 0;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    scrollbar-width: thin;
    padding: 16px 16px max(16px, env(safe-area-inset-bottom));
    background: var(--_surface);
    border-left: 1px solid var(--_line);
  }
  /* The summary bar is the handle of the narrow-layout sheet only. */
  .sheet-bar {
    display: none;
  }
  .selection-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 32px;
    margin-bottom: 12px;
  }
  .selection-head > span {
    font-size: 15px;
    font-weight: 600;
    color: var(--_text);
  }
  .selection-tools {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin-bottom: 16px;
  }
  .tool-row {
    display: flex;
    gap: 8px;
  }
  .tool-row .btn {
    flex: 1 1 auto;
    min-width: 0;
    padding: 0 8px;
  }
  .tool-row .btn > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .stepper {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 2px;
    border-radius: var(--_radius);
    background: var(--_surface);
    border: 1px solid var(--_line);
  }
  .stepper .btn {
    min-width: 36px;
    min-height: 36px;
    background: transparent;
  }
  .stepper .btn:hover {
    background: var(--_surface-3);
  }
  /* Fixed layout: "Level 1 of 3" and the group names change, the buttons around them do not move. */
  .stepper-label {
    flex: 1 1 auto;
    display: flex;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    padding: 2px 4px;
    text-align: center;
    white-space: nowrap;
    line-height: 1.3;
  }
  .stepper-level {
    font-size: 13px;
    font-weight: 500;
    color: var(--_text-2);
    font-variant-numeric: tabular-nums;
  }
  .stepper-name {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 12px;
    color: var(--_muted);
  }
  .stepper[data-off] .stepper-level {
    color: var(--_muted);
  }
  /* A chosen level (the next selections keep it). */
  .stepper[data-explicit] .stepper-level {
    color: var(--_primary);
  }
  ul.cards {
    display: flex;
    flex-direction: column;
    gap: 8px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .empty-hint {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    margin: 8px 0 0;
    padding: 24px 12px;
    border: 1px dashed var(--_line);
    border-radius: var(--_radius-lg);
    text-align: center;
    font-size: 13px;
    color: var(--_muted);
  }
  .empty-hint .icon {
    width: 28px;
    height: 28px;
    color: var(--_line-strong);
  }

  /* ------------------------------------------------------------------ dialogs */
  dialog {
    width: min(720px, calc(100vw - 32px));
    max-height: min(80vh, 760px);
    padding: 0;
    border: 1px solid var(--_line);
    border-radius: 16px;
    background: var(--_surface);
    color: var(--_text);
    box-shadow: var(--_shadow-lg);
  }
  dialog::backdrop {
    background: var(--_backdrop);
  }
  .dialog-head {
    position: sticky;
    top: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 14px 16px;
    border-bottom: 1px solid var(--_line);
    background: var(--_surface);
  }
  .dialog-head h2 {
    flex: 1;
    margin: 0;
    font-size: 17px;
    font-weight: 600;
  }
  .dialog-body {
    padding: 14px 16px 18px;
    line-height: 1.5;
  }
  .dialog-body a {
    color: var(--_link);
  }
  .asset {
    padding: 12px 0;
    border-bottom: 1px solid var(--_line);
  }
  .asset h3 {
    margin: 0 0 6px;
    font-size: 15px;
  }
  .asset dl {
    display: grid;
    grid-template-columns: minmax(120px, auto) 1fr;
    gap: 4px 12px;
    margin: 0;
    font-size: 13px;
  }
  .asset dt {
    color: var(--_muted);
  }
  .asset dd {
    margin: 0;
    overflow-wrap: anywhere;
  }
  .share-url {
    display: flex;
    gap: 8px;
  }
  .share-url input {
    flex: 1;
    min-width: 0;
    min-height: 40px;
    padding: 0 12px;
    border-radius: var(--_radius);
    border: 1px solid var(--_line-strong);
    background: var(--_surface-2);
  }
  .about-hero {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    margin-bottom: 14px;
    border: 1px solid var(--_line);
    border-radius: 10px;
    background: var(--_surface-2);
  }
  .about-hero .brand-mark {
    width: 30px;
    height: 30px;
  }
  .about-hero-title {
    margin: 0;
    font-size: 15px;
    font-weight: 700;
    color: var(--_text);
  }
  .about-hero-sub {
    margin: 2px 0 0;
    font-size: 12.5px;
    color: var(--_text-2);
  }
  .about-pill {
    margin-left: auto;
    padding: 4px 10px;
    border: 1px solid color-mix(in srgb, var(--_primary) 35%, var(--_line));
    border-radius: 6px;
    background: var(--_soft);
    color: var(--_on-soft);
    font-size: 11.5px;
    font-weight: 600;
    white-space: nowrap;
  }
  .muted {
    color: var(--_muted);
  }
  .only-narrow {
    display: none !important;
  }
  .panel-backdrop {
    display: none;
  }

  /* ------------------------------------------------------------------ medium & tablet widths */
  @container (max-width: 1200px) {
    .actions .label-text,
    .brand-sub {
      display: none;
    }
    .actions .btn.action {
      padding: 0;
    }
  }
  @container (max-width: 1080px) {
    .shell {
      --_left-w: var(--_left-size, 260px);
      --_right-w: 292px;
    }
  }
  @container (max-width: 900px) {
    .brand-copy {
      display: none;
    }
  }

  /*
   * Narrow layout (phones, narrow containers), top to bottom: the header, the 3D area with the
   * camera pill and the logo, and the selection bar. The tree is a drawer; the selection details
   * open over the scene from the bar and never resize it.
   */
  @container (max-width: 820px) {
    .shell {
      display: flex;
      flex-direction: column;
    }
    .only-narrow {
      display: flex !important;
    }
    .wide-only {
      display: none !important;
    }
    .label-text {
      display: none;
    }
    header.bar {
      flex: none;
      gap: 6px;
      padding-left: max(8px, env(safe-area-inset-left));
      padding-right: max(8px, env(safe-area-inset-right));
    }
    header svitylo-anatomy-search {
      flex: 1 1 auto;
      max-width: none;
    }
    .actions {
      flex: none;
      gap: 2px;
    }
    main.stage {
      flex: 1 1 auto;
      min-height: 200px;
    }
    .shell[data-left-collapsed] > aside.panel,
    .shell[data-right-collapsed] > aside.info {
      display: flex;
    }
    .panel-backdrop {
      display: block;
      position: absolute;
      inset: 0;
      z-index: 49;
      background: rgba(6, 10, 16, 0.54);
      opacity: 0;
      pointer-events: none;
      transition: opacity 0.2s ease;
    }
    .panel-backdrop[data-open] {
      opacity: 1;
      pointer-events: auto;
    }
    aside.panel {
      position: absolute;
      z-index: 50;
      top: 0;
      bottom: 0;
      left: 0;
      width: min(88%, 380px);
      transform: translateX(-102%);
      transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0.22s step-end;
      box-shadow: 8px 0 30px rgba(0, 0, 0, 0.42);
      visibility: hidden;
      touch-action: pan-y;
      padding-top: max(10px, env(safe-area-inset-top));
      /* The notice at the foot of the drawer stays clear of the logo. */
      padding-bottom: calc(max(8px, env(safe-area-inset-bottom)) + 8px);
    }
    aside.panel[data-open] {
      transform: none;
      visibility: visible;
      transition: transform 0.22s cubic-bezier(0.2, 0.8, 0.2, 1), visibility 0s;
    }
    .panel-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 0 6px 8px;
    }
    .panel-head .close-panel {
      display: inline-flex;
      min-width: 44px;
      min-height: 44px;
    }
    .panel-tab {
      min-height: 42px;
    }
    .resize-handle {
      display: none;
    }
    aside.info,
    .shell[data-right-collapsed] > aside.info {
      flex: none;
      display: flex;
      flex-direction: column;
      /* The 56px bar plus the border above it. */
      height: calc(57px + env(safe-area-inset-bottom));
      overflow: visible;
      padding: 0 0 env(safe-area-inset-bottom);
      border-left: 0;
      border-top: 1px solid var(--_line);
    }
    .sheet-bar {
      display: flex;
      flex: none;
      align-items: center;
      gap: 6px;
      height: 56px;
      padding: 0 max(8px, env(safe-area-inset-right)) 0 max(8px, env(safe-area-inset-left));
      touch-action: none;
      overflow: hidden;
    }
    .sheet-systems-btn {
      flex: none;
      min-height: 40px;
      padding: 0 10px;
      border: 1px solid var(--_line);
      background: var(--_surface-2);
      font-size: 13px;
      font-weight: 600;
    }
    .sheet-toggle {
      flex: 1 1 auto;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-width: 0;
      height: 44px;
      padding: 0 8px;
      border: 0;
      border-radius: var(--_radius);
      background: transparent;
      color: var(--_text);
      font-size: 14px;
      font-weight: 500;
      text-align: left;
      cursor: pointer;
    }
    .sheet-toggle:disabled {
      color: var(--_muted);
      cursor: default;
    }
    .sheet-summary {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* The details open over the scene: the model never moves. */
    .sheet-body {
      display: none;
    }
    aside.info[data-open] .sheet-body {
      position: absolute;
      left: 0;
      right: 0;
      bottom: calc(57px + env(safe-area-inset-bottom));
      z-index: 45;
      display: block;
      max-height: min(44dvh, 420px);
      overflow-y: auto;
      overscroll-behavior: contain;
      -webkit-overflow-scrolling: touch;
      padding: 14px max(16px, env(safe-area-inset-right)) 16px max(16px, env(safe-area-inset-left));
      border-top: 1px solid var(--_line);
      border-radius: 16px 16px 0 0;
      background: var(--_surface);
      box-shadow: 0 -12px 32px rgba(0, 0, 0, 0.28);
    }
    .sheet-body .selection-head > span {
      display: none;
    }
    .sheet-body .selection-head {
      justify-content: flex-end;
    }
    /* While it is open, the menu covers the logo in the top corner of the scene. */
    .popover {
      position: fixed;
      top: calc(64px + env(safe-area-inset-top));
      right: 12px;
      z-index: 2147483001;
      width: min(340px, calc(100cqw - 24px));
      max-height: calc(100% - 80px);
      overflow-y: auto;
    }
    .pill-btn,
    .studio-btn,
    .btn.icon-only {
      min-width: 44px;
      min-height: 44px;
    }
    .sex-toggle {
      width: 74px;
      height: 40px;
    }
    .sex-toggle-thumb {
      width: 32px;
      height: 32px;
    }
    .sex-toggle[data-sex='female'] .sex-toggle-thumb {
      transform: translateX(34px);
    }
    .sex-toggle-opt {
      width: 33px;
      height: 32px;
    }
  }
  @media (pointer: coarse) {
    .pill-btn,
    .studio-btn,
    .btn.icon-only {
      min-width: 44px;
      min-height: 44px;
    }
    .sex-toggle {
      width: 74px;
      height: 40px;
    }
    .sex-toggle-thumb {
      width: 32px;
      height: 32px;
    }
    .sex-toggle[data-sex='female'] .sex-toggle-thumb {
      transform: translateX(34px);
    }
    .sex-toggle-opt {
      width: 33px;
      height: 32px;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    aside.panel,
    .btn,
    input.switch,
    input.switch::after,
    .progress-line > span {
      transition: none;
    }
  }
  @media (prefers-reduced-transparency: reduce) {
    .card,
    .glass {
      background: var(--_scene-surface-solid);
      -webkit-backdrop-filter: none;
      backdrop-filter: none;
    }
  }

  /* ---------------------------------------------------------------- layout="embed" */
  :host([layout='embed']) {
    height: var(--svitylo-anatomy-embed-height, 420px);
    min-height: 200px;
    border-radius: var(--_radius-lg);
  }
  :host([layout='embed'][data-pseudo-fullscreen]) {
    height: 100dvh;
    border-radius: 0;
  }
  /* In place the embed is only the scene; opened, it becomes the full atlas. */
  :host([layout='embed']:not([data-expanded])) .shell {
    display: block;
  }
  :host([layout='embed']:not([data-expanded])) main.stage {
    height: 100%;
  }
  :host([layout='embed']:not([data-expanded])) header.bar,
  :host([layout='embed']:not([data-expanded])) aside.panel,
  :host([layout='embed']:not([data-expanded])) aside.info,
  :host([layout='embed']:not([data-expanded])) .scene-controls,
  :host([layout='embed']:not([data-expanded])) .studio-bar,
  :host([layout='embed']:not([data-expanded])) .mode-hint-chip,
  :host([layout='embed']:not([data-expanded])) .systems-dock,
  :host([layout='embed']:not([data-expanded])) .compass-hud,
  :host([layout='embed']:not([data-expanded])) .hover-hud,
  :host([layout='embed']:not([data-expanded])) .quiz-banner,
  :host([layout='embed']:not([data-expanded])) .labels3d-layer,
  :host([layout='embed']:not([data-expanded])) .draw-canvas,
  :host([layout='embed']:not([data-expanded])) .draw-toolbar {
    display: none;
  }
  .embed-bar {
    position: absolute;
    top: 10px;
    left: 10px;
    right: 10px;
    z-index: 4;
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 8px;
    pointer-events: none;
  }
  .embed-bar > * {
    pointer-events: auto;
  }
  .embed-chip {
    min-width: 0;
    max-width: 60%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    padding: 7px 12px;
    border-radius: 999px;
    font-size: 13px;
  }
  .embed-latin {
    font-style: italic;
    color: var(--_scene-muted);
  }
  .embed-actions {
    display: flex;
    gap: 2px;
    padding: 3px;
    border-radius: 999px;
  }
  .embed-actions .pill-btn {
    width: auto;
    min-width: 36px;
    height: 36px;
    padding: 0 8px;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 13px;
    font-weight: 500;
  }
  .embed-placeholder {
    position: relative;
    display: grid;
    place-items: center;
    height: 100%;
    padding: 16px 16px 60px;
    border-radius: inherit;
    background: radial-gradient(120% 90% at 50% 35%, var(--_scene-mid) 0%, var(--_scene) 70%);
    overflow: hidden;
  }
  .embed-start {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    max-width: min(420px, 100%);
    padding: 20px 24px;
    border-radius: 16px;
    font: inherit;
    cursor: pointer;
  }
  .embed-start:hover {
    background: var(--_scene-surface);
  }
  .embed-start .icon {
    width: 36px;
    height: 36px;
    color: var(--_scene-accent);
  }
  .embed-title {
    font-size: 16px;
    font-weight: 600;
    text-align: center;
    overflow-wrap: anywhere;
  }
  .embed-cta {
    display: inline-flex;
    align-items: center;
    min-height: 40px;
    padding: 0 18px;
    border-radius: var(--_radius);
    background: var(--_scene-accent);
    color: #ffffff;
    font-weight: 600;
  }

  /* ------------------------------------------------------------------ panel tabs, bookmarks & quiz */
  .panel-navigation {
    flex: none;
    container-name: panel-tabs;
    container-type: inline-size;
  }
  .panel-tabs {
    flex: none;
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 2px;
    padding: 3px;
    border-radius: 10px;
    background: var(--_surface-3);
    border: 1px solid var(--_line);
  }
  .panel-tab {
    position: relative;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 38px;
    padding: 0 6px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--_muted);
    font-size: 12px;
    font-weight: 550;
    line-height: 1.2;
    cursor: pointer;
    white-space: normal;
    overflow: hidden;
    transition: background-color 0.14s ease, color 0.14s ease;
  }
  .panel-tab-label {
    max-width: 100%;
    text-align: center;
  }
  .panel-tab-icon {
    display: inline-flex;
    align-items: center;
  }
  .panel-tab:hover {
    color: var(--_text);
    background: rgba(127, 127, 127, 0.06);
  }
  .panel-tab[aria-selected='true'] {
    background: var(--_surface);
    color: var(--_text);
    font-weight: 600;
    box-shadow: var(--_shadow);
  }
  .panel-tab-icon .icon {
    width: 15px;
    height: 15px;
  }
  .panel-tab-count {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 16px;
    height: 16px;
    padding: 0 4px;
    border-radius: 999px;
    background: var(--_soft);
    color: var(--_on-soft);
    font-size: 10px;
    font-variant-numeric: tabular-nums;
    font-weight: 700;
    line-height: 1;
  }
  @container panel-tabs (min-width: 360px) {
    .panel-tabs {
      grid-template-columns: repeat(4, minmax(0, 1fr));
    }
    .panel-tab {
      min-height: 38px;
      white-space: nowrap;
    }
  }
  @container panel-tabs (max-width: 260px) {
    .panel-tab {
      gap: 3px;
      min-height: 36px;
      padding: 0 3px;
      font-size: 11px;
    }
    .panel-tab-icon {
      display: none;
    }
  }
  @container panel-content (min-width: 430px) {
    .systems-grid,
    .regions-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  .panel-subview {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    scrollbar-width: thin;
    container-name: panel-content;
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 2px;
  }
  .bookmarks-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .bookmarks-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .bookmark-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 4px 4px 8px;
    border-radius: 8px;
    border: 1px solid var(--_line);
    background: var(--_surface-2);
  }
  .bookmark-row:hover {
    background: var(--_surface-3);
  }
  .bookmark-go {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: center;
    gap: 8px;
    border: 0;
    padding: 4px 2px;
    background: transparent;
    text-align: left;
    cursor: pointer;
    color: var(--_text);
  }
  .bookmark-text {
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .bookmark-name {
    font-size: 13px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .bookmark-sys {
    font-size: 11.5px;
    color: var(--_muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sys-swatch {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.14);
  }
  .quiz-panel {
    gap: 12px;
  }
  .quiz-card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 12px;
    border-radius: 10px;
    border: 1px solid var(--_line);
    background: var(--_surface-2);
  }
  .quiz-card h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
  }
  .quiz-label {
    display: flex;
    flex-direction: column;
    gap: 4px;
    font-size: 12.5px;
    color: var(--_text-2);
  }
  .quiz-select {
    min-height: 36px;
    padding: 0 8px;
    border: 1px solid var(--_line-strong);
    border-radius: var(--_radius);
    background: var(--_surface);
    color: var(--_text);
    font-size: 13px;
  }
  .quiz-modes {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
  .quiz-mode-btn {
    min-height: 34px;
    padding: 0 8px;
    border: 1px solid var(--_line);
    border-radius: 8px;
    background: var(--_surface);
    color: var(--_text-2);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }
  .quiz-mode-btn[aria-pressed='true'] {
    background: var(--_soft);
    border-color: var(--_primary);
    color: var(--_on-soft);
    font-weight: 600;
  }
  .quiz-score {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    color: var(--_text-2);
  }
  .quiz-prompt {
    margin: 0;
    font-size: 13.5px;
    font-weight: 600;
    line-height: 1.4;
    color: var(--_text);
  }
  .quiz-choices {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .quiz-choice {
    width: 100%;
    padding: 8px 10px;
    border: 1px solid var(--_line);
    border-radius: 8px;
    background: var(--_surface);
    color: var(--_text);
    font-size: 13px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.12s ease, border-color 0.12s ease;
  }
  .quiz-choice:hover:not(:disabled) {
    background: var(--_surface-3);
    border-color: var(--_line-strong);
  }
  .quiz-choice[data-state='correct'] {
    background: #def7ec;
    border-color: #0e9f6e;
    color: #03543f;
  }
  .quiz-choice[data-state='wrong'] {
    background: var(--_danger-soft);
    border-color: var(--_danger);
    color: var(--_on-danger-soft);
  }
  :host([theme='dark']) .quiz-choice[data-state='correct'] {
    background: #064e3b;
    border-color: #10b981;
    color: #a7f3d0;
  }
  .quiz-feedback {
    margin: 0;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 12.5px;
    font-weight: 500;
    background: var(--_surface-3);
    color: var(--_text);
  }
  .quiz-feedback[data-ok='true'] {
    background: #def7ec;
    color: #03543f;
  }
  .quiz-feedback[data-ok='false'] {
    background: var(--_danger-soft);
    color: var(--_on-danger-soft);
  }
  :host([theme='dark']) .quiz-feedback[data-ok='true'] {
    background: #064e3b;
    color: #a7f3d0;
  }
  .quiz-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }

  /* ------------------------------------------------------------------ empty card quick systems */
  .quick-systems-wrap {
    margin-top: 16px;
    padding-top: 14px;
    border-top: 1px solid var(--_scene-line);
  }
  .quick-systems-title {
    margin: 0 0 10px;
    font-size: 11.5px;
    font-weight: 600;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--_scene-muted);
  }
  .quick-systems {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
  .quick-sys-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 36px;
    padding: 0 10px;
    border: 1px solid var(--_scene-line);
    border-radius: 9px;
    background: color-mix(in srgb, var(--_scene-text) 4%, transparent);
    color: var(--_scene-text-2);
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.14s ease, border-color 0.14s ease;
  }
  .quick-sys-btn:hover {
    background: color-mix(in srgb, var(--_scene-text) 8%, transparent);
    border-color: var(--_line-strong);
    color: var(--_scene-text);
  }
  .quick-sys-btn span {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  /* ------------------------------------------------------------------ floating studio bar & clip popover */
  .studio-bar {
    position: absolute;
    top: 12px;
    left: 12px;
    z-index: 4;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 2px;
    max-width: calc(100cqw - 104px);
    padding: 4px;
    border-radius: 10px;
    pointer-events: auto;
  }
  .studio-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 5px;
    min-width: 32px;
    height: 34px;
    padding: 0 8px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--_scene-text-2);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }
  .studio-btn .icon {
    width: 17px;
    height: 17px;
  }
  .studio-btn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--_scene-text) 8%, transparent);
    color: var(--_scene-text);
  }
  .studio-btn[aria-pressed='true'],
  .studio-btn[aria-expanded='true'],
  .studio-btn[data-active] {
    background: var(--_scene-accent-soft);
    color: var(--_scene-text);
  }
  .studio-btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .studio-sep {
    width: 1px;
    height: 18px;
    margin: 0 2px;
    background: var(--_scene-line);
  }
  .stage[data-has-studio] > .status {
    top: 56px;
  }
  .clip-popover {
    position: absolute;
    top: var(--_pop-top, 60px);
    left: min(var(--_pop-left, 56px), calc(100cqw - 332px));
    z-index: 20;
    width: min(320px, calc(100cqw - 24px));
    max-width: calc(100cqw - 24px);
    max-height: min(56cqb, 360px);
    overflow: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 12px;
    border-radius: 14px;
    display: flex;
    flex-direction: column;
    gap: 10px;
    color: var(--_scene-text);
    box-shadow: var(--_shadow-lg);
    pointer-events: auto;
  }
  @container stage (max-width: 680px) {
    .clip-popover {
      top: max(78px, var(--_pop-top, 78px));
      left: max(10px, env(safe-area-inset-left));
      right: max(10px, env(safe-area-inset-right));
      width: auto;
      max-width: 360px;
      margin-inline: auto;
      max-height: min(54cqb, 340px);
      padding: 12px;
    }
    .clip-sliders {
      grid-template-columns: 1fr;
      gap: 8px;
    }
  }
  .clip-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .clip-head strong {
    font-size: 13px;
    font-weight: 600;
    color: var(--_scene-text);
  }
  .clip-axis {
    display: flex;
    flex-direction: column;
    gap: 5px;
  }
  .clip-axis-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 12px;
    color: var(--_scene-text-2);
    font-variant-numeric: tabular-nums;
  }
  .clip-sliders {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .clip-sliders label {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-size: 11px;
    color: var(--_scene-muted);
  }
  .clip-sliders input[type='range'] {
    width: 100%;
    margin: 0;
    accent-color: var(--_scene-accent);
  }

  /* ------------------------------------------------------------------ floating systems dock */
  .systems-dock {
    position: absolute;
    left: 12px;
    top: 50%;
    transform: translateY(-50%);
    z-index: 4;
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 5px;
    border-radius: 10px;
    pointer-events: auto;
  }
  .dock-btn {
    position: relative;
    display: grid;
    place-items: center;
    width: 34px;
    height: 34px;
    padding: 0;
    border: 1px solid transparent;
    border-radius: 9px;
    background: transparent;
    color: var(--_scene-muted);
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease, border-color 0.12s ease;
  }
  .dock-btn .icon {
    width: 18px;
    height: 18px;
  }
  .dock-btn:hover {
    background: color-mix(in srgb, var(--_scene-text) 8%, transparent);
    color: var(--_scene-text);
  }
  .dock-btn[data-state='opaque'],
  .dock-btn[data-state='mixed'],
  .dock-btn[data-state='ghost'] {
    background: color-mix(in srgb, var(--_scene-text) 10%, transparent);
    color: var(--_scene-text);
  }
  .dock-dot {
    position: absolute;
    bottom: 3px;
    right: 3px;
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 1px solid var(--_scene-surface-solid);
  }
  .dock-btn[data-state='absent'] .dock-dot,
  .dock-btn[data-state='hidden'] .dock-dot {
    opacity: 0.45;
  }
  .dock-tip {
    position: absolute;
    left: calc(100% + 10px);
    top: 50%;
    transform: translateY(-50%);
    padding: 5px 10px;
    border-radius: 8px;
    background: var(--_scene-surface-solid);
    border: 1px solid var(--_scene-line);
    color: var(--_scene-text);
    font-size: 12px;
    font-weight: 500;
    white-space: nowrap;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.12s ease;
    box-shadow: var(--_shadow-lg);
  }
  .dock-btn:hover .dock-tip,
  .dock-btn:focus-visible .dock-tip {
    opacity: 1;
  }

  /* ------------------------------------------------------------------ orientation compass HUD */
  .compass-hud {
    position: absolute;
    top: 12px;
    right: 14px;
    z-index: 4;
    width: 72px;
    height: 72px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    pointer-events: auto;
  }
  .compass-ring {
    position: relative;
    width: 100%;
    height: 100%;
  }
  .compass-axis {
    position: absolute;
    width: 20px;
    height: 20px;
    margin: -10px 0 0 -10px;
    border: 0;
    border-radius: 50%;
    background: color-mix(in srgb, var(--_scene-text) 12%, transparent);
    color: var(--_scene-text);
    font-size: 10px;
    font-weight: 700;
    line-height: 20px;
    text-align: center;
    padding: 0;
    cursor: pointer;
    transition: background-color 0.12s ease, transform 0.08s linear;
  }
  .compass-axis:hover,
  .compass-axis[aria-pressed='true'] {
    background: var(--_scene-accent);
    color: #ffffff;
  }
  .compass-axis[data-front='false'] {
    opacity: 0.42;
    transform: scale(0.84);
  }

  /* ------------------------------------------------------------------ live hover HUD & floating quiz banner */
  .hover-hud {
    position: absolute;
    left: 50%;
    bottom: 66px;
    transform: translateX(-50%);
    z-index: 4;
    display: inline-flex;
    align-items: center;
    gap: 8px;
    max-width: min(440px, calc(100cqw - 32px));
    padding: 6px 12px;
    border-radius: 999px;
    font-size: 12.5px;
    pointer-events: none;
  }
  .hover-hud-name {
    font-weight: 600;
    color: var(--_scene-text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .hover-hud-latin {
    font-style: italic;
    color: var(--_scene-muted);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .quiz-banner {
    position: absolute;
    top: 56px;
    left: 50%;
    transform: translateX(-50%);
    z-index: 4;
    display: flex;
    align-items: center;
    gap: 10px;
    max-width: min(520px, calc(100cqw - 140px));
    padding: 8px 14px;
    border-radius: 12px;
    font-size: 13px;
    pointer-events: auto;
  }
  .quiz-banner-text {
    min-width: 0;
    font-weight: 500;
    color: var(--_scene-text);
  }
  .quiz-banner-score {
    flex: none;
    font-size: 12px;
    font-variant-numeric: tabular-nums;
    color: var(--_scene-accent);
    font-weight: 600;
  }

  @container stage (max-width: 680px) {
    .studio-bar {
      left: max(8px, env(safe-area-inset-left));
      top: 10px;
      flex-wrap: nowrap;
      overflow-x: auto;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: none;
      max-width: calc(100cqw - 82px);
      padding: 3px;
      gap: 1px;
      border-radius: 999px;
    }
    .studio-bar::-webkit-scrollbar {
      display: none;
    }
    .studio-btn .studio-label {
      display: none;
    }
    .studio-btn {
      flex: none;
      padding: 0;
      min-width: 38px;
      width: 38px;
      min-height: 40px;
      height: 40px;
    }
    .studio-sep {
      flex: none;
      margin: 0 1px;
    }
  }
  @container stage (max-width: 400px) {
    .studio-btn {
      min-width: 35px;
      width: 35px;
      min-height: 38px;
      height: 38px;
    }
  }
  @container stage (max-width: 680px) {
    .compass-hud {
      width: 64px;
      height: 64px;
      top: 8px;
      right: 8px;
    }
    .compass-axis {
      width: 19px;
      height: 19px;
      margin: -9.5px 0 0 -9.5px;
      font-size: 9.5px;
      line-height: 19px;
    }
    .systems-dock {
      display: none;
    }
    .hover-hud {
      bottom: 72px;
    }
    .quiz-banner {
      top: 62px;
      max-width: calc(100cqw - 96px);
    }
    .mode-hint-chip {
      top: 56px;
      left: max(8px, env(safe-area-inset-left));
      max-width: calc(100cqw - 16px);
      padding: 5px 6px 5px 10px;
    }
  }

  /* ------------------------------------------------------------------ visual systems & parts explorer */
  .systems-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 8px;
  }
  .sys-card {
    display: flex;
    align-items: flex-start;
    gap: 8px;
    padding: 10px;
    border: 1px solid var(--_line);
    border-radius: 12px;
    background: var(--_surface-2);
    transition: background-color 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
  }
  .sys-card:hover {
    border-color: var(--_line-strong);
    background: var(--_surface);
  }
  .sys-card[data-active='true'] {
    border-color: var(--_primary);
    background: color-mix(in srgb, var(--_soft) 30%, var(--_surface));
  }
  .sys-card-icon {
    display: grid;
    place-items: center;
    width: 30px;
    height: 30px;
    flex: none;
    padding: 0;
    border: 0;
    border-radius: 9px;
    background: var(--_surface-3);
    color: inherit;
  }
  .sys-card-icon .icon {
    width: 18px;
    height: 18px;
  }
  .sys-card-btns {
    display: inline-flex;
    align-items: center;
    gap: 2px;
  }
  .sys-mini-btn {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    padding: 0;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--_muted);
    cursor: pointer;
  }
  .sys-mini-btn:hover {
    background: var(--_surface-3);
    color: var(--_text);
  }
  .sys-mini-btn[data-active='true'] {
    color: var(--_primary);
    background: var(--_soft);
  }
  .sys-mini-btn .icon {
    width: 16px;
    height: 16px;
  }
  .sys-card-body {
    flex: 1;
    min-width: 0;
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 0;
    border: 0;
    background: transparent;
    text-align: left;
    color: inherit;
    cursor: pointer;
  }
  .sys-card-text {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding-top: 1px;
  }
  .sys-card-title {
    font-size: 13px;
    font-weight: 600;
    line-height: 1.25;
    color: var(--_text);
  }
  .sys-card-meta {
    font-size: 11px;
    color: var(--_muted);
    font-variant-numeric: tabular-nums;
  }
  .sys-card-toggle {
    flex: none;
    margin-left: auto;
  }
  .panel-section-hint {
    margin: 0;
    font-size: 12px;
    line-height: 1.4;
    color: var(--_muted);
  }
  .regions-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-top: 10px;
    border-top: 1px solid var(--_line);
  }
  .regions-title,
  .panel-section-label {
    margin: 0;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    color: var(--_muted);
  }
  .regions-grid {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: 6px;
  }
  .region-btn {
    display: flex;
    align-items: center;
    min-height: 36px;
    padding: 6px 10px;
    border: 1px solid var(--_line);
    border-radius: 8px;
    background: var(--_surface-2);
    color: var(--_text);
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.12s ease, border-color 0.12s ease;
  }
  .region-btn:hover {
    background: var(--_surface-3);
    border-color: var(--_line-strong);
  }

  /* ------------------------------------------------------------------ system parts drill-down */
  .sys-browser-head {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding-bottom: 8px;
    border-bottom: 1px solid var(--_line);
  }
  .sys-browser-nav {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 6px;
  }
  .sys-browser-title-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }
  .sys-browser-title-row h3 {
    margin: 0;
    font-size: 14px;
    font-weight: 600;
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .sys-browser-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .sys-filter-input {
    width: 100%;
    box-sizing: border-box;
    min-height: 34px;
    padding: 0 10px;
    border: 1px solid var(--_line-strong);
    border-radius: 8px;
    background: var(--_surface);
    color: var(--_text);
    font-size: 13px;
  }
  .parts-list {
    display: flex;
    flex-direction: column;
    gap: 4px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .part-row {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 5px 6px;
    border: 1px solid var(--_line);
    border-radius: 8px;
    background: var(--_surface-2);
  }
  .part-row:hover {
    background: var(--_surface-3);
  }
  .part-go {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 1px;
    padding: 2px 4px;
    border: 0;
    background: transparent;
    text-align: left;
    color: var(--_text);
    cursor: pointer;
  }
  .part-name {
    font-size: 13px;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .part-meta {
    font-size: 11px;
    color: var(--_muted);
    font-variant-numeric: tabular-nums;
  }

  /* ------------------------------------------------------------------ tree toolbar & depth peel popover */
  .tree-toolbar {
    flex: none;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 4px 2px 8px;
  }
  .tree-toolbar-hint {
    margin: 0;
    min-width: 0;
    font-size: 12px;
    color: var(--_muted);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tree-filter-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-height: 28px;
    padding: 0 9px;
    border: 1px solid var(--_line);
    border-radius: 7px;
    background: var(--_surface-2);
    color: var(--_text-2);
    font-size: 12px;
    font-weight: 500;
    cursor: pointer;
  }
  .tree-filter-btn[aria-pressed='true'] {
    background: var(--_soft);
    border-color: var(--_primary);
    color: var(--_on-soft);
    font-weight: 600;
  }
  .tree-filter-btn .icon {
    width: 13px;
    height: 13px;
  }
  .depth-popover,
  .tools-popover {
    position: absolute;
    top: var(--_pop-top, 60px);
    left: min(var(--_pop-left, 56px), calc(100cqw - 272px));
    z-index: 20;
    width: min(260px, calc(100cqw - 24px));
    max-height: min(56cqb, 360px);
    overflow-y: auto;
    overscroll-behavior: contain;
    -webkit-overflow-scrolling: touch;
    padding: 8px;
    border-radius: 14px;
    display: flex;
    flex-direction: column;
    gap: 4px;
    color: var(--_scene-text);
    box-shadow: var(--_shadow-lg);
    pointer-events: auto;
  }
  .tools-popover {
    left: auto;
    right: max(12px, var(--_pop-right, 12px));
    width: min(240px, calc(100cqw - 24px));
  }
  .tool-opt-label {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .tool-opt-label .icon {
    width: 17px;
    height: 17px;
    flex: none;
  }
  .mode-hint-chip {
    position: absolute;
    top: 60px;
    left: 12px;
    z-index: 4;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: calc(100cqw - 104px);
    padding: 5px 6px 5px 12px;
    border-radius: 999px;
    font-size: 12.5px;
    pointer-events: auto;
  }
  .mode-hint-text {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 500;
    color: var(--_scene-text);
  }
  .mode-hint-chip .btn {
    min-height: 28px;
    border-radius: 999px;
  }
  @container stage (max-width: 680px) {
    .depth-popover,
    .tools-popover {
      top: max(78px, var(--_pop-top, 78px));
      left: max(10px, env(safe-area-inset-left));
      right: max(10px, env(safe-area-inset-right));
      width: auto;
      max-width: 300px;
      padding: 8px;
    }
    .tools-popover {
      left: auto;
      margin-left: auto;
      width: min(260px, calc(100cqw - 20px));
    }
    .depth-opt {
      min-height: 44px;
      padding: 0 12px;
      font-size: 13.5px;
    }
  }
  .depth-opt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    min-height: 34px;
    padding: 0 10px;
    border: 0;
    border-radius: 8px;
    background: transparent;
    color: var(--_scene-text-2);
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
  }
  .depth-opt:hover {
    background: color-mix(in srgb, var(--_scene-text) 8%, transparent);
    color: var(--_scene-text);
  }
  .depth-opt[aria-pressed='true'] {
    background: var(--_scene-accent-soft);
    color: var(--_scene-text);
    font-weight: 600;
  }

  /* ------------------------------------------------------------------ dock quick action menu */
  .dock-menu {
    position: absolute;
    left: calc(100% + 10px);
    z-index: 7;
    min-width: 170px;
    padding: 6px;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .dock-menu-title {
    padding: 4px 8px 6px;
    font-size: 11.5px;
    font-weight: 600;
    color: var(--_scene-muted);
    border-bottom: 1px solid var(--_scene-line);
    margin-bottom: 2px;
  }
  .dock-menu-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    min-height: 32px;
    padding: 0 8px;
    border: 0;
    border-radius: 7px;
    background: transparent;
    color: var(--_scene-text);
    font-size: 12.5px;
    text-align: left;
    cursor: pointer;
  }
  .dock-menu-btn:hover {
    background: color-mix(in srgb, var(--_scene-text) 8%, transparent);
  }

  /* ------------------------------------------------------------------ saved views tab */
  .views-save-form {
    display: flex;
    gap: 6px;
  }
  .views-save-form input {
    flex: 1;
    min-width: 0;
    min-height: 36px;
    padding: 0 10px;
    border: 1px solid var(--_line-strong);
    border-radius: 8px;
    background: var(--_surface);
    color: var(--_text);
    font-size: 13px;
  }
  .views-list {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .view-card {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 8px 10px;
    border: 1px solid var(--_line);
    border-radius: 10px;
    background: var(--_surface-2);
  }
  .view-card-info {
    min-width: 0;
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .view-card-title {
    font-size: 13px;
    font-weight: 600;
    color: var(--_text);
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .view-card-meta {
    font-size: 11.5px;
    color: var(--_muted);
    font-variant-numeric: tabular-nums;
  }
  .view-card-actions {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    flex: none;
  }

  /* ------------------------------------------------------------------ 3D floating labels overlay */
  .labels3d-layer {
    position: absolute;
    inset: 0;
    z-index: 3;
    pointer-events: none;
    overflow: hidden;
  }
  .labels3d-svg {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
  }
  .label3d-pin {
    position: absolute;
    transform: translate(12px, -50%);
    max-width: 185px;
    padding: 4px 8px;
    border-radius: 6px;
    border: 1px solid var(--_scene-line);
    background: var(--_scene-surface-solid);
    color: var(--_scene-text);
    font-size: 11.5px;
    font-weight: 600;
    line-height: 1.25;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    cursor: pointer;
    pointer-events: auto;
    box-shadow: var(--_shadow);
  }
  .label3d-pin[data-selected='true'] {
    border-color: var(--_scene-accent);
    background: var(--_scene-accent);
    color: #ffffff;
  }

  /* ------------------------------------------------------------------ 2D whiteboard annotation layer */
  .draw-canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 3;
    pointer-events: none;
  }
  .draw-canvas[data-active='true'] {
    pointer-events: auto;
    cursor: crosshair;
    touch-action: none;
  }
  .draw-toolbar {
    position: absolute;
    top: 60px;
    left: 12px;
    z-index: 5;
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 6px;
    border-radius: 12px;
    pointer-events: auto;
  }
  .color-swatch {
    width: 18px;
    height: 18px;
    padding: 0;
    border: 2px solid transparent;
    border-radius: 50%;
    cursor: pointer;
  }
  .color-swatch[aria-pressed='true'] {
    border-color: #ffffff;
    transform: scale(1.14);
  }

  /* ------------------------------------------------------------------ snapshot modal */
  dialog.snapshot-dialog {
    width: min(460px, calc(100vw - 24px));
    padding: 0;
    border: 1px solid var(--_line);
    border-radius: 14px;
    background: var(--_surface);
    color: var(--_text);
    box-shadow: var(--_shadow-lg);
  }
  dialog.snapshot-dialog::backdrop {
    background: rgba(8, 12, 22, 0.72);
  }
  .snapshot-preview-wrap {
    display: grid;
    place-items: center;
    min-height: 180px;
    max-height: 260px;
    overflow: hidden;
    border: 1px solid var(--_line);
    border-radius: 10px;
    background:
      linear-gradient(45deg, var(--_surface-3) 25%, transparent 25%),
      linear-gradient(-45deg, var(--_surface-3) 25%, transparent 25%),
      linear-gradient(45deg, transparent 75%, var(--_surface-3) 75%),
      linear-gradient(-45deg, transparent 75%, var(--_surface-3) 75%);
    background-size: 16px 16px;
    background-position: 0 0, 0 8px, 8px -8px, -8px 0;
  }
  .snapshot-preview-wrap img {
    max-width: 100%;
    max-height: 256px;
    object-fit: contain;
    display: block;
  }
  .snapshot-controls {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  @container stage (max-width: 540px) {
    .hover-hud {
      display: none;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .panel-tab,
    .quiz-choice,
    .quick-sys-btn,
    .studio-btn,
    .dock-btn,
    .dock-tip,
    .compass-axis,
    .sys-card,
    .region-btn {
      transition: none;
    }
  }
`;
