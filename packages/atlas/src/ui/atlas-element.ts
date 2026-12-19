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
import { LitElement, html, nothing, svg, type PropertyValues } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { cssProps } from './css-props.js';
import dataPackage from '@authorod/svitylo-3d-anatomy-data/package.json' with { type: 'json' };
import { AtlasCatalog } from '../core/catalog/catalog.js';
import { isStructureVisibleForSex, type AnatomySex } from '../core/catalog/sex.js';
import { AtlasError, isAtlasError, toAtlasError, type AtlasErrorCode } from '../core/errors.js';
import type { AtlasEventMap, ProgressEvent, SurroundingsInfo } from '../core/events.js';
import { STANDARD_VIEWS, type StandardView } from '../core/render/camera-rig.js';
import { AtlasViewer, isWebGL2Available, type ClipRange, type InteractionMode, type OperationResult } from '../core/viewer.js';
import {
  TRANSPARENCY_RANGE,
  decodeState,
  encodeState,
  type Lang,
  type Quality,
  type ViewState,
} from '../schema/index.js';
import { resolveStrings, type UiLang, type UiStrings } from './i18n.js';
import { SYSTEM_ICONS, icons } from './icons.js';
import { defineAtlasInfo, type InfoAction } from './info.js';
import {
  BODY_REGIONS,
  DEPTH_LAYERS,
  DRAW_COLORS,
  renderStrokesToContext,
  staggerProjectedLabels,
  type BodyRegionPreset,
  type DepthLayerPreset,
  type DrawStroke,
  type DrawTool,
  type ProjectedLabelItem,
  type RawProjectedPoint,
  type SavedAnatomyView,
} from './presets.js';
import { defineAtlasSearch, type AtlasSearch } from './search.js';
import { embedLimits, registerEmbed, sharedCatalog, touchEmbed, unregisterEmbed, type ActiveEmbed } from './shared.js';
import { elementStyles } from './styles.js';
import { defineAtlasTree, type AtlasTree, type DisplayState, type LoadState, type TreeStateProvider } from './tree.js';

export const DEFAULT_DATA_VERSION: string = dataPackage.version;
export const DEFAULT_DATA_URL = `/anatomy-data/${DEFAULT_DATA_VERSION}/`;

const LANGS: Lang[] = ['uk', 'la', 'en', 'es'];
/** Languages offered by the language control; Latin is a separate toggle shown alongside. */
const MAIN_LANGS = ['en', 'es'] as const;

/** Ukrainian stays readable from legacy links, but is no longer offered by the controls. */
const isUiLang = (value: unknown): value is UiLang => value === 'uk' || value === 'en' || value === 'es';

type PanelTab = 'systems' | 'tree' | 'saved' | 'quiz';
type SavedTab = 'pins' | 'views';
type QuizMode = 'identify' | 'locate';

interface SnapshotState {
  open: boolean;
  transparent: boolean;
  includeOverlays: boolean;
  dataUrl: string | null;
}

interface QuizState {
  active: boolean;
  mode: QuizMode;
  system: string;
  targetId: string | null;
  choices: string[];
  selectedChoice: string | null;
  answered: boolean;
  revealed: boolean;
  isCorrect: boolean | null;
  correct: number;
  total: number;
  streak: number;
  bestStreak: number;
  loadingTarget: boolean;
}

const BOOKMARKS_KEY = 'svitylo.anatomy.bookmarks.v1';
const SAVED_VIEWS_KEY = 'svitylo.anatomy.views.v1';
const QUIZ_STATS_KEY = 'svitylo.anatomy.quiz.v1';
const THEME_KEY = 'svitylo.anatomy.theme.v1';
const LAYOUT_KEY = 'svitylo.anatomy.layout.v1';

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota / privacy restrictions
  }
}

interface Notice {
  kind: 'error' | 'info';
  message: string;
  code?: AtlasErrorCode;
  retry?: 'files' | 'catalog' | 'context' | null;
}

/** Builds the link for a shared state; receives the encoded payload and the state object. */
export type ShareUrlBuilder = (encodedState: string, state: ViewState) => string;

/**
 * `<svitylo-anatomy>` — the full atlas as a standard web component (Shadow DOM, Lit).
 *
 * Attributes: `data-url`, `lang` (en | uk; `la` = the interface language plus Latin), `latin`
 * (Latin names alongside), `ui-lang` (en | uk; default: follows `lang`), `uk-names`
 * (any | reviewed: whether unreviewed Ukrainian names are shown, marked as drafts; read when
 * metadata loads), `quality` (standard | economy), `layout` (full | embed), `state` (encoded view
 * state of a link), `share-base-url`, `pick-ghost` (read when the viewer is created).
 * Embed attributes: `structure`, `system`, `surroundings`, `view` (used without `state`),
 * `label`, `height`, `autoload`.
 * Properties: `strings` (UI text overrides), `shareUrlBuilder`, `dataUrlResolver`.
 *
 * Registering the element loads nothing. Connecting it loads metadata and dictionaries only;
 * geometry is requested after a user action or when a shared state is applied. An embed requests
 * nothing until the reader starts it.
 * DOM events: `anatomy:select|hover|visibility|surroundings|camera|statechange|progress|ready|error|expand`
 * (bubbles, composed).
 */
export class SvityloAnatomyElement extends LitElement implements ActiveEmbed {
  /**
   * Embeds that may hold a 3D scene at the same time on a page (default 4). Starting one more
   * returns the least recently used embed to its placeholder; its view is restored on return.
   */
  static get maxActiveEmbeds(): number {
    return embedLimits.maxActive;
  }
  static set maxActiveEmbeds(value: number) {
    embedLimits.maxActive = value;
  }

  static override properties = {
    dataUrl: { type: String, attribute: 'data-url' },
    termLang: { type: String, attribute: 'lang' },
    uiLang: { type: String, attribute: 'ui-lang' },
    latin: { type: Boolean },
    theme: { type: String, reflect: true },
    ukNames: { type: String, attribute: 'uk-names' },
    quality: { type: String },
    sex: { type: String, reflect: true },
    layout: { type: String, reflect: true },
    state: { type: String },
    structure: { type: String },
    system: { type: String },
    surroundingsLevel: { type: Number, attribute: 'surroundings' },
    view: { type: String },
    label: { type: String },
    embedHeight: { type: Number, attribute: 'height' },
    autoload: { type: Boolean },
    shareBaseUrl: { type: String, attribute: 'share-base-url' },
    pickGhost: { type: Boolean, attribute: 'pick-ghost' },
    strings: { attribute: false },
    shareUrlBuilder: { attribute: false },
    dataUrlResolver: { attribute: false },
    phase: { state: true },
    fatal: { state: true },
    notice: { state: true },
    progress: { state: true },
    selection: { state: true },
    revision: { state: true },
    panelOpen: { state: true },
    announcement: { state: true },
    fullscreen: { state: true },
    contextLost: { state: true },
    expandedCards: { state: true },
    sheetOpen: { state: true },
    currentQuality: { state: true },
    currentLang: { state: true },
    currentSex: { state: true },
    currentUi: { state: true },
    currentLatin: { state: true },
    activated: { state: true },
    expanded: { state: true },
    leftCollapsed: { state: true },
    rightCollapsed: { state: true },
    leftWidth: { state: true },
    settingsOpen: { state: true },
    toolsOpen: { state: true },
    viewsOpen: { state: true },
    sourcesOpen: { state: true },
    transparencyOpen: { state: true },
    currentView: { state: true },
    narrow: { state: true },
    panelTab: { state: true },
    savedTab: { state: true },
    interactionMode: { state: true },
    clipOpen: { state: true },
    clipRange: { state: true },
    hoverId: { state: true },
    cameraDir: { state: true },
    bookmarks: { state: true },
    quiz: { state: true },
    browsedSystem: { state: true },
    browsedGroupId: { state: true },
    sysFilter: { state: true },
    treeVisibleOnly: { state: true },
    depthOpen: { state: true },
    depthLevel: { state: true },
    dockMenuSystemId: { state: true },
    savedViews: { state: true },
    newViewName: { state: true },
    labels3dEnabled: { state: true },
    projectedLabels: { state: true },
    drawActive: { state: true },
    drawTool: { state: true },
    drawColor: { state: true },
    drawStrokes: { state: true },
    snapshotState: { state: true },
  };

  static override styles = elementStyles;

  declare dataUrl: string | null;
  declare termLang: string | null;
  declare uiLang: string | null;
  /** Show Latin names next to the names in the current language. */
  declare latin: boolean;
  /** `auto` (default: follows the system), `light` or `dark`. The 3D scene is dark in both. */
  declare theme: string | null;
  /** `any` (default): unreviewed Ukrainian names are shown, marked as drafts; `reviewed`: only reviewed ones. */
  declare ukNames: string | null;
  declare quality: string | null;
  /** Biological sex anatomy variation (`'male'` or `'female'`, default `'male'`). */
  declare sex: AnatomySex | null;
  declare layout: string | null;
  declare state: string | null;
  /** Embed: structure shown when there is no `state` (with `surroundings` and `view`). */
  declare structure: string | null;
  /** Embed: system shown when there is no `state` or `structure`. */
  declare system: string | null;
  /** Embed: surroundings level around `structure` (1 = nearest parent group). */
  declare surroundingsLevel: number | null;
  /** Embed: standard view (anterior, posterior, left, right, superior, inferior). */
  declare view: string | null;
  /** Embed: name shown on the placeholder before anything is loaded (e.g. the structure name). */
  declare label: string | null;
  /** Embed: height in CSS pixels (default 420, CSS variable --svitylo-anatomy-embed-height). */
  declare embedHeight: number | null;
  /** Embed: start without the placeholder. */
  declare autoload: boolean;
  declare shareBaseUrl: string | null;
  declare pickGhost: boolean;
  declare strings: Partial<UiStrings> | undefined;
  declare shareUrlBuilder: ShareUrlBuilder | undefined;
  /**
   * Where this site hosts other data versions, for `catalog.loadVersion()`. Links do not use it:
   * they always open in the loaded data. Return `null` when a version is not hosted. Default: the
   * sibling folder `<root>/<version>/` of `data-url`.
   */
  declare dataUrlResolver: ((version: string) => string | null | undefined) | undefined;
  declare phase: 'idle' | 'loading' | 'ready' | 'failed';
  declare fatal: Notice | null;
  declare notice: Notice | null;
  declare progress: ProgressEvent | null;
  declare selection: string[];
  declare revision: number;
  declare panelOpen: boolean;
  declare announcement: string;
  declare fullscreen: boolean;
  declare contextLost: boolean;
  /** Selection cards shown expanded (the newest selection expands, older ones collapse). */
  declare expandedCards: Set<string>;
  /** Narrow layouts: the selection sheet is expanded (collapsed to its summary bar otherwise). */
  declare sheetOpen: boolean;
  declare currentQuality: Quality;
  declare currentLang: Lang;
  declare currentSex: AnatomySex;
  /** Interface language: `ui-lang`, else the names language. */
  declare currentUi: UiLang;
  /** Latin names are shown alongside (the `latin` attribute, the toggle or a link). */
  declare currentLatin: boolean;
  /** Embed: the 3D scene was started (placeholder otherwise). Always true for the full layout. */
  declare activated: boolean;
  /** Embed: opened as the full atlas on the whole screen. */
  declare expanded: boolean;
  /** Wide layouts: the structures panel (left) or the selection panel (right) is hidden. */
  declare leftCollapsed: boolean;
  declare rightCollapsed: boolean;
  /** Width of the structures panel set by dragging its edge (CSS pixels), or null. */
  declare leftWidth: number | null;
  declare settingsOpen: boolean;
  /** The secondary studio tools popover is open. */
  declare toolsOpen: boolean;
  /** Standard views menu in the bottom camera bar is open. */
  declare viewsOpen: boolean;
  /** About / data sources modal has been rendered. */
  declare sourcesOpen: boolean;
  /** Narrow scene: the transparency slider above the camera bar is open. */
  declare transparencyOpen: boolean;
  /** The standard view the camera looks from (null after free rotation). */
  declare currentView: StandardView | null;
  /** Narrow layout (the container is at most 820 px wide): drawer, sheet and header menu. */
  declare narrow: boolean;
  declare panelTab: PanelTab;
  /** Inner tab of "Saved": bookmarks or views. */
  declare savedTab: SavedTab;
  declare interactionMode: InteractionMode;
  declare clipOpen: boolean;
  declare clipRange: ClipRange;
  declare hoverId: string | null;
  declare cameraDir: [number, number, number];
  declare bookmarks: string[];
  declare quiz: QuizState;
  declare browsedSystem: string | null;
  declare browsedGroupId: string | null;
  declare sysFilter: string;
  declare treeVisibleOnly: boolean;
  declare depthOpen: boolean;
  declare depthLevel: DepthLayerPreset['id'];
  declare dockMenuSystemId: string | null;
  declare savedViews: SavedAnatomyView[];
  declare newViewName: string;
  declare labels3dEnabled: boolean;
  declare projectedLabels: ProjectedLabelItem[];
  declare drawActive: boolean;
  declare drawTool: DrawTool;
  declare drawColor: string;
  declare drawStrokes: DrawStroke[];
  declare snapshotState: SnapshotState | null;

  private catalogValue: AtlasCatalog | null = null;
  private viewerValue: AtlasViewer | null = null;
  private webgl2 = true;
  private unsubscribers: (() => void)[] = [];
  private abort: AbortController | null = null;
  private teardownTimer: ReturnType<typeof setTimeout> | null = null;
  private savedState: ViewState | null = null;
  /** The view "Reset" returns to (the opened link or the embed's view); kept across restarts. */
  private initialView: ViewState | null = null;
  private loadedLinkRaw: string | null = null;
  private announceTimer: ReturnType<typeof setTimeout> | null = null;
  /** The surroundings last announced (only changes of the level or of the transparency on/off are). */
  private announcedSurroundings: SurroundingsInfo | null = null;
  private session = 0;

  constructor() {
    super();
    this.dataUrl = null;
    this.termLang = null;
    this.uiLang = null;
    this.latin = false;
    this.theme = null;
    this.ukNames = null;
    this.quality = null;
    this.sex = 'male';
    this.layout = 'full';
    this.state = null;
    this.structure = null;
    this.system = null;
    this.surroundingsLevel = null;
    this.view = null;
    this.label = null;
    this.embedHeight = null;
    this.autoload = false;
    this.activated = false;
    this.expanded = false;
    const savedLayout = readStorageJson<{ leftCollapsed?: boolean; leftWidth?: number | null }>(LAYOUT_KEY, {});
    this.leftCollapsed = Boolean(savedLayout.leftCollapsed);
    this.rightCollapsed = false;
    this.leftWidth = typeof savedLayout.leftWidth === 'number' && savedLayout.leftWidth >= 220 && savedLayout.leftWidth <= 520 ? savedLayout.leftWidth : null;
    this.settingsOpen = false;
    this.toolsOpen = false;
    this.viewsOpen = false;
    this.sourcesOpen = false;
    this.transparencyOpen = false;
    this.currentView = null;
    this.narrow = false;
    this.panelTab = 'systems';
    this.savedTab = 'pins';
    this.interactionMode = 'select';
    this.clipOpen = false;
    this.clipRange = { x: [0, 1], y: [0, 1], z: [0, 1] };
    this.hoverId = null;
    this.cameraDir = [0, 0, 1];
    const savedPins = readStorageJson<unknown>(BOOKMARKS_KEY, []);
    this.bookmarks = Array.isArray(savedPins) ? savedPins.filter((v): v is string => typeof v === 'string') : [];
    const rawViews = readStorageJson<unknown>(SAVED_VIEWS_KEY, []);
    this.savedViews = Array.isArray(rawViews)
      ? rawViews.filter(
          (v): v is SavedAnatomyView =>
            Boolean(v && typeof v === 'object' && typeof (v as SavedAnatomyView).id === 'string' && typeof (v as SavedAnatomyView).name === 'string' && (v as SavedAnatomyView).state),
        )
      : [];
    this.newViewName = '';
    this.browsedSystem = null;
    this.browsedGroupId = null;
    this.sysFilter = '';
    this.treeVisibleOnly = false;
    this.depthOpen = false;
    this.depthLevel = 'full';
    this.dockMenuSystemId = null;
    this.labels3dEnabled = false;
    this.projectedLabels = [];
    this.drawActive = false;
    this.drawTool = 'pen';
    this.drawColor = DRAW_COLORS[0];
    this.drawStrokes = [];
    this.snapshotState = null;
    const savedQuiz = readStorageJson<{ correct?: number; total?: number; bestStreak?: number }>(QUIZ_STATS_KEY, {});
    this.quiz = {
      active: false,
      mode: 'identify',
      system: 'all',
      targetId: null,
      choices: [],
      selectedChoice: null,
      answered: false,
      revealed: false,
      isCorrect: null,
      correct: typeof savedQuiz.correct === 'number' ? savedQuiz.correct : 0,
      total: typeof savedQuiz.total === 'number' ? savedQuiz.total : 0,
      streak: 0,
      bestStreak: typeof savedQuiz.bestStreak === 'number' ? savedQuiz.bestStreak : 0,
      loadingTarget: false,
    };
    this.shareBaseUrl = null;
    this.pickGhost = false;
    this.phase = 'idle';
    this.fatal = null;
    this.notice = null;
    this.progress = null;
    this.selection = [];
    this.revision = 0;
    this.panelOpen = false;
    this.announcement = '';
    this.fullscreen = false;
    this.contextLost = false;
    this.expandedCards = new Set();
    this.sheetOpen = false;
    this.currentQuality = 'standard';
    this.currentLang = 'es';
    this.currentSex = 'male';
    this.currentUi = 'es';
    this.currentLatin = false;
  }

  // ------------------------------------------------------------------ public API

  /** Loaded metadata (manifest, dictionaries, search); null before `anatomy:ready` (ui). */
  get catalog(): AtlasCatalog | null {
    return this.catalogValue;
  }

  /** The headless viewer (null without WebGL2 or before the component is ready). */
  get viewer(): AtlasViewer | null {
    return this.viewerValue;
  }

  private requireViewer(): AtlasViewer {
    if (this.viewerValue) return this.viewerValue;
    if (!this.webgl2) throw new AtlasError('WEBGL2_UNAVAILABLE', 'WebGL2 is not available');
    throw new AtlasError('NOT_READY', 'The atlas is not ready yet (wait for anatomy:ready)');
  }

  loadAll(): Promise<OperationResult> {
    return this.requireViewer().loadAll();
  }
  showStructure(id: string): Promise<OperationResult> {
    return this.requireViewer().showStructure(id);
  }
  showSystem(id: string): Promise<OperationResult> {
    return this.requireViewer().showSystem(id);
  }
  /**
   * Transparent surroundings of the selection: with `id`, that structure is added to the
   * selection first; then the level (default: the chosen one, else 1) and the transparency.
   */
  showSurroundings(id?: string, options: { level?: number; transparency?: number } = {}): Promise<OperationResult> {
    return this.requireViewer().showSurroundings(id, options);
  }
  /** Surroundings level: 0 = only the selection … the whole body; `null` = automatic. */
  setSurroundingsLevel(level: number | null): Promise<OperationResult> {
    return this.requireViewer().setSurroundingsLevel(level);
  }
  /** Transparency of everything that is not selected: 0 = opaque … 0.95. */
  setTransparency(value: number): void {
    this.requireViewer().setTransparency(value);
  }
  /** Automatic level and opaque structures. */
  exitSurroundings(): void {
    this.requireViewer().exitSurroundings();
  }
  isolate(ids?: string[]): void {
    this.requireViewer().isolate(ids);
  }
  clearIsolation(): void {
    this.requireViewer().clearIsolation();
  }
  hide(ids: string[]): void {
    this.requireViewer().hide(ids);
  }
  show(ids: string[]): Promise<OperationResult> {
    return this.requireViewer().show(ids);
  }
  showHidden(): void {
    this.requireViewer().showHidden();
  }
  select(ids: string[]): void {
    this.requireViewer().select(ids, 'replace');
  }
  /** Focuses the camera on structures (default: the selection). */
  focusOn(ids?: string[]): void {
    this.requireViewer().focus(ids);
  }
  setView(view: StandardView): void {
    this.requireViewer().setView(view);
  }
  async setQuality(quality: Quality): Promise<OperationResult> {
    this.currentQuality = quality;
    return this.requireViewer().setQuality(quality);
  }
  async setSex(sex: AnatomySex): Promise<OperationResult> {
    this.currentSex = sex;
    this.sex = sex;
    this.revision++;
    if (!this.viewerValue) {
      this.emitDom('sex', { sex, source: 'api' });
      return { status: 'complete', missing: [], failed: [] };
    }
    const result = await this.viewerValue.setSex(sex, { source: 'ui' });
    if (this.quiz.active) void this.nextQuizQuestion();
    return result;
  }
  getState(): ViewState | null {
    return this.viewerValue?.getState() ?? null;
  }
  /** Applies a state object or an encoded link payload (loads the files it needs). */
  async setState(state: ViewState | string): Promise<OperationResult> {
    return this.requireViewer().setState(state);
  }
  /** Returns to the initial state of the opened link, or to the empty scene. */
  reset(): Promise<OperationResult> {
    return this.requireViewer().reset();
  }
  /**
   * Embed: starts the 3D scene (as the "Show 3D" button does). Nothing is requested before this.
   */
  activate(): void {
    if (this.activated) return;
    this.activated = true;
    if (this.isEmbed) registerEmbed(this);
    void this.initialise();
  }

  /**
   * Embed "Open": dispatches a cancelable `anatomy:expand` with the current state; a page can
   * handle it (e.g. open its own window) by calling `preventDefault()`. Otherwise the embed shows
   * the full atlas on the whole screen until fullscreen is left.
   */
  async expand(): Promise<void> {
    const state = this.viewerValue?.getState() ?? null;
    const event = new CustomEvent('anatomy:expand', { detail: { state }, bubbles: true, composed: true, cancelable: true });
    if (!this.dispatchEvent(event)) return;
    this.expanded = true;
    if (!this.fullscreen) await this.toggleFullscreen();
  }

  /** Returns an embed to its placeholder and frees its WebGL context (the view is kept). */
  deactivateEmbed(): boolean {
    if (!this.isEmbed || !this.activated || this.expanded) return false;
    this.session++;
    if (this.viewerValue) this.savedState = this.viewerValue.getState();
    for (const off of this.unsubscribers) off();
    this.unsubscribers = [];
    this.viewerValue?.dispose();
    this.viewerValue = null;
    this.activated = false;
    unregisterEmbed(this);
    return true;
  }

  /** Link for the current view (uses `share-base-url` or `shareUrlBuilder`). */
  async shareUrl(): Promise<string> {
    const state = this.requireViewer().getState();
    return this.buildShareUrl(await encodeState(state), state);
  }

  // ------------------------------------------------------------------ lifecycle

  override connectedCallback(): void {
    super.connectedCallback();
    if (this.teardownTimer) {
      // Moved within the DOM: keep everything.
      clearTimeout(this.teardownTimer);
      this.teardownTimer = null;
      return;
    }
    document.addEventListener('fullscreenchange', this.onFullscreenChange);
    document.addEventListener('keydown', this.onDocumentKeyDown);
    document.addEventListener('pointerdown', this.onDocumentPointerDown, true);
    if (!this.theme) {
      const savedTheme = readStorageJson<string | null>(THEME_KEY, null);
      if (savedTheme === 'light' || savedTheme === 'dark' || savedTheme === 'auto') {
        this.applyTheme(savedTheme, false);
      } else {
        this.applyTheme('dark', false);
      }
    }
    this.colorSchemeQuery = typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: light)') : null;
    this.colorSchemeQuery?.addEventListener('change', this.onColorSchemeChange);
    this.sizeObserver ??= typeof ResizeObserver === 'function' ? new ResizeObserver(this.onResize) : null;
    this.sizeObserver?.observe(this);
    this.addEventListener('pointerdown', this.onHostPointerDown);
    // An embed shows only its placeholder until the reader starts it: nothing is requested.
    if (this.isEmbed && !this.activated && !this.autoload) return;
    this.activated = true;
    if (this.isEmbed) registerEmbed(this);
    void this.initialise();
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    // A short DOM move (disconnect + connect in the same task) must not lose the view.
    this.teardownTimer = setTimeout(() => {
      this.teardownTimer = null;
      this.teardown();
    }, 0);
  }

  private labelRaf = 0;
  private activeDrawStroke: { tool: DrawTool; color: string; points: { x: number; y: number }[]; pointerId: number } | null = null;

  /** Disposes the viewer and stops loading; its view is kept for the next start. */
  private disposeViewer() {
    this.session++;
    if (this.labelRaf) {
      cancelAnimationFrame(this.labelRaf);
      this.labelRaf = 0;
    }
    this.activeDrawStroke = null;
    if (this.viewerValue) this.savedState = this.viewerValue.getState();
    this.abort?.abort();
    this.abort = null;
    for (const off of this.unsubscribers) off();
    this.unsubscribers = [];
    this.viewerValue?.dispose();
    this.viewerValue = null;
  }

  private teardown() {
    this.disposeViewer();
    document.removeEventListener('fullscreenchange', this.onFullscreenChange);
    document.removeEventListener('keydown', this.onDocumentKeyDown);
    document.removeEventListener('pointerdown', this.onDocumentPointerDown, true);
    this.colorSchemeQuery?.removeEventListener('change', this.onColorSchemeChange);
    this.sizeObserver?.disconnect();
    this.removeEventListener('pointerdown', this.onHostPointerDown);
    unregisterEmbed(this);
    if (this.announceTimer) clearTimeout(this.announceTimer);
    if (this.dockHoldTimer) clearTimeout(this.dockHoldTimer);
    this.phase = this.catalogValue ? 'ready' : 'idle';
  }

  protected override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has('uiLang') && isUiLang(this.uiLang)) this.currentUi = this.uiLang === 'uk' ? 'en' : this.uiLang;
    if (changed.has('termLang') || changed.has('latin')) {
      const lang = this.termLang && LANGS.includes(this.termLang as Lang) ? (this.termLang as Lang) : this.currentLang;
      this.applyNames(lang, false);
      // An explicit `ui-lang` wins over the names language set by the site.
      if (isUiLang(this.uiLang)) this.currentUi = this.uiLang === 'uk' ? 'en' : this.uiLang;
    }
    if (changed.has('currentUi') || changed.has('strings')) this.revision++;
    if (changed.has('quality') && (this.quality === 'standard' || this.quality === 'economy')) {
      this.currentQuality = this.quality;
      if (this.viewerValue && this.viewerValue.quality !== this.quality) void this.viewerValue.setQuality(this.quality);
    }
    if (changed.has('sex') && (this.sex === 'male' || this.sex === 'female') && this.sex !== this.currentSex) {
      this.currentSex = this.sex;
      this.revision++;
      if (this.viewerValue && this.viewerValue.sex !== this.sex) void this.viewerValue.setSex(this.sex, { source: 'api' });
    }
  }

  protected override updated(changed: PropertyValues<this>): void {
    this.toggleAttribute('data-expanded', this.expanded);
    if (changed.has('embedHeight') || changed.has('expanded') || changed.has('layout')) {
      const height = Number(this.embedHeight);
      // Set through CSSOM (allowed under a strict CSP); fullscreen uses the whole screen.
      if (this.isEmbed && height > 0 && !this.expanded) this.style.height = `${Math.min(2000, Math.max(160, height))}px`;
      else if (this.isEmbed || changed.get('layout') === 'embed') this.style.removeProperty('height');
    }
    if (changed.has('layout') && !this.isEmbed && !this.activated && this.isConnected) this.activate();
    if (changed.has('dataUrl') && changed.get('dataUrl') !== undefined && this.isConnected) {
      // A different dataset: start over (metadata only); an embed waits for the reader again.
      this.disposeViewer();
      this.catalogValue = null;
      this.savedState = null;
      this.initialView = null;
      this.phase = 'idle';
      if (this.activated) void this.initialise();
    } else if (changed.has('state') && changed.get('state') !== undefined && this.viewerValue && this.state !== this.loadedLinkRaw) {
      void this.applyLinkState(this.state);
    }
  }

  private colorSchemeQuery: MediaQueryList | null = null;
  private dockHoldTimer: ReturnType<typeof setTimeout> | null = null;
  private dockLongPressFired = false;

  private readonly onColorSchemeChange = () => {
    if (this.currentThemeMode === 'auto') this.syncSceneBackground();
  };

  private get currentThemeMode(): 'auto' | 'light' | 'dark' {
    if (this.theme === 'light' || this.theme === 'auto' || this.theme === 'dark') return this.theme;
    return 'dark';
  }

  private syncSceneBackground() {
    void this.updateComplete.then(() => {
      const background = getComputedStyle(this).getPropertyValue('--_scene').trim();
      if (/^#[0-9a-f]{6}$/i.test(background)) this.viewerValue?.setBackground(background);
      this.requestUpdate();
    });
  }

  private applyTheme(mode: 'auto' | 'light' | 'dark', persist = true) {
    this.theme = mode;
    if (persist) writeStorageJson(THEME_KEY, mode);
    this.syncSceneBackground();
    this.emitDom('theme', { theme: mode });
  }

  private persistLayout() {
    writeStorageJson(LAYOUT_KEY, { leftCollapsed: this.leftCollapsed, leftWidth: this.leftWidth });
  }

  private resetWorkspaceLayout() {
    this.leftCollapsed = false;
    this.rightCollapsed = false;
    this.leftWidth = null;
    this.settingsOpen = false;
    this.persistLayout();
    this.scheduleLabelProjection();
    this.redrawDrawCanvas();
  }

  private get uiLanguage(): UiLang {
    return this.currentUi;
  }

  /** One language control: English or Spanish names switch the interface too. */
  private followUi(lang: Lang) {
    if (lang === 'en' || lang === 'es') this.currentUi = lang;
    else if (lang === 'uk') this.currentUi = 'en';
  }

  /**
   * Names display. Latin subtitles are disabled; legacy `la` resolves to the interface language,
   * and legacy `uk` falls back to English for the interface.
   */
  private applyNames(lang: Lang, _latin = false) {
    const raw: Lang = lang === 'la' ? this.currentUi : lang;
    const main: Lang = raw === 'uk' ? 'en' : raw;
    this.currentLang = main;
    this.currentLatin = false;
    this.followUi(main);
    const viewer = this.viewerValue;
    if (viewer) {
      if (viewer.lang !== main) viewer.setLang(main);
      if (viewer.latin) viewer.setLatin(false);
    }
  }

  private get text(): UiStrings {
    return resolveStrings(this.uiLanguage, this.strings);
  }

  private get isEmbed(): boolean {
    return this.layout === 'embed';
  }

  private readonly onHostPointerDown = () => touchEmbed(this);

  private sizeObserver: ResizeObserver | null = null;

  /** Narrow layout follows the width of the element itself (as the CSS container queries do). */
  private readonly onResize = (entries: ResizeObserverEntry[]) => {
    const width = entries[entries.length - 1]?.contentRect.width ?? this.clientWidth;
    const narrow = width > 0 && width <= 820;
    if (narrow !== this.narrow) {
      this.narrow = narrow;
      this.panelOpen = false;
      this.settingsOpen = false;
      this.toolsOpen = false;
      this.viewsOpen = false;
      this.transparencyOpen = false;
      this.clipOpen = false;
      this.depthOpen = false;
      this.dockMenuSystemId = null;
    }
    this.scheduleLabelProjection();
    this.redrawDrawCanvas();
  };

  /** Clicks outside an open menu or mobile drawer close it. */
  private readonly onDocumentPointerDown = (e: PointerEvent) => {
    const drawerOpen = this.panelOpen && this.narrow;
    if (!drawerOpen && !this.settingsOpen && !this.toolsOpen && !this.viewsOpen && !this.transparencyOpen && !this.clipOpen && !this.depthOpen && !this.dockMenuSystemId) return;
    const path = e.composedPath();
    const inside = (selector: string) => {
      const el = this.renderRoot.querySelector(selector);
      return el ? path.includes(el) : false;
    };
    if (drawerOpen && !inside('aside.panel') && !inside('.menu-button') && !inside('.sheet-systems-btn')) {
      this.panelOpen = false;
    }
    if (this.settingsOpen && !inside('.menu-anchor')) this.settingsOpen = false;
    if (this.toolsOpen && !inside('.tools-button') && !inside('.tools-popover')) this.toolsOpen = false;
    if (this.viewsOpen && !inside('.views-anchor')) this.viewsOpen = false;
    if (this.transparencyOpen && !inside('.transparency-button') && !inside('.transparency-popover')) this.transparencyOpen = false;
    if (this.clipOpen && !inside('.clip-button') && !inside('.clip-popover')) this.clipOpen = false;
    if (this.depthOpen && !inside('.depth-button') && !inside('.depth-popover')) this.depthOpen = false;
    if (this.dockMenuSystemId && !inside('.systems-dock')) this.dockMenuSystemId = null;
  };

  private async initialise() {
    const session = ++this.session;
    if (this.layout && this.layout !== 'full' && this.layout !== 'embed') {
      console.warn(`svitylo-anatomy: unknown layout="${this.layout}"; using "full"`);
    }
    if (this.quality === 'economy' || this.quality === 'standard') this.currentQuality = this.quality;
    this.abort = new AbortController();
    if (!this.catalogValue) {
      this.phase = 'loading';
      try {
        const dataUrl = this.dataUrl || DEFAULT_DATA_URL;
        const names = { ukrainian: this.ukNames === 'reviewed' ? ('reviewed' as const) : ('any' as const) };
        // Atlases on one page share the metadata of a data folder (an own resolver opts out).
        this.catalogValue = this.dataUrlResolver
          ? await AtlasCatalog.load({
              dataUrl,
              signal: this.abort.signal,
              names,
              resolveDataUrl: (version: string) => this.dataUrlResolver?.(version),
            })
          : await sharedCatalog(dataUrl, names);
      } catch (error) {
        if (session !== this.session) return;
        const e = toAtlasError(error, 'MANIFEST_UNAVAILABLE', 'Metadata could not be loaded');
        this.phase = 'failed';
        this.fatal = { kind: 'error', code: e.code, message: this.errorText(e.code, e.message), retry: 'catalog' };
        this.emitDom('error', { code: e.code, message: e.message, ...e.details });
        return;
      }
      if (session !== this.session) return;
    }
    this.phase = 'ready';
    this.fatal = null;
    this.emitDom('ready', { kind: 'ui' });
    await this.updateComplete;
    if (session !== this.session) return;
    this.webgl2 = isWebGL2Available();
    if (!this.webgl2) {
      this.emitDom('error', { code: 'WEBGL2_UNAVAILABLE', message: 'WebGL2 is not available', recoverable: false });
      this.revision++;
      return;
    }
    if (!this.createViewer(this.catalogValue)) return;
    const pending = this.savedState;
    this.savedState = null;
    if (pending) {
      // A restarted viewer (an embed back from its placeholder, a remount) keeps its "Reset" view.
      this.viewerValue!.setInitialState(this.initialView);
      await this.viewerValue!.setState(pending).catch((e) => this.reportError(e));
    } else if (this.state) {
      await this.applyLinkState(this.state);
    } else if (this.isEmbed || this.structure || this.system) {
      await this.applyEmbedView();
    }
  }

  /** Embed without a state: the structure (or system), its surroundings level and a view. */
  private async applyEmbedView() {
    const viewer = this.viewerValue;
    const target = this.structure || this.system;
    if (!viewer || !target) return;
    try {
      if (this.structure) await viewer.showStructure(this.structure);
      else await viewer.showSystem(target);
      const level = Math.round(Number(this.surroundingsLevel));
      if (level >= 1) await viewer.showSurroundings(target, { level });
      if (this.view && (STANDARD_VIEWS as readonly string[]).includes(this.view)) viewer.setView(this.view as StandardView, { animate: false });
      // "Reset" returns to this view.
      this.initialView = viewer.getState();
      viewer.setInitialState(this.initialView);
    } catch (error) {
      this.reportError(error);
    }
  }

  /** Creates the viewer; false when no WebGL2 context can be created (the atlas works as without WebGL2). */
  private createViewer(catalog: AtlasCatalog): boolean {
    const container = this.renderRoot.querySelector('.viewport') as HTMLElement;
    const background = getComputedStyle(this).getPropertyValue('--_scene').trim() || '#0e1320';
    for (const off of this.unsubscribers) off();
    this.unsubscribers = [];
    this.viewerValue?.dispose();
    this.viewerValue = null;
    this.announcedSurroundings = null;
    let viewer: AtlasViewer;
    try {
      viewer = new AtlasViewer({
        container,
        catalog,
        quality: this.currentQuality,
        lang: this.currentLang,
        sex: this.currentSex,
        latin: this.currentLatin,
        pickGhost: this.pickGhost,
        background: /^#[0-9a-f]{6}$/i.test(background) ? background : '#0e1320',
      });
    } catch (error) {
      const e = toAtlasError(error, 'WEBGL2_UNAVAILABLE', 'The WebGL2 context could not be created');
      this.webgl2 = false;
      this.emitDom('error', { code: e.code, message: e.message, ...e.details, recoverable: false });
      this.revision++;
      return false;
    }
    this.viewerValue = viewer;
    this.interactionMode = viewer.mode;
    this.clipRange = viewer.clipRange;
    this.cameraDir = viewer.viewDirection();
    const forward = <K extends keyof AtlasEventMap>(type: K) =>
      viewer.on(type, (detail) => this.emitDom(type, detail as unknown as Record<string, unknown>));
    this.unsubscribers.push(
      ...(['select', 'hover', 'visibility', 'surroundings', 'camera', 'statechange', 'progress', 'ready', 'error', 'sex'] as const).map(forward),
      viewer.on('hover', (e) => {
        if (this.hoverId !== e.id) this.hoverId = e.id;
      }),
      viewer.on('select', (e) => {
        const before = this.selection;
        this.selection = e.ids;
        this.revision++;
        const added = e.ids.filter((id) => !before.includes(id));
        const removed = before.filter((id) => !e.ids.includes(id));
        const label = (id: string) => catalog.names.label(id, this.currentLang);
        if (added.length) {
          // The newest selection is expanded; older cards collapse to their header.
          this.expandedCards = new Set([added[added.length - 1]!]);
          (this.renderRoot.querySelector('svitylo-anatomy-tree') as AtlasTree | null)?.reveal(added[added.length - 1]!);
          this.announce(this.text.selected(label(added[added.length - 1]!)));
        } else if (e.ids.length === 0) {
          this.sheetOpen = false;
          this.rightCollapsed = false;
          this.announce(this.text.selectionCleared);
        } else if (removed.length) {
          this.announce(this.text.deselected(label(removed[0]!)));
        }
        if (this.quiz.active && this.quiz.mode === 'locate' && !this.quiz.answered && e.source === 'pointer' && e.ids.length) {
          this.handleQuizLocateClick(e.ids[e.ids.length - 1]!);
        }
        this.scheduleLabelProjection();
      }),
      viewer.on('visibility', () => {
        this.clipRange = viewer.clipRange;
        this.revision++;
        this.scheduleLabelProjection();
      }),
      viewer.on('surroundings', (e) => {
        this.revision++;
        const before = this.announcedSurroundings;
        this.announcedSurroundings = e;
        const s = this.text;
        if (before && before.transparency > 0 !== e.transparency > 0) {
          this.announce(e.transparency > 0 ? s.transparencyOn(Math.round(e.transparency * 100)) : s.transparencyOff);
        } else if (e.level !== null && (e.level !== before?.level || e.levels.length !== before.levels.length)) {
          this.announce(`${s.surroundingsLevelOf(e.level, e.levels.length)}: ${this.levelName(e.level, e.levels)}`);
        }
        this.scheduleLabelProjection();
      }),
      viewer.on('progress', (p) => {
        this.progress = p;
        if (p.phase === 'complete' || p.phase === 'loading') this.revision++;
        if (p.phase === 'complete') this.scheduleLabelProjection();
      }),
      viewer.on('error', (e) => {
        if (e.code === 'CONTEXT_LOST') {
          this.contextLost = true;
          return;
        }
        this.notice = {
          kind: 'error',
          code: e.code,
          message: e.code === 'UNKNOWN_ID' && e.ids?.length ? this.text.unknownIdsInLink(e.ids.join(', ')) : this.errorText(e.code, e.message),
          retry: e.code === 'FILE_UNAVAILABLE' || e.code === 'FILE_INTEGRITY' ? 'files' : null,
        };
      }),
      viewer.on('quality', (q) => (this.currentQuality = q.quality)),
      viewer.on('camera', () => {
        const view = viewer.currentView;
        if (view !== this.currentView) this.currentView = view;
        this.cameraDir = viewer.viewDirection();
        this.scheduleLabelProjection();
      }),
      viewer.on('lang', (l) => {
        if (l.lang === 'la') {
          this.applyNames(this.currentUi, false);
          return;
        }
        this.currentLang = l.lang;
        this.currentLatin = false;
        if (l.latin) viewer.setLatin(false);
        this.followUi(l.lang);
        this.scheduleLabelProjection();
      }),
      viewer.on('sex', (ev) => {
        if (this.currentSex !== ev.sex) this.currentSex = ev.sex;
        if (this.sex !== ev.sex) this.sex = ev.sex;
        this.revision++;
        this.scheduleLabelProjection();
      }),
    );
    this.revision++;
    return true;
  }

  /**
   * Opens the state of a link in the loaded data, whatever data version made the link: IDs do not
   * change between versions, and the ones this data does not have are reported.
   */
  private async applyLinkState(raw: string | null) {
    const viewer = this.viewerValue;
    if (!raw || !viewer || !this.catalogValue) return;
    this.loadedLinkRaw = raw;
    const session = this.session;
    let state: ViewState;
    try {
      state = await decodeState(raw);
    } catch (error) {
      this.reportError(toAtlasError(error, 'STATE_INVALID', 'Invalid state'));
      return;
    }
    // The viewer may have been recreated meanwhile (a restored context): use the current one.
    const target = this.viewerValue;
    if (session !== this.session || !target) return;
    this.initialView = state;
    target.setInitialState(state);
    try {
      await target.setState(state, { source: 'state' });
    } catch (error) {
      this.reportError(error);
    }
  }

  private buildShareUrl(encoded: string, state: ViewState): string {
    if (this.shareUrlBuilder) return this.shareUrlBuilder(encoded, state);
    const base = new URL(this.shareBaseUrl || location.href, location.href);
    base.hash = `s=${encoded}`;
    return base.href;
  }

  // ------------------------------------------------------------------ events and helpers

  private emitDom(type: string, detail: Record<string, unknown> | object) {
    this.dispatchEvent(new CustomEvent(`anatomy:${type}`, { detail, bubbles: true, composed: true }));
  }

  private errorText(code: AtlasErrorCode | undefined, fallback: string): string {
    return (code && this.text.errors[code]) || fallback || this.text.errorGeneric;
  }

  private reportError(error: unknown) {
    if (!isAtlasError(error)) {
      console.error(error);
      this.notice = { kind: 'error', message: this.text.errorGeneric };
      return;
    }
    this.notice = { kind: 'error', code: error.code, message: this.errorText(error.code, error.message) };
    this.emitDom('error', { code: error.code, message: error.message, ...error.details });
  }

  private announce(message: string) {
    if (this.announceTimer) clearTimeout(this.announceTimer);
    this.announceTimer = setTimeout(() => (this.announcement = message), 250);
  }

  private readonly provider: TreeStateProvider = {
    display: (id: string): DisplayState => {
      const v = this.viewerValue;
      if (!v) return 'absent';
      const d = v.displayOf(id);
      return d;
    },
    load: (id: string): LoadState => this.viewerValue?.loadStateOf(id) ?? 'none',
  };

  private async run(action: () => Promise<unknown> | unknown) {
    try {
      await action();
    } catch (error) {
      this.reportError(error);
    }
  }

  /**
   * A tree row works like a click on the model: it adds the structure to the selection (placing
   * and loading it when needed) or removes it. Selecting zooms the camera to the structure; when
   * other structures cover it, the surroundings turn transparent.
   */
  private onTreeSelect(e: CustomEvent<{ id: string }>) {
    const { id } = e.detail;
    const viewer = this.viewerValue;
    if (!viewer) {
      // Without WebGL2 the tree and the structure card still work.
      this.selection = this.selection.includes(id) ? this.selection.filter((s) => s !== id) : [...this.selection, id];
      if (this.selection.includes(id)) this.expandedCards = new Set([id]);
      return;
    }
    if (!this.catalogValue?.get(id)) return;
    if (viewer.selection.includes(id)) viewer.select([id], 'remove', { source: 'tree' });
    else {
      void this.run(() => viewer.selectStructure(id, { source: 'tree', ensureVisible: true }));
      this.closePanelIfNarrow();
    }
  }

  /** A search result is selected (never deselected) and zoomed to; the search field is cleared. */
  private onSearchSelect(e: CustomEvent<{ id: string }>) {
    const { id } = e.detail;
    const viewer = this.viewerValue;
    (this.renderRoot.querySelector('svitylo-anatomy-tree') as AtlasTree | null)?.reveal(id);
    if (!viewer) {
      if (!this.selection.includes(id)) this.selection = [...this.selection, id];
      this.expandedCards = new Set([id]);
      return;
    }
    if (!this.catalogValue?.get(id)) return;
    void this.run(() => viewer.selectStructure(id, { source: 'search', ensureVisible: true }));
    this.closePanelIfNarrow();
  }

  private onTreeVisibility(e: CustomEvent<{ id: string }>) {
    const viewer = this.viewerValue;
    if (!viewer) return;
    const { id } = e.detail;
    const state = viewer.displayOf(id);
    void this.run(async () => {
      if (state === 'opaque' || state === 'ghost' || state === 'mixed') viewer.hide([id], { source: 'tree' });
      else await viewer.show([id], { source: 'tree' });
    });
  }

  private toggleBookmark(id: string) {
    const next = this.bookmarks.includes(id) ? this.bookmarks.filter((b) => b !== id) : [id, ...this.bookmarks];
    this.bookmarks = next;
    writeStorageJson(BOOKMARKS_KEY, next);
    this.scheduleLabelProjection();
  }

  private onInfoAction(e: CustomEvent<{ action: InfoAction; id: string; relatedIds?: string[] }>) {
    const viewer = this.viewerValue;
    const { action, id, relatedIds } = e.detail;
    if (action === 'toggle') {
      const next = new Set(this.expandedCards);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      this.expandedCards = next;
      return;
    }
    if (action === 'pin') {
      this.toggleBookmark(id);
      return;
    }
    if (action === 'deselect') {
      if (viewer) viewer.select([id], 'remove', { source: 'ui' });
      else this.selection = this.selection.filter((s) => s !== id);
      return;
    }
    if (action === 'select-related') {
      if (!viewer) {
        this.selection = [id];
        this.expandedCards = new Set([id]);
        return;
      }
      void this.run(() => viewer.selectStructure(id, { source: 'ui', ensureVisible: true }));
      return;
    }
    if (!viewer) return;
    void this.run(async () => {
      switch (action) {
        case 'focus':
          viewer.focus([id]);
          break;
        case 'isolate':
          viewer.isolate([id], { source: 'ui' });
          break;
        case 'clear-isolation':
          viewer.clearIsolation({ source: 'ui' });
          break;
        case 'hide':
          viewer.hide([id], { source: 'ui' });
          break;
        case 'show':
          await viewer.show([id], { source: 'ui' });
          break;
        case 'fade':
          viewer.fade([id], { source: 'ui', toggle: true });
          break;
        case 'show-attachments': {
          const allIds = relatedIds?.length ? [id, ...relatedIds] : [id];
          await viewer.show(allIds, { source: 'ui' });
          viewer.select(allIds, 'replace', { source: 'ui' });
          viewer.focus(allIds);
          break;
        }
      }
    });
  }

  private async toggleFullscreen() {
    if (this.fullscreen) {
      if (document.fullscreenElement === this) await document.exitFullscreen().catch(() => undefined);
      this.removeAttribute('data-pseudo-fullscreen');
      this.fullscreen = false;
      this.expanded = false;
      return;
    }
    if (typeof this.requestFullscreen === 'function' && document.fullscreenEnabled) {
      try {
        await this.requestFullscreen();
        return;
      } catch {
        // fall back below
      }
    }
    // iOS Safari (no element fullscreen): fill the viewport instead.
    this.setAttribute('data-pseudo-fullscreen', '');
    this.fullscreen = true;
  }

  private readonly onFullscreenChange = () => {
    this.fullscreen = document.fullscreenElement === this || this.hasAttribute('data-pseudo-fullscreen');
    // An expanded embed returns to its place when fullscreen ends.
    if (!this.fullscreen) this.expanded = false;
  };

  private readonly onDocumentKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && (this.settingsOpen || this.toolsOpen || this.viewsOpen || this.transparencyOpen || this.clipOpen || this.depthOpen || this.dockMenuSystemId)) {
      const button = this.settingsOpen
        ? '.settings-button'
        : this.toolsOpen
          ? '.tools-button'
          : this.viewsOpen
            ? '.views-button'
            : this.transparencyOpen
              ? '.transparency-button'
              : this.depthOpen
                ? '.depth-button'
                : '.clip-button';
      this.settingsOpen = false;
      this.toolsOpen = false;
      this.viewsOpen = false;
      this.transparencyOpen = false;
      this.clipOpen = false;
      this.depthOpen = false;
      this.dockMenuSystemId = null;
      (this.renderRoot.querySelector(button) as HTMLElement | null)?.focus();
      return;
    }
    if (e.key === 'Escape' && this.drawActive) {
      this.drawActive = false;
      return;
    }
    if (e.key === 'Escape' && this.hasAttribute('data-pseudo-fullscreen')) {
      this.removeAttribute('data-pseudo-fullscreen');
      this.fullscreen = false;
      this.expanded = false;
      return;
    }
    const target = e.composedPath()[0] as HTMLElement | undefined;
    const inEditable =
      target &&
      (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
    if (!inEditable && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      (this.renderRoot.querySelector('svitylo-anatomy-search') as AtlasSearch | null)?.focus();
      return;
    }
    if (!inEditable && !e.ctrlKey && !e.metaKey && !e.altKey) {
      if (e.key === '/') {
        e.preventDefault();
        (this.renderRoot.querySelector('svitylo-anatomy-search') as AtlasSearch | null)?.focus();
      } else if (e.key === '1' && this.viewerValue) {
        this.setInteractionMode('select');
      } else if (e.key === '2' && this.viewerValue) {
        this.setInteractionMode('fade');
      } else if (e.key === '3' && this.viewerValue) {
        this.setInteractionMode('hide');
      }
    } else if (!inEditable && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && this.viewerValue?.canUndoDissect) {
      e.preventDefault();
      this.viewerValue.undoDissect({ source: 'ui' });
      this.revision++;
    }
  };

  private panelPointer: { x: number; y: number; id: number } | null = null;
  private studioPopoverAnchor: { left: number; right: number; top: number } | null = null;

  private togglePanel(open = !this.panelOpen) {
    this.panelOpen = open;
    if (open && this.narrow) {
      this.settingsOpen = false;
      this.toolsOpen = false;
      this.viewsOpen = false;
      this.transparencyOpen = false;
      this.clipOpen = false;
      this.depthOpen = false;
      this.dockMenuSystemId = null;
      this.sheetOpen = false;
    }
    void this.updateComplete.then(() => {
      if (open) {
        const target =
          this.panelTab === 'tree'
            ? (this.renderRoot.querySelector('svitylo-anatomy-tree') as AtlasTree | null)
            : (this.renderRoot.querySelector('.panel-tab[aria-selected="true"]') as HTMLElement | null);
        target?.focus();
      } else if (this.narrow) {
        (this.renderRoot.querySelector('.menu-button') as HTMLElement | null)?.focus();
      }
    });
  }

  private readonly onPanelPointerDown = (e: PointerEvent) => {
    if (!this.narrow || !this.panelOpen || e.pointerType === 'mouse') return;
    const target = e.composedPath()[0] as HTMLElement | undefined;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'SELECT' || target.tagName === 'TEXTAREA')) return;
    this.panelPointer = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };

  /** A left swipe inside the mobile drawer dismisses it naturally. */
  private readonly onPanelPointerUp = (e: PointerEvent) => {
    const start = this.panelPointer;
    this.panelPointer = null;
    if (!start || start.id !== e.pointerId || !this.narrow || !this.panelOpen) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (dx < -56 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      this.togglePanel(false);
    }
  };

  private readonly onPanelPointerCancel = () => {
    this.panelPointer = null;
  };

  private closePanelIfNarrow() {
    if (this.panelOpen) this.panelOpen = false;
  }

  private onPanelKeyDown(e: KeyboardEvent) {
    if (e.key === 'Escape' && this.panelOpen) {
      e.stopPropagation();
      this.togglePanel(false);
    }
  }

  // ------------------------------------------------------------------ rendering

  private renderProgress() {
    const p = this.progress;
    const s = this.text;
    if (!p || p.phase === 'idle' || p.phase === 'complete') return nothing;
    if (p.phase === 'cancelled') {
      return html`<div class="banner" data-kind="info" role="status">
        <span>${s.cancelled}</span>
        ${this.viewerValue?.canResumeLoading
          ? html`<button class="btn" @click=${() => this.run(() => this.viewerValue?.resumeLoading())}><span class="label-text">${s.resume}</span></button>`
          : nothing}
        <button class="btn icon-only" aria-label=${s.dismiss} @click=${() => (this.progress = null)}>${icons.close}</button>
      </div>`;
    }
    if (p.phase === 'error') {
      return html`<div class="banner" data-kind="error" role="alert">
        <span>${s.partialLoad}</span>
        <button class="btn" @click=${() => this.run(() => this.viewerValue?.retry())}><span class="label-text">${s.retry}</span></button>
      </div>`;
    }
    const pct = p.totalBytes ? Math.round((p.loadedBytes / p.totalBytes) * 100) : 0;
    const mb = (v: number) => (v / 1e6).toFixed(1);
    return html`<div class="banner" role="status" aria-live="polite">
      <div class="bar-progress" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow=${pct}>
        <span ${cssProps({ width: `${pct}%` })}></span>
      </div>
      <span>${s.progress(p.loadedFiles, p.totalFiles, mb(p.loadedBytes), mb(p.totalBytes))}</span>
      <button class="btn" @click=${() => this.viewerValue?.cancelLoading()}><span class="label-text">${s.cancel}</span></button>
    </div>`;
  }

  private renderNotice() {
    const n = this.notice;
    if (!n) return nothing;
    const s = this.text;
    return html`<div class="banner" data-kind=${n.kind} role=${n.kind === 'error' ? 'alert' : 'status'}>
      ${n.kind === 'error' ? icons.warning : icons.info}
      <span>${n.message}</span>
      ${n.retry === 'files'
        ? html`<button class="btn" @click=${() => {
            this.notice = null;
            void this.run(() => this.viewerValue?.retry());
          }}><span class="label-text">${s.retry}</span></button>`
        : nothing}
      <button class="btn icon-only" aria-label=${s.dismiss} @click=${() => (this.notice = null)}>${icons.close}</button>
    </div>`;
  }

  /** Name of a surroundings level: only the selection (0), the groups of the level, or the whole body. */
  private levelName(level: number, levels: readonly (readonly string[] | null)[]): string {
    if (level === 0) return this.text.selectionOnly;
    const groups = levels[level - 1];
    const catalog = this.catalogValue;
    if (!groups || !catalog) return this.text.wholeBody;
    return groups.map((id) => catalog.names.label(id, this.currentLang)).join(', ');
  }

  /**
   * Surroundings level of the selection, from 0 (only the selection) to the whole body. It shows
   * the level of what is visible; a step chooses the level, and the next selections keep it.
   * Always rendered (disabled without a selection), so nothing around it moves. Wide layouts have
   * it in the selection block; narrow ones at the end of the camera bar (`bar`), in the same block.
   */
  private renderLevelStepper(viewer: AtlasViewer, bar = false) {
    const s = this.text;
    const { level, levels, explicit } = viewer.surroundings;
    const total = levels.length;
    const detail = level === null ? s.surroundingsNoSelection : this.levelName(level, levels);
    const step = (delta: number) => {
      if (level !== null) void this.run(() => viewer.setSurroundingsLevel(level + delta, { source: 'ui' }));
    };
    const button = bar ? 'pill-btn' : 'btn icon-only';
    const caption =
      level === null
        ? s.surroundingsDepth
        : bar
          ? // A phone has room only for the short label.
            html`<span class="level-long">${s.surroundingsLevelOf(level, total)}</span><span class="level-short">${s.surroundingsLevelShort(level, total)}</span>`
          : s.surroundingsLevelOf(level, total);
    return html`<div
      class=${bar ? 'level-stepper level-bar' : 'stepper level-stepper'}
      role="group"
      aria-label=${s.surroundingsDepth}
      ?data-off=${level === null}
      ?data-explicit=${explicit && level !== null}
    >
      <button class=${button} aria-label=${s.lessSurroundings} title=${s.lessSurroundings} ?disabled=${level === null || level <= 0} @click=${() => step(-1)}>
        ${icons.minus}
      </button>
      <span class="stepper-label" title=${detail}
        ><span class="stepper-level">${caption}</span><span class="stepper-name">${detail}</span></span
      >
      <button class=${button} aria-label=${s.moreSurroundings} title=${s.moreSurroundings} ?disabled=${level === null || level >= total} @click=${() => step(1)}>
        ${icons.plus}
      </button>
    </div>`;
  }

  /** Transparency of everything that is not selected: 0 (the left end) = opaque. */
  private renderTransparency(viewer: AtlasViewer) {
    const s = this.text;
    const value = viewer.transparency;
    const percent = Math.round(value * 100);
    return html`<label class="transparency" ?data-active=${value > 0}>
      ${icons.ghost}
      <input
        type="range"
        min="0"
        max=${TRANSPARENCY_RANGE.max}
        step="0.01"
        .value=${String(value)}
        aria-label=${s.transparency}
        aria-valuetext=${percent ? `${percent}%` : s.transparencyNone}
        @input=${(e: Event) => viewer.setTransparency(Number((e.target as HTMLInputElement).value), { source: 'ui' })}
      />
      <span class="transparency-value" aria-hidden="true">${percent}%</span>
    </label>`;
  }

  /**
   * Bottom camera bar over the scene: standard views menu, orbit/zoom, camera reset, overall view,
   * and surroundings transparency (plus the surroundings level stepper on narrow layouts).
   */
  private renderSceneControls() {
    const viewer = this.viewerValue;
    if (!viewer) return nothing;
    const s = this.text;
    const activeViewLabel = this.currentView ? s.view[this.currentView] : s.views;
    return html`<div class="scene-controls" role="toolbar" aria-label=${s.camera} ?data-level=${this.narrow}>
      <div class="pill glass">
        <div class="views-anchor">
          <button
            type="button"
            class="pill-btn text views-button"
            aria-haspopup="menu"
            aria-expanded=${String(this.viewsOpen)}
            aria-controls="views-menu"
            aria-label=${s.standardViews}
            title=${s.standardViews}
            @click=${() => {
              this.viewsOpen = !this.viewsOpen;
              this.transparencyOpen = false;
              this.toolsOpen = false;
            }}
          >
            ${icons.cube}<span class="pill-label">${activeViewLabel}</span>${icons.chevronDown}
          </button>
          <div class="views-menu glass" id="views-menu" role="menu" aria-label=${s.standardViews} ?hidden=${!this.viewsOpen}>
            ${STANDARD_VIEWS.map(
              (v) => html`<button
                type="button"
                class="depth-opt"
                role="menuitemradio"
                aria-checked=${String(this.currentView === v)}
                aria-pressed=${String(this.currentView === v)}
                @click=${() => {
                  viewer.setView(v);
                  this.currentView = v;
                  this.viewsOpen = false;
                }}
              >
                <span>${s.view[v]}</span>
              </button>`,
            )}
          </div>
        </div>
        <span class="sep rotate-part" aria-hidden="true"></span>
        <button class="pill-btn rotate-part" aria-label=${s.rotateLeft} title=${s.rotateLeft} @click=${() => viewer.orbit(0.45, 0)}>${icons.rotateLeft}</button>
        <button class="pill-btn rotate-part" aria-label=${s.rotateRight} title=${s.rotateRight} @click=${() => viewer.orbit(-0.45, 0)}>${icons.rotateRight}</button>
        <span class="sep zoom-part" aria-hidden="true"></span>
        <button class="pill-btn zoom-part" aria-label=${s.zoomOut} title=${s.zoomOut} @click=${() => viewer.zoom(1.25)}>${icons.zoomOut}</button>
        <button class="pill-btn zoom-part" aria-label=${s.zoomIn} title=${s.zoomIn} @click=${() => viewer.zoom(0.8)}>${icons.zoomIn}</button>
        <span class="sep zoom-part" aria-hidden="true"></span>
        <button class="pill-btn" aria-label=${s.fitAll} title=${s.fitAll} @click=${() => viewer.frameAll()}>${icons.fit}</button>
        <button
          class="pill-btn"
          aria-label=${s.cameraReset}
          title=${s.cameraReset}
          @click=${() => {
            viewer.setView('anterior');
            viewer.frameAll();
            this.currentView = 'anterior';
          }}
        >
          ${icons.cameraReset}
        </button>
        <span class="sep" aria-hidden="true"></span>
        ${this.renderTransparency(viewer)}
        <button
          class="pill-btn transparency-button"
          aria-haspopup="true"
          aria-expanded=${String(this.transparencyOpen)}
          aria-controls="transparency-menu"
          aria-label=${s.transparency}
          title=${s.transparency}
          ?data-active=${viewer.transparency > 0}
          @click=${() => {
            this.transparencyOpen = !this.transparencyOpen;
            this.viewsOpen = false;
            this.toolsOpen = false;
          }}
        >
          ${icons.ghost}
        </button>
        ${this.narrow ? html`<span class="sep level-sep" aria-hidden="true"></span>${this.renderLevelStepper(viewer, true)}` : nothing}
      </div>
      <div class="pill-popover transparency-popover glass" id="transparency-menu" role="group" aria-label=${s.transparency} ?hidden=${!this.transparencyOpen}>
        <span class="transparency-title">${s.transparency}</span>
        ${this.renderTransparency(viewer)}
      </div>
    </div>`;
  }

  private sheetPointer: { y: number; id: number } | null = null;
  private sheetSwiped = false;

  private toggleSheet(open = !this.sheetOpen) {
    const count = (this.viewerValue ? this.viewerValue.selection : this.selection).length;
    const next = open && count > 0;
    this.sheetOpen = next;
    if (next && this.narrow) {
      this.panelOpen = false;
      this.settingsOpen = false;
      this.toolsOpen = false;
      this.viewsOpen = false;
      this.transparencyOpen = false;
      this.clipOpen = false;
      this.depthOpen = false;
      this.dockMenuSystemId = null;
    }
  }

  private readonly onSheetPointerDown = (e: PointerEvent) => {
    this.sheetPointer = { y: e.clientY, id: e.pointerId };
    this.sheetSwiped = false;
  };

  /** A vertical swipe on the summary bar opens (up) or closes (down) the sheet. */
  private readonly onSheetPointerUp = (e: PointerEvent) => {
    const start = this.sheetPointer;
    this.sheetPointer = null;
    if (!start || start.id !== e.pointerId) return;
    const dy = e.clientY - start.y;
    if (Math.abs(dy) < 24) return;
    this.sheetSwiped = true;
    this.toggleSheet(dy < 0);
  };

  private readonly onSheetBarClick = () => {
    if (this.sheetSwiped) {
      this.sheetSwiped = false;
      return;
    }
    this.toggleSheet();
  };

  private readonly onSheetKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && this.sheetOpen) {
      e.stopPropagation();
      this.sheetOpen = false;
      (this.renderRoot.querySelector('.sheet-bar') as HTMLElement | null)?.focus();
    }
  };

  /**
   * The right column (a sheet on narrow layouts): what applies to the whole selection first —
   * centre the camera, isolate, hide and the surroundings level — then one card per structure
   * with the actions for that structure only. The column keeps its width when nothing is
   * selected.
   */
  private renderSelection() {
    const s = this.text;
    const catalog = this.catalogValue;
    const viewer = this.viewerValue;
    const ids = [...(viewer ? viewer.selection : this.selection)].reverse();
    const open = this.sheetOpen && ids.length > 0;
    const newest = ids[0] ? catalog?.names.display(ids[0], this.currentLang) : null;
    const isolated = viewer?.isolated ?? false;
    const anyVisible = viewer ? ids.some((id) => ['opaque', 'ghost', 'mixed'].includes(viewer.displayOf(id))) : false;
    // "Hide" is a toggle: pressed while the whole selection is hidden, and then shows it again.
    const allHidden = viewer ? ids.length > 0 && ids.every((id) => viewer.displayOf(id) === 'hidden') : false;
    return html`<aside class="info" id="info" aria-label=${s.info} ?data-empty=${ids.length === 0} ?data-open=${open} @keydown=${this.onSheetKeyDown}>
      <div class="sheet-bar" @pointerdown=${this.onSheetPointerDown} @pointerup=${this.onSheetPointerUp}>
        <button
          type="button"
          class="btn small ghost only-narrow sheet-systems-btn"
          aria-label=${s.systems}
          @pointerdown=${(e: Event) => e.stopPropagation()}
          @pointerup=${(e: Event) => e.stopPropagation()}
          @click=${(e: Event) => {
            e.stopPropagation();
            this.panelTab = 'systems';
            this.togglePanel(true);
          }}
        >
          ${icons.grid}<span>${s.tabSystems}</span>
        </button>
        <button
          class="sheet-toggle"
          aria-expanded=${String(open)}
          aria-controls="selection-body"
          ?disabled=${ids.length === 0}
          @click=${this.onSheetBarClick}
        >
          <span class="sheet-summary"
            >${ids.length
              ? html`${s.selectedCount(ids.length)}${newest ? html` · <span lang=${newest.lang}>${newest.text}</span>` : nothing}`
              : s.nothingSelected}</span
          >
          ${ids.length ? (open ? icons.chevronDown : icons.chevronUp) : nothing}
        </button>
      </div>
      <div class="sheet-body" id="selection-body">
        <div class="selection-head">
          <span>${ids.length ? s.selectedCount(ids.length) : s.nothingSelected}</span>
          <button
            class="btn small ghost"
            ?disabled=${ids.length === 0}
            @click=${() => {
              if (viewer) viewer.clearSelection({ source: 'ui' });
              else this.selection = [];
            }}
          >
            ${s.clearSelection}
          </button>
        </div>
        ${viewer
          ? html`<div class="selection-tools">
              <div class="tool-row" role="group" aria-label=${s.wholeSelection}>
                <button class="btn small" ?disabled=${ids.length === 0} title=${s.focusHint} @click=${() => viewer.focus()}>
                  ${icons.focus}<span>${s.focus}</span>
                </button>
                <button
                  class="btn small"
                  aria-pressed=${String(isolated)}
                  ?disabled=${!isolated && ids.length === 0}
                  title=${isolated ? s.clearIsolation : s.isolateSelectionHint}
                  @click=${() => (isolated ? viewer.clearIsolation({ source: 'ui' }) : viewer.isolate(undefined, { source: 'ui' }))}
                >
                  ${icons.isolate}<span>${s.isolate}</span>
                </button>
                <button
                  class="btn small"
                  aria-pressed=${String(allHidden)}
                  ?disabled=${!anyVisible && !allHidden}
                  title=${allHidden ? s.showSelectionHint : s.hideSelectionHint}
                  @click=${() =>
                    allHidden ? void this.run(() => viewer.show(viewer.selection, { source: 'ui' })) : viewer.hide(viewer.selection, { source: 'ui' })}
                >
                  ${icons.eyeOff}<span>${s.hide}</span>
                </button>
              </div>
              ${this.narrow ? nothing : this.renderLevelStepper(viewer)}
            </div>`
          : nothing}
        ${ids.length
          ? html`<ul class="cards">
              ${repeat(
                ids,
                (id) => id,
                (id) => html`<li>
                  <svitylo-anatomy-info
                    .catalog=${catalog}
                    .lang=${this.currentLang}
                    .sex=${this.currentSex}
                    .strings=${s}
                    .structureId=${id}
                    .display=${this.provider.display(id)}
                    .isolatedHere=${viewer?.isolates(id) ?? false}
                    .viewerAvailable=${Boolean(viewer)}
                    .expanded=${this.expandedCards.has(id)}
                    .pinned=${this.bookmarks.includes(id)}
                    .masked=${this.quiz.active && this.quiz.mode === 'identify' && !this.quiz.revealed && id === this.quiz.targetId}
                    .revision=${this.revision}
                    @info-action=${this.onInfoAction}
                  ></svitylo-anatomy-info>
                </li>`,
              )}
            </ul>`
          : html`<p class="empty-hint">${icons.info}<span>${s.selectionEmptyHint}</span></p>`}
      </div>
    </aside>`;
  }

  /** Progress and notices live in the structures panel; without it they float over the scene. */
  private get statusInPanel(): boolean {
    return !this.narrow && !this.leftCollapsed && (!this.isEmbed || this.expanded);
  }

  private setInteractionMode(mode: InteractionMode) {
    const viewer = this.viewerValue;
    if (!viewer) return;
    viewer.setMode(mode);
    this.interactionMode = viewer.mode;
  }

  private updateClipAxis(axis: keyof ClipRange, bound: 0 | 1, rawPct: number) {
    const viewer = this.viewerValue;
    if (!viewer) return;
    const val = Math.max(0, Math.min(1, rawPct / 100));
    const current = viewer.clipRange[axis];
    const next: [number, number] = bound === 0 ? [Math.min(val, current[1] - 0.04), current[1]] : [current[0], Math.max(val, current[0] + 0.04)];
    viewer.setClipRange({ [axis]: next });
    this.clipRange = viewer.clipRange;
  }

  private async applyDepthPreset(preset: DepthLayerPreset) {
    const viewer = this.viewerValue;
    const catalog = this.catalogValue;
    if (!viewer || !catalog) return;
    this.depthOpen = false;
    this.depthLevel = preset.id;
    await this.run(async () => {
      if (preset.systems === null) {
        await viewer.loadAll();
        return;
      }
      const validSystems = preset.systems.filter((id) => Boolean(catalog.get(id)));
      if (validSystems.length === 0) return;
      viewer.clearIsolation({ source: 'ui' });
      viewer.clearSelection({ source: 'ui' });
      await viewer.showSystem(validSystems[0]!, { source: 'ui' });
      if (validSystems.length > 1) {
        await viewer.addStructures(validSystems.slice(1), { source: 'ui', select: false, focus: false });
      }
      viewer.frameAll();
    });
  }

  private scheduleLabelProjection() {
    if (!this.labels3dEnabled) {
      if (this.projectedLabels.length > 0) this.projectedLabels = [];
      return;
    }
    if (this.labelRaf) return;
    this.labelRaf = requestAnimationFrame(() => {
      this.labelRaf = 0;
      this.updateProjectedLabels();
    });
  }

  private updateProjectedLabels() {
    const viewer = this.viewerValue;
    const catalog = this.catalogValue;
    const viewport = this.renderRoot.querySelector('.viewport') as HTMLElement | null;
    if (!this.labels3dEnabled || !viewer || !catalog || !viewport) {
      if (this.projectedLabels.length > 0) this.projectedLabels = [];
      return;
    }
    const candidateIds: string[] = [];
    const seen = new Set<string>();
    const addCandidate = (id: string) => {
      if (seen.has(id) || candidateIds.length >= 14) return;
      const node = catalog.get(id);
      if (!node || !isStructureVisibleForSex(catalog.index, node, this.currentSex)) return;
      const d = viewer.displayOf(id);
      if (d === 'absent' || d === 'hidden') return;
      seen.add(id);
      candidateIds.push(id);
    };
    for (const id of viewer.selection) addCandidate(id);
    for (const id of this.bookmarks) addCandidate(id);
    if (candidateIds.length === 0) {
      if (this.projectedLabels.length > 0) this.projectedLabels = [];
      return;
    }
    const selectedSet = new Set(viewer.selection);
    const projected = viewer.projectStructures(candidateIds);
    const raw: RawProjectedPoint[] = projected
      .filter((p) => p.visible)
      .map((p) => {
        const node = catalog.get(p.id);
        const base = catalog.names.label(p.id, this.currentLang);
        const side = node?.side === 'left' || node?.side === 'right' ? ` (${this.text.sides[node.side]})` : '';
        return {
          id: p.id,
          label: `${base}${side}`,
          selected: selectedSet.has(p.id),
          x: p.x,
          y: p.y,
        };
      });
    this.projectedLabels = staggerProjectedLabels(raw, viewport.clientWidth, viewport.clientHeight);
  }

  private getDrawNormalizedPoint(e: PointerEvent): { x: number; y: number } | null {
    const canvas = this.renderRoot.querySelector('.draw-canvas') as HTMLCanvasElement | null;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
      y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    };
  }

  private redrawDrawCanvas() {
    const canvas = this.renderRoot.querySelector('.draw-canvas') as HTMLCanvasElement | null;
    if (!canvas) return;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w <= 0 || h <= 0) return;
    const dpr = Math.min(2, typeof devicePixelRatio === 'number' ? devicePixelRatio : 1);
    const targetW = Math.round(w * dpr);
    const targetH = Math.round(h * dpr);
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, targetW, targetH);
    const all = this.activeDrawStroke ? [...this.drawStrokes, this.activeDrawStroke] : this.drawStrokes;
    renderStrokesToContext(ctx, targetW, targetH, all);
  }

  private readonly onDrawPointerDown = (e: PointerEvent) => {
    if (!this.drawActive || e.button !== 0) return;
    const pt = this.getDrawNormalizedPoint(e);
    if (!pt) return;
    e.preventDefault();
    (e.currentTarget as HTMLCanvasElement).setPointerCapture(e.pointerId);
    this.activeDrawStroke = { tool: this.drawTool, color: this.drawColor, points: [pt], pointerId: e.pointerId };
    this.redrawDrawCanvas();
  };

  private readonly onDrawPointerMove = (e: PointerEvent) => {
    const cur = this.activeDrawStroke;
    if (!cur || cur.pointerId !== e.pointerId) return;
    const pt = this.getDrawNormalizedPoint(e);
    if (!pt) return;
    if (cur.tool === 'pen') {
      const last = cur.points[cur.points.length - 1];
      if (!last || Math.hypot(pt.x - last.x, pt.y - last.y) > 0.0025) cur.points.push(pt);
    } else {
      cur.points = [cur.points[0]!, pt];
    }
    this.redrawDrawCanvas();
  };

  private readonly onDrawPointerUp = (e: PointerEvent) => {
    const cur = this.activeDrawStroke;
    if (!cur || cur.pointerId !== e.pointerId) return;
    this.activeDrawStroke = null;
    if (cur.points.length > 0) {
      this.drawStrokes = [...this.drawStrokes, { tool: cur.tool, color: cur.color, points: cur.points }];
    }
    this.redrawDrawCanvas();
  };

  private async buildSnapshotDataUrl(transparent: boolean, includeOverlays: boolean): Promise<string | null> {
    const viewer = this.viewerValue;
    if (!viewer) return null;
    const baseUrl = viewer.capturePng({ transparent });
    if (!baseUrl) return null;
    if (!includeOverlays || ((!this.labels3dEnabled || this.projectedLabels.length === 0) && this.drawStrokes.length === 0)) {
      return baseUrl;
    }
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = reject;
      el.src = baseUrl;
    }).catch(() => null);
    if (!img) return baseUrl;
    const w = img.naturalWidth || 1280;
    const h = img.naturalHeight || 720;
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d');
    if (!ctx) return baseUrl;
    ctx.drawImage(img, 0, 0, w, h);

    const viewport = this.renderRoot.querySelector('.viewport') as HTMLElement | null;
    const vw = viewport?.clientWidth || w;
    const vh = viewport?.clientHeight || h;
    const sx = w / vw;
    const sy = h / vh;
    const scale = Math.min(sx, sy);

    if (this.drawStrokes.length > 0) {
      renderStrokesToContext(ctx, w, h, this.drawStrokes);
    }

    if (this.labels3dEnabled && this.projectedLabels.length > 0) {
      ctx.save();
      ctx.font = `600 ${Math.round(12 * scale)}px system-ui, -apple-system, sans-serif`;
      ctx.textBaseline = 'middle';
      for (const p of this.projectedLabels) {
        const ax = p.ax * sx;
        const ay = p.ay * sy;
        const lx = p.lx * sx + 10 * scale;
        const ly = p.ly * sy;
        ctx.strokeStyle = p.selected ? '#60a5fa' : 'rgba(255,255,255,0.72)';
        ctx.lineWidth = Math.max(1.5, 1.5 * scale);
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(lx, ly);
        ctx.stroke();

        ctx.fillStyle = p.selected ? '#60a5fa' : '#f9fafb';
        ctx.beginPath();
        ctx.arc(ax, ay, Math.max(3, 3.5 * scale), 0, Math.PI * 2);
        ctx.fill();

        const padX = 8 * scale;
        const textW = Math.min(185 * scale, ctx.measureText(p.label).width);
        const boxW = textW + padX * 2;
        const boxH = 22 * scale;
        const bx = lx;
        const by = ly - boxH / 2;
        ctx.fillStyle = p.selected ? 'rgba(29, 78, 216, 0.94)' : 'rgba(14, 19, 32, 0.9)';
        ctx.strokeStyle = p.selected ? '#60a5fa' : 'rgba(255, 255, 255, 0.25)';
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 6 * scale);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.fillText(p.label, bx + padX, ly, 185 * scale);
      }
      ctx.restore();
    }
    return out.toDataURL('image/png');
  }

  private async openSnapshotDialog() {
    if (!this.viewerValue) return;
    if (this.labels3dEnabled) this.updateProjectedLabels();
    const dataUrl = await this.buildSnapshotDataUrl(false, true);
    this.snapshotState = { open: true, transparent: false, includeOverlays: true, dataUrl };
    await this.updateComplete;
    (this.renderRoot.querySelector('dialog.snapshot-dialog') as HTMLDialogElement | null)?.showModal();
  }

  private async updateSnapshotOptions(partial: Partial<Pick<SnapshotState, 'transparent' | 'includeOverlays'>>) {
    if (!this.snapshotState) return;
    const next = { ...this.snapshotState, ...partial };
    next.dataUrl = await this.buildSnapshotDataUrl(next.transparent, next.includeOverlays);
    this.snapshotState = next;
  }

  private downloadSnapshot() {
    const url = this.snapshotState?.dataUrl;
    if (!url) return;
    const a = document.createElement('a');
    a.href = url;
    a.download = `svitylo-anatomy-${this.currentSex}-${Date.now()}.png`;
    a.click();
  }

  private renderStudioBar(viewer: AtlasViewer) {
    const s = this.text;
    const mode = this.interactionMode;
    const isClipped = viewer.isClipped;
    const faded = viewer.fadedCount;
    const canUndo = viewer.canUndoDissect;
    const r = this.clipRange;
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const toolsActive = this.labels3dEnabled || this.drawActive;
    return html`<div class="studio-bar glass" role="toolbar" aria-label=${s.modeToolbar}>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(mode === 'select')}
        aria-label=${s.modeSelect}
        title=${s.modeSelectHint}
        @click=${() => this.setInteractionMode('select')}
      >
        ${icons.pointer}<span class="studio-label">${s.modeSelect}</span>
      </button>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(mode === 'fade')}
        aria-label=${s.modeFade}
        title=${s.modeFadeHint}
        @click=${() => this.setInteractionMode(mode === 'fade' ? 'select' : 'fade')}
      >
        ${icons.ghost}<span class="studio-label">${s.modeFade}</span>
      </button>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(mode === 'hide')}
        aria-label=${s.modeHide}
        title=${s.modeHideHint}
        @click=${() => this.setInteractionMode(mode === 'hide' ? 'select' : 'hide')}
      >
        ${icons.dissect}<span class="studio-label">${s.modeHide}</span>
      </button>
      <span class="studio-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="studio-btn"
        ?disabled=${!canUndo}
        aria-label=${s.undoDissect}
        title=${s.undoDissect}
        @click=${() => {
          viewer.undoDissect({ source: 'ui' });
          this.revision++;
        }}
      >
        ${icons.undo}
      </button>
      ${faded > 0 || viewer.hiddenCount > 0
        ? html`<button
            type="button"
            class="studio-btn"
            aria-label=${s.restoreAll}
            title=${s.restoreAll}
            @click=${() => {
              viewer.showHidden({ source: 'ui' });
              this.revision++;
            }}
          >
            ${icons.eye}
          </button>`
        : nothing}
      <span class="studio-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="studio-btn depth-button"
        aria-haspopup="true"
        aria-expanded=${String(this.depthOpen)}
        ?data-active=${this.depthLevel !== 'full'}
        aria-label=${s.depthPeel}
        title=${s.depthPeel}
        @click=${(e: Event) => this.toggleStudioPopover('depth', e)}
      >
        ${icons.depthPeel}<span class="studio-label">${s.depthPeel}</span>
      </button>
      <button
        type="button"
        class="studio-btn clip-button"
        aria-haspopup="true"
        aria-expanded=${String(this.clipOpen)}
        ?data-active=${isClipped}
        aria-label=${s.crossSection}
        title=${s.crossSectionHint}
        @click=${(e: Event) => this.toggleStudioPopover('clip', e)}
      >
        ${icons.slice}<span class="studio-label">${s.crossSection}</span>
      </button>
      <span class="studio-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="studio-btn tools-button"
        aria-haspopup="true"
        aria-expanded=${String(this.toolsOpen)}
        ?data-active=${toolsActive}
        aria-label=${s.tools}
        title=${s.toolsHint}
        @click=${(e: Event) => this.toggleStudioPopover('tools', e)}
      >
        ${icons.tools}<span class="studio-label">${s.tools}</span>
      </button>
    </div>`;
  }

  private toggleStudioPopover(which: 'depth' | 'clip' | 'tools', e?: Event) {
    const isOpen = which === 'depth' ? this.depthOpen : which === 'clip' ? this.clipOpen : this.toolsOpen;
    const next = !isOpen;
    this.depthOpen = which === 'depth' && next;
    this.clipOpen = which === 'clip' && next;
    this.toolsOpen = which === 'tools' && next;
    this.transparencyOpen = false;
    this.viewsOpen = false;
    this.settingsOpen = false;
    this.dockMenuSystemId = null;
    if (next && this.narrow) {
      this.panelOpen = false;
      this.sheetOpen = false;
    }
    if (next) {
      const stage = this.renderRoot.querySelector('main.stage') as HTMLElement | null;
      const btn = (e?.currentTarget as HTMLElement | null) ?? null;
      if (stage && btn) {
        const sr = stage.getBoundingClientRect();
        const br = btn.getBoundingClientRect();
        this.studioPopoverAnchor = {
          left: Math.max(8, Math.round(br.left - sr.left)),
          right: Math.max(8, Math.round(sr.right - br.right)),
          top: Math.max(54, Math.round(br.bottom - sr.top + 8)),
        };
      } else {
        this.studioPopoverAnchor = null;
      }
    }
  }

  /**
   * Renders studio bar popovers as direct stage children so horizontal scrolling inside
   * `.studio-bar` on narrow mobile screens never clips them out of view.
   */
  private renderStudioPopovers(viewer: AtlasViewer) {
    if (!this.toolsOpen && !this.depthOpen && !this.clipOpen) return nothing;
    const s = this.text;
    const isClipped = viewer.isClipped;
    const r = this.clipRange;
    const pct = (v: number) => `${Math.round(v * 100)}%`;
    const anchor = this.studioPopoverAnchor;
    const styleFor = (align: 'left' | 'right') =>
      anchor
        ? cssProps(
            align === 'right'
              ? { '--_pop-top': `${anchor.top}px`, '--_pop-right': `${anchor.right}px` }
              : { '--_pop-top': `${anchor.top}px`, '--_pop-left': `${anchor.left}px` },
          )
        : nothing;
    return html`${this.toolsOpen
        ? html`<div class="tools-popover glass" role="menu" aria-label=${s.tools} ${styleFor('right')}>
            <button
              type="button"
              class="depth-opt"
              role="menuitemcheckbox"
              aria-checked=${String(this.labels3dEnabled)}
              aria-pressed=${String(this.labels3dEnabled)}
              @click=${() => {
                this.labels3dEnabled = !this.labels3dEnabled;
                if (this.labels3dEnabled) this.updateProjectedLabels();
                else this.projectedLabels = [];
                this.toolsOpen = false;
              }}
            >
              <span class="tool-opt-label">${icons.tag3d}<span>${s.labels3d}</span></span>
            </button>
            <button
              type="button"
              class="depth-opt"
              role="menuitemcheckbox"
              aria-checked=${String(this.drawActive)}
              aria-pressed=${String(this.drawActive)}
              @click=${() => {
                this.drawActive = !this.drawActive;
                this.toolsOpen = false;
                void this.updateComplete.then(() => this.redrawDrawCanvas());
              }}
            >
              <span class="tool-opt-label">${icons.pen}<span>${s.drawMode}</span></span>
            </button>
            <button
              type="button"
              class="depth-opt"
              role="menuitem"
              @click=${() => {
                this.toolsOpen = false;
                void this.openSnapshotDialog();
              }}
            >
              <span class="tool-opt-label">${icons.camera}<span>${s.screenshot}</span></span>
            </button>
          </div>`
        : nothing}
      ${this.depthOpen
        ? html`<div class="depth-popover glass" role="menu" aria-label=${s.depthPeel} ${styleFor('left')}>
            ${DEPTH_LAYERS.map(
              (preset) => html`<button
                type="button"
                class="depth-opt"
                aria-pressed=${String(this.depthLevel === preset.id)}
                @click=${() => void this.applyDepthPreset(preset)}
              >
                <span>${s[preset.labelKey]}</span>
              </button>`,
            )}
          </div>`
        : nothing}
      ${this.clipOpen
        ? html`<div class="clip-popover glass" role="dialog" aria-label=${s.crossSection} ${styleFor('left')}>
            <div class="clip-head">
              <strong>${s.crossSection}</strong>
              <button
                type="button"
                class="btn small ghost"
                ?disabled=${!isClipped}
                @click=${() => {
                  viewer.resetClip();
                  this.clipRange = viewer.clipRange;
                }}
              >
                ${s.resetPlanes}
              </button>
            </div>
            ${(
              [
                ['x', s.planeSagittal],
                ['y', s.planeAxial],
                ['z', s.planeCoronal],
              ] as const
            ).map(
              ([axis, title]) => html`<div class="clip-axis">
                <div class="clip-axis-head">
                  <span>${title}</span>
                  <span>${pct(r[axis][0])} – ${pct(r[axis][1])}</span>
                </div>
                <div class="clip-sliders">
                  <label>
                    <span>${s.planeFrom}</span>
                    <input
                      type="range"
                      min="0"
                      max="96"
                      step="1"
                      .value=${String(Math.round(r[axis][0] * 100))}
                      aria-label=${`${title} — ${s.planeFrom}`}
                      @input=${(e: Event) => this.updateClipAxis(axis, 0, Number((e.target as HTMLInputElement).value))}
                    />
                  </label>
                  <label>
                    <span>${s.planeTo}</span>
                    <input
                      type="range"
                      min="4"
                      max="100"
                      step="1"
                      .value=${String(Math.round(r[axis][1] * 100))}
                      aria-label=${`${title} — ${s.planeTo}`}
                      @input=${(e: Event) => this.updateClipAxis(axis, 1, Number((e.target as HTMLInputElement).value))}
                    />
                  </label>
                </div>
              </div>`,
            )}
          </div>`
        : nothing}`;
  }

  private renderModeHint(viewer: AtlasViewer) {
    if (this.interactionMode === 'select' || this.drawActive) return nothing;
    const s = this.text;
    const text = this.interactionMode === 'fade' ? s.modeActiveFade : s.modeActiveHide;
    return html`<div class="mode-hint-chip glass" role="status">
      <span class="mode-hint-text">${text}</span>
      ${viewer.canUndoDissect
        ? html`<button
            type="button"
            class="btn small ghost"
            @click=${() => {
              viewer.undoDissect({ source: 'ui' });
              this.revision++;
            }}
          >
            ${s.undoDissect}
          </button>`
        : nothing}
      <button type="button" class="btn small primary" @click=${() => this.setInteractionMode('select')}>
        ${s.modeDone}
      </button>
    </div>`;
  }

  private toggleSystemLayer(systemId: string) {
    const viewer = this.viewerValue;
    if (!viewer) return;
    const state = viewer.displayOf(systemId);
    if (state === 'opaque' || state === 'ghost' || state === 'mixed') {
      viewer.hide([systemId], { source: 'ui' });
    } else if (viewer.sceneIsEmpty) {
      void this.run(() => viewer.showSystem(systemId, { source: 'ui' }));
    } else {
      void this.run(() => viewer.addStructures([systemId], { source: 'ui', select: false, focus: false }));
    }
  }

  private openSystemBrowser(systemId: string) {
    this.panelTab = 'systems';
    this.browsedSystem = systemId;
    this.browsedGroupId = null;
    this.sysFilter = '';
    if (this.leftCollapsed) this.leftCollapsed = false;
    if (this.narrow && !this.panelOpen) this.panelOpen = true;
  }

  private renderSystemsDock(viewer: AtlasViewer, catalog: AtlasCatalog) {
    const s = this.text;
    const systems = [...catalog.manifest.systems].sort((a, b) => a.order - b.order);
    const menuSys = this.dockMenuSystemId ? systems.find((sys) => sys.id === this.dockMenuSystemId) : null;
    const menuActive = menuSys ? ['opaque', 'ghost', 'mixed'].includes(viewer.displayOf(menuSys.id)) : false;
    return html`<nav class="systems-dock glass" aria-label=${s.systemsDock}>
      ${systems.map((sys) => {
        const state = viewer.displayOf(sys.id);
        const active = state === 'opaque' || state === 'ghost' || state === 'mixed';
        const label = catalog.names.label(sys.id, this.currentLang);
        const icon = SYSTEM_ICONS[sys.id] ?? icons.layersAll;
        return html`<button
          type="button"
          class="dock-btn"
          data-state=${state}
          aria-pressed=${String(active)}
          aria-label=${s.toggleSystemHint(label, active)}
          @pointerdown=${(e: PointerEvent) => {
            this.dockLongPressFired = false;
            if (e.pointerType !== 'mouse') {
              if (this.dockHoldTimer) clearTimeout(this.dockHoldTimer);
              this.dockHoldTimer = setTimeout(() => {
                this.dockLongPressFired = true;
                this.dockMenuSystemId = sys.id;
              }, 460);
            }
          }}
          @pointerup=${() => {
            if (this.dockHoldTimer) {
              clearTimeout(this.dockHoldTimer);
              this.dockHoldTimer = null;
            }
          }}
          @pointercancel=${() => {
            if (this.dockHoldTimer) {
              clearTimeout(this.dockHoldTimer);
              this.dockHoldTimer = null;
            }
          }}
          @pointerleave=${() => {
            if (this.dockHoldTimer) {
              clearTimeout(this.dockHoldTimer);
              this.dockHoldTimer = null;
            }
          }}
          @click=${() => {
            if (this.dockLongPressFired) {
              this.dockLongPressFired = false;
              return;
            }
            this.dockMenuSystemId = null;
            this.toggleSystemLayer(sys.id);
          }}
          @contextmenu=${(e: MouseEvent) => {
            e.preventDefault();
            this.dockMenuSystemId = this.dockMenuSystemId === sys.id ? null : sys.id;
          }}
        >
          ${icon}
          <span class="dock-dot" aria-hidden="true" ${cssProps({ background: sys.color })}></span>
          <span class="dock-tip" aria-hidden="true">${label}</span>
        </button>`;
      })}
      ${menuSys
        ? html`<div class="dock-menu glass" role="menu" aria-label=${catalog.names.label(menuSys.id, this.currentLang)}>
            <div class="dock-menu-title">${catalog.names.label(menuSys.id, this.currentLang)}</div>
            <button
              type="button"
              class="dock-menu-btn"
              @click=${() => {
                const id = menuSys.id;
                this.dockMenuSystemId = null;
                void this.run(() => viewer.showSystem(id, { source: 'ui' }));
              }}
            >
              ${icons.isolate}<span>${s.isolateLayer}</span>
            </button>
            <button
              type="button"
              class="dock-menu-btn"
              @click=${() => {
                const id = menuSys.id;
                this.dockMenuSystemId = null;
                this.toggleSystemLayer(id);
              }}
            >
              ${menuActive ? icons.eyeOff : icons.plus}<span>${menuActive ? s.hide : s.addLayer}</span>
            </button>
            <button
              type="button"
              class="dock-menu-btn"
              @click=${() => {
                const id = menuSys.id;
                this.dockMenuSystemId = null;
                void this.run(async () => {
                  if (!menuActive) await viewer.addStructures([id], { source: 'ui', select: false, focus: false });
                  viewer.fade([id], { source: 'ui', toggle: true });
                });
              }}
            >
              ${icons.ghost}<span>${s.fade}</span>
            </button>
            <button
              type="button"
              class="dock-menu-btn"
              @click=${() => {
                const id = menuSys.id;
                this.dockMenuSystemId = null;
                this.openSystemBrowser(id);
              }}
            >
              ${icons.grid}<span>${s.exploreParts}</span>
            </button>
          </div>`
        : nothing}
    </nav>`;
  }

  private renderCompass(viewer: AtlasViewer) {
    const s = this.text;
    const [fx, fy, fz] = this.cameraDir;
    const upRef: [number, number, number] = Math.abs(fy) > 0.96 ? [0, 0, -1] : [0, 1, 0];
    // Right = normalize(upRef x F)
    let rx = upRef[1] * fz - upRef[2] * fy;
    let ry = upRef[2] * fx - upRef[0] * fz;
    let rz = upRef[0] * fy - upRef[1] * fx;
    const rLen = Math.hypot(rx, ry, rz) || 1;
    rx /= rLen;
    ry /= rLen;
    rz /= rLen;
    // ScreenUp = F x Right
    const ux = fy * rz - fz * ry;
    const uy = fz * rx - fx * rz;
    const uz = fx * ry - fy * rx;
    const axes: { view: StandardView; vec: [number, number, number] }[] = [
      { view: 'anterior', vec: [0, 0, 1] },
      { view: 'posterior', vec: [0, 0, -1] },
      { view: 'left', vec: [1, 0, 0] },
      { view: 'right', vec: [-1, 0, 0] },
      { view: 'superior', vec: [0, 1, 0] },
      { view: 'inferior', vec: [0, -1, 0] },
    ];
    const projected = axes
      .map(({ view, vec: [ax, ay, az] }) => ({
        view,
        sx: ax * rx + ay * ry + az * rz,
        sy: -(ax * ux + ay * uy + az * uz),
        depth: ax * fx + ay * fy + az * fz,
      }))
      .sort((a, b) => a.depth - b.depth);
    return html`<div class="compass-hud glass" role="group" aria-label=${s.compassLabel}>
      <div class="compass-ring">
        ${projected.map(
          (p) => html`<button
            type="button"
            class="compass-axis"
            aria-label=${s.view[p.view]}
            title=${s.view[p.view]}
            aria-pressed=${String(this.currentView === p.view)}
            data-front=${String(p.depth > -0.1)}
            ${cssProps({ left: `${(50 + p.sx * 33).toFixed(1)}%`, top: `${(50 + p.sy * 33).toFixed(1)}%` })}
            @click=${() => {
              viewer.setView(p.view);
              this.currentView = p.view;
            }}
          >
            ${s.axisShort[p.view]}
          </button>`,
        )}
      </div>
    </div>`;
  }

  private renderHoverHud(catalog: AtlasCatalog) {
    const id = this.hoverId;
    if (!id) return nothing;
    const node = catalog.get(id);
    if (!node) return nothing;
    const masked = this.quiz.active && this.quiz.mode === 'identify' && !this.quiz.revealed && id === this.quiz.targetId;
    const sysColor = catalog.system(node.system)?.color;
    const display = catalog.names.display(id, this.currentLang);
    const label = masked ? this.text.quizHiddenMask : display?.text ?? id;
    return html`<div class="hover-hud glass" aria-hidden="true">
      ${sysColor ? html`<span class="sys-swatch" ${cssProps({ background: sysColor })}></span>` : nothing}
      <span class="hover-hud-name">${label}</span>
    </div>`;
  }

  private renderQuizBanner(catalog: AtlasCatalog) {
    const q = this.quiz;
    if (!q.active) return nothing;
    const s = this.text;
    const prompt =
      q.mode === 'identify'
        ? s.quizPromptIdentify
        : q.targetId
          ? s.quizPromptLocate(this.quizLabel(catalog, q.targetId))
          : s.quizLoading;
    return html`<div class="quiz-banner glass" role="region" aria-label=${s.quizTitle}>
      <span class="quiz-banner-text">${q.loadingTarget ? s.quizLoading : prompt}</span>
      <span class="quiz-banner-score">${s.quizScore(q.correct, q.total, q.streak)}</span>
      ${q.answered
        ? html`<button type="button" class="btn small primary" @click=${() => void this.nextQuizQuestion()}>${s.quizNext}</button>`
        : nothing}
      <button type="button" class="btn small ghost" aria-label=${s.quizStop} @click=${() => this.stopQuiz()}>
        ${icons.close}
      </button>
    </div>`;
  }

  private renderStage() {
    const s = this.text;
    const viewer = this.viewerValue;
    const catalog = this.catalogValue;
    // An embed with a target view never offers "load everything" while it is being prepared.
    const embedTarget = this.isEmbed && Boolean(this.state || this.structure || this.system);
    const empty = viewer && !embedTarget ? viewer.sceneIsEmpty && (!this.progress || this.progress.phase !== 'loading') : false;
    const p = this.progress;
    const loading = p?.phase === 'loading';
    const pct = loading && p.totalBytes ? Math.round((p.loadedBytes / p.totalBytes) * 100) : 0;
    const showStudio = Boolean(viewer && (!this.isEmbed || this.expanded));
    return html`<main class="stage" ?data-has-studio=${showStudio}>
      <div class="viewport" tabindex="0" role="application" aria-roledescription="3D" aria-label=${s.viewportLabel}></div>
      ${loading ? html`<div class="progress-line" aria-hidden="true"><span ${cssProps({ width: `${pct}%` })}></span></div>` : nothing}
      ${this.phase === 'loading'
        ? html`<div class="center"><div class="card" role="status"><p>${s.loading}</p></div></div>`
        : nothing}
      ${this.fatal
        ? html`<div class="center">
            <div class="card" role="alert">
              <h2>${this.fatal.message}</h2>
              <button class="btn primary" @click=${() => {
                this.fatal = null;
                void this.initialise();
              }}><span class="label-text">${s.retry}</span></button>
            </div>
          </div>`
        : nothing}
      ${this.phase === 'ready' && !this.webgl2
        ? html`<div class="center"><div class="card" role="alert"><h2>${s.webgl2Title}</h2><p>${s.webgl2Text}</p></div></div>`
        : nothing}
      ${empty
        ? html`<div class="center">
            <div class="card">
              <h2>${s.emptyTitle}</h2>
              <p>${s.emptyText}</p>
              <button class="btn primary load-all" @click=${() => this.run(() => this.viewerValue?.loadAll())}>
                ${icons.layersAll}<span>${s.loadAll}</span>
              </button>
            </div>
          </div>`
        : nothing}
      ${this.contextLost
        ? html`<div class="center">
            <div class="card" role="alert">
              <h2>${s.contextLostTitle}</h2>
              <p>${s.contextLostText}</p>
              <button class="btn primary" @click=${() => {
                this.contextLost = false;
                try {
                  this.viewerValue?.recreateRenderer();
                } catch (error) {
                  this.reportError(error);
                }
              }}><span>${s.restore}</span></button>
            </div>
          </div>`
        : nothing}
      ${this.statusInPanel ? nothing : html`<div class="status">${this.renderProgress()}${this.renderNotice()}</div>`}
      ${showStudio && viewer ? this.renderLabels3dLayer(viewer) : nothing}
      ${showStudio && (this.drawActive || this.drawStrokes.length > 0) ? this.renderDrawLayer() : nothing}
      ${showStudio && this.drawActive ? this.renderDrawToolbar(s) : nothing}
      ${showStudio && viewer ? this.renderStudioBar(viewer) : nothing}
      ${showStudio && viewer ? this.renderStudioPopovers(viewer) : nothing}
      ${showStudio && viewer ? this.renderModeHint(viewer) : nothing}
      ${showStudio && viewer && catalog ? this.renderSystemsDock(viewer, catalog) : nothing}
      ${showStudio && viewer ? this.renderCompass(viewer) : nothing}
      ${showStudio && catalog ? this.renderQuizBanner(catalog) : nothing}
      ${showStudio && catalog ? this.renderHoverHud(catalog) : nothing}
      ${this.isEmbed && !this.expanded ? this.renderEmbedBar() : this.renderSceneControls()}
    </main>`;
  }

  /** Embed before it is started: a label and a button; nothing is loaded yet. */
  private renderPlaceholder() {
    const s = this.text;
    const label = this.label || s.embedTitle;
    return html`<div class="embed-placeholder" lang=${this.uiLanguage}>
      <button class="embed-start glass" aria-label=${s.embedStartLabel(label)} @click=${() => this.activate()}>
        ${icons.cube}
        <span class="embed-title">${label}</span>
        <span class="embed-cta">${s.embedStart}</span>
      </button>
    </div>`;
  }

  /** Embed controls over the scene: the selected structure, reset and "open". */
  private renderEmbedBar() {
    const s = this.text;
    const viewer = this.viewerValue;
    const primary = viewer?.primarySelection;
    const name = primary ? this.catalogValue?.names.display(primary, this.currentLang) : null;
    return html`<div class="embed-bar">
      ${name ? html`<span class="embed-chip glass" lang=${name.lang}>${name.text}</span>` : html`<span></span>`}
      <div class="embed-actions glass">
        <button class="pill-btn" ?disabled=${!viewer} aria-label=${s.reset} title=${s.reset} @click=${() => this.run(() => viewer?.reset())}>
          ${icons.reset}
        </button>
        <button class="pill-btn embed-expand" title=${s.embedOpenHint} @click=${() => this.expand()}>
          ${icons.fullscreen}<span class="embed-expand-label">${s.embedOpen}</span>
        </button>
      </div>
    </div>`;
  }

  /**
   * Top bar: panel toggles, Anatomy 3D studio identity, global search, quick workspace actions,
   * sex switch, preferences, app info modal and fullscreen toggle.
   */
  private renderHeader() {
    const s = this.text;
    const catalog = this.catalogValue;
    const viewer = this.viewerValue;
    const count = (viewer ? viewer.selection : this.selection).length;
    const fullscreenLabel = this.fullscreen ? s.exitFullscreen : s.fullscreen;
    return html`<header class="bar">
      <button
        class="btn ghost icon-only panel-toggle wide-only"
        aria-controls="panel"
        aria-expanded=${String(!this.leftCollapsed)}
        aria-label=${this.leftCollapsed ? s.showStructuresPanel : s.hideStructuresPanel}
        title=${this.leftCollapsed ? s.showStructuresPanel : s.hideStructuresPanel}
        @click=${() => {
          this.leftCollapsed = !this.leftCollapsed;
          this.persistLayout();
        }}
      >
        ${this.leftCollapsed ? icons.panelLeftOpen : icons.panelLeftClose}
      </button>
      <button
        class="btn ghost icon-only only-narrow menu-button"
        aria-label=${s.menu}
        aria-controls="panel"
        aria-expanded=${String(this.panelOpen)}
        @click=${() => this.togglePanel()}
      >
        ${icons.menu}
      </button>
      <button
        type="button"
        class="brand wide-only"
        aria-label=${s.aboutApp}
        title=${`${s.brandTitle} — ${s.brandSubtitle}`}
        @click=${() => void this.openSourcesDialog()}
      >
        ${icons.brandMark}
        <span class="brand-copy">
          <span class="brand-name">${s.brandTitle}</span>
          <span class="brand-sub">${s.brandSubtitle}</span>
        </span>
      </button>
      <svitylo-anatomy-search
        .catalog=${catalog}
        .lang=${this.currentLang}
        .latin=${this.currentLatin}
        .sex=${this.currentSex}
        .strings=${s}
        @search-select=${this.onSearchSelect}
      ></svitylo-anatomy-search>
      <div class="actions">
        <button class="btn ghost action wide-only" ?disabled=${!viewer} aria-label=${s.loadAll} title=${s.loadAllHint} @click=${() => this.run(() => viewer?.loadAll())}>
          ${icons.layersAll}<span class="label-text">${s.loadAll}</span>
        </button>
        <button class="btn ghost action wide-only" ?disabled=${!viewer} aria-label=${s.reset} title=${s.reset} @click=${() => this.run(() => viewer?.reset())}>
          ${icons.reset}<span class="label-text">${s.reset}</span>
        </button>
        <span class="header-sep wide-only" aria-hidden="true"></span>
        ${this.renderSexSwitch()}
        <slot name="desktop-actions"></slot>
        <button
          class="btn ghost icon-only wide-only"
          aria-label=${s.aboutApp}
          title=${s.aboutApp}
          @click=${() => void this.openSourcesDialog()}
        >
          ${icons.info}
        </button>
        ${this.renderSettings()}
        <button class="btn ghost icon-only wide-only" aria-label=${fullscreenLabel} title=${fullscreenLabel} @click=${this.toggleFullscreen}>
          ${this.fullscreen ? icons.exitFullscreen : icons.fullscreen}
        </button>
        ${count > 0
          ? html`<button
              class="btn ghost icon-only panel-toggle wide-only"
              aria-controls="info"
              aria-expanded=${String(!this.rightCollapsed)}
              aria-label=${this.rightCollapsed ? s.showInfoPanel : s.hideInfoPanel}
              title=${this.rightCollapsed ? s.showInfoPanel : s.hideInfoPanel}
              @click=${() => (this.rightCollapsed = !this.rightCollapsed)}
            >
              ${this.rightCollapsed ? icons.panelRightOpen : icons.panelRightClose}
              ${this.rightCollapsed ? html`<span class="badge-count" aria-hidden="true">${count}</span>` : nothing}
            </button>`
          : nothing}
      </div>
    </header>`;
  }

  /** Sliding ♂/♀ switch matching Human Anatomy Atlas. */
  private renderSexSwitch() {
    const s = this.text;
    const isFemale = this.currentSex === 'female';
    const currentLabel = isFemale ? s.sexFemale : s.sexMale;
    const nextLabel = isFemale ? s.sexMale : s.sexFemale;
    const title = `${s.sexLabel}: ${currentLabel} (${s.sexHint})`;
    return html`<button
      type="button"
      class="sex-toggle"
      role="switch"
      aria-checked=${String(isFemale)}
      data-sex=${this.currentSex}
      aria-label="${s.sexLabel}: ${currentLabel} — ${nextLabel}"
      title=${title}
      @click=${() => void this.run(() => this.setSex(isFemale ? 'male' : 'female'))}
    >
      <span class="sex-toggle-thumb" aria-hidden="true"></span>
      <span class="sex-toggle-opt" data-active=${String(!isFemale)} aria-hidden="true">${icons.maleSymbol}</span>
      <span class="sex-toggle-opt" data-active=${String(isFemale)} aria-hidden="true">${icons.femaleSymbol}</span>
    </button>`;
  }

  /** EN/ES language switch, same interaction pattern as the sex switch. */
  private renderLangSwitch(_fullNames = false) {
    const s = this.text;
    const isEs = this.currentUi === 'es';
    const current = isEs ? 'es' : 'en';
    const next: 'en' | 'es' = isEs ? 'en' : 'es';
    const currentLabel = s.langNames[current];
    const nextLabel = s.langNames[next];
    return html`<button
      type="button"
      class="sex-toggle lang-toggle"
      role="switch"
      aria-checked=${String(isEs)}
      data-lang=${current}
      aria-label="${s.termLanguage}: ${currentLabel} - ${nextLabel}"
      title="${s.termLanguage}: ${currentLabel} (${s.languageHint})"
      @click=${() => {
        this.applyNames(next, this.currentLatin);
        this.revision++;
      }}
    >
      <span class="sex-toggle-thumb" aria-hidden="true"></span>
      <span class="sex-toggle-opt" data-active=${String(!isEs)} aria-hidden="true">EN</span>
      <span class="sex-toggle-opt" data-active=${String(isEs)} aria-hidden="true">ES</span>
    </button>`;
  }

  /** Runs a menu command and closes the menu. */
  private menuAction(action: () => unknown) {
    this.settingsOpen = false;
    void this.run(action);
  }

  private toggleSettings(open = !this.settingsOpen) {
    this.settingsOpen = open;
    if (open) {
      this.toolsOpen = false;
      this.viewsOpen = false;
      this.depthOpen = false;
      this.clipOpen = false;
      this.transparencyOpen = false;
      this.dockMenuSystemId = null;
      if (this.narrow) {
        this.panelOpen = false;
        this.sheetOpen = false;
      }
      void this.updateComplete.then(() => (this.renderRoot.querySelector('#settings select, #settings button') as HTMLElement | null)?.focus());
    }
  }

  /** Settings: sex, language, theme, economy mode, workspace reset and About/Sources (plus narrow actions). */
  private renderSettings() {
    const s = this.text;
    const viewer = this.viewerValue;
    const open = this.settingsOpen;
    const themeMode = this.currentThemeMode;
    const fullscreenLabel = this.fullscreen ? s.exitFullscreen : s.fullscreen;
    return html`<div class="menu-anchor">
      <button
        class="btn ghost icon-only settings-button"
        aria-haspopup="dialog"
        aria-expanded=${String(open)}
        aria-controls="settings"
        aria-label=${s.settings}
        title=${s.settings}
        @click=${() => this.toggleSettings()}
      >
        ${icons.settings}
      </button>
      <div class="popover" id="settings" role="dialog" aria-label=${s.settings} ?hidden=${!open}>
        ${this.narrow
          ? html`<div class="popover-section">
              <button class="menu-item" ?disabled=${!viewer} @click=${() => this.menuAction(() => viewer?.loadAll())}>${icons.layersAll}<span>${s.loadAll}</span></button>
              <button class="menu-item" ?disabled=${!viewer} @click=${() => this.menuAction(() => viewer?.reset())}>${icons.reset}<span>${s.reset}</span></button>
              <button class="menu-item" @click=${() => this.menuAction(() => this.toggleFullscreen())}>
                ${this.fullscreen ? icons.exitFullscreen : icons.fullscreen}<span>${fullscreenLabel}</span>
              </button>
            </div>`
          : nothing}
        <div class="field" title=${s.sexHint}>
          <span>${s.sexLabel}</span>
          <span class="sex-field-ctrl">
            <span class="sex-state-text">${this.currentSex === 'female' ? s.sexFemale : s.sexMale}</span>
            ${this.renderSexSwitch()}
          </span>
        </div>
        <div class="field">
          <span>${s.themeLabel}</span>
          <div class="seg-switch" role="group" aria-label=${s.themeLabel}>
            <button
              type="button"
              class="seg-btn"
              aria-pressed=${String(themeMode === 'dark')}
              @click=${() => this.applyTheme('dark')}
            >
              <span>${s.themeDark}</span>
            </button>
            <button
              type="button"
              class="seg-btn"
              aria-pressed=${String(themeMode === 'light')}
              @click=${() => this.applyTheme('light')}
            >
              <span>${s.themeLight}</span>
            </button>
            <button
              type="button"
              class="seg-btn"
              aria-pressed=${String(themeMode === 'auto')}
              @click=${() => this.applyTheme('auto')}
            >
              <span>${s.themeAuto}</span>
            </button>
          </div>
        </div>
        <div class="field" title=${s.languageHint}>
          <span>${s.termLanguage}</span>
          ${this.renderLangSwitch()}
        </div>
        <label class="toggle-row" title=${s.economyHint}>
          <span>${s.economy}<small>${s.economyHint}</small></span>
          <input
            class="switch"
            type="checkbox"
            role="switch"
            .checked=${this.currentQuality === 'economy'}
            ?disabled=${!viewer}
            @change=${(e: Event) => void this.run(() => this.setQuality((e.target as HTMLInputElement).checked ? 'economy' : 'standard'))}
          />
        </label>
        <div class="popover-section">
          <button type="button" class="menu-item" @click=${() => this.resetWorkspaceLayout()}>
            ${icons.workspaceReset}<span>${s.resetLayout}</span>
          </button>
          <button type="button" class="menu-item" @click=${() => this.menuAction(() => this.openSourcesDialog())}>
            ${icons.info}<span>${s.aboutApp}</span>
          </button>
        </div>
      </div>
    </div>`;
  }

  /** Visibility of the scene: isolation and hidden structures, with the way back. */
  private renderVisibilityStatus() {
    const viewer = this.viewerValue;
    if (!viewer) return nothing;
    const s = this.text;
    const hidden = viewer.hiddenCount;
    return html`${viewer.isolated
      ? html`<div class="status-line">
          <span>${s.isolatedStatus}</span>
          <button class="btn small ghost" @click=${() => viewer.clearIsolation({ source: 'ui' })}>${s.clearIsolation}</button>
        </div>`
      : nothing}${hidden > 0
      ? html`<button class="status-line action" @click=${() => viewer.showHidden({ source: 'ui' })}>
          ${icons.eye}<span>${s.showHidden(hidden)}</span>
        </button>`
      : nothing}`;
  }

  private resizeStart: { x: number; width: number; id: number } | null = null;

  private setLeftWidth(width: number) {
    this.leftWidth = Math.round(Math.min(520, Math.max(220, width)));
  }

  private readonly onResizePointerDown = (e: PointerEvent) => {
    const panel = this.renderRoot.querySelector('aside.panel') as HTMLElement | null;
    if (!panel) return;
    e.preventDefault();
    this.resizeStart = { x: e.clientX, width: panel.getBoundingClientRect().width, id: e.pointerId };
    const handle = e.currentTarget as HTMLElement;
    handle.setPointerCapture(e.pointerId);
    handle.toggleAttribute('data-active', true);
  };

  private readonly onResizePointerMove = (e: PointerEvent) => {
    const start = this.resizeStart;
    if (!start || start.id !== e.pointerId) return;
    this.setLeftWidth(start.width + e.clientX - start.x);
  };

  private readonly onResizePointerUp = (e: PointerEvent) => {
    if (!this.resizeStart || this.resizeStart.id !== e.pointerId) return;
    this.resizeStart = null;
    (e.currentTarget as HTMLElement).toggleAttribute('data-active', false);
    this.persistLayout();
  };

  private readonly onResizeKeyDown = (e: KeyboardEvent) => {
    const panel = this.renderRoot.querySelector('aside.panel') as HTMLElement | null;
    if (!panel || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    this.setLeftWidth(panel.getBoundingClientRect().width + (e.key === 'ArrowRight' ? 16 : -16));
    this.persistLayout();
  };

  private quizLabel(catalog: AtlasCatalog, id: string): string {
    const node = catalog.get(id);
    const base = catalog.names.label(id, this.currentLang);
    if (!node) return base;
    return node.side === 'left' || node.side === 'right' ? `${base} (${this.text.sides[node.side]})` : base;
  }

  private quizPool(system: string) {
    const catalog = this.catalogValue;
    if (!catalog) return [];
    return catalog.index.structures.filter(
      (n) =>
        n.kind === 'structure' &&
        !n.entry.gap &&
        n.system !== 'insertions' &&
        (system === 'all' || n.system === system) &&
        isStructureVisibleForSex(catalog.index, n, this.currentSex) &&
        catalog.index.hasGeometry(n, 'all') &&
        Boolean(catalog.names.display(n.id, this.currentLang)?.text),
    );
  }

  private saveQuizStats(q: QuizState) {
    writeStorageJson(QUIZ_STATS_KEY, { correct: q.correct, total: q.total, bestStreak: q.bestStreak });
  }

  private async nextQuizQuestion() {
    const catalog = this.catalogValue;
    const viewer = this.viewerValue;
    if (!catalog || !viewer) return;
    const pool = this.quizPool(this.quiz.system);
    if (!pool.length) return;
    const prevId = this.quiz.targetId;
    let target = pool[Math.floor(Math.random() * pool.length)]!;
    if (pool.length > 1 && target.id === prevId) {
      target = pool[(pool.indexOf(target) + 1) % pool.length]!;
    }
    let choices: string[] = [];
    if (this.quiz.mode === 'identify') {
      const sameSystem = pool.filter((n) => n.system === target.system);
      const distractorSource = sameSystem.length >= 4 ? sameSystem : pool;
      const usedNames = new Set<string>([catalog.names.label(target.id, this.currentLang)]);
      const picked: string[] = [target.id];
      const candidates = [...distractorSource].sort(() => Math.random() - 0.5);
      for (const c of candidates) {
        if (picked.length >= 4) break;
        const name = catalog.names.label(c.id, this.currentLang);
        if (usedNames.has(name)) continue;
        usedNames.add(name);
        picked.push(c.id);
      }
      choices = picked.sort(() => Math.random() - 0.5);
    }
    this.quiz = {
      ...this.quiz,
      active: true,
      targetId: target.id,
      choices,
      selectedChoice: null,
      answered: false,
      revealed: false,
      isCorrect: null,
      loadingTarget: true,
    };
    const qSession = target.id;
    try {
      if (this.quiz.mode === 'identify') {
        await viewer.selectStructure(target.id, { source: 'ui', ensureVisible: true });
        await viewer.showSurroundings(target.id, { level: 1, transparency: 0.75 });
      } else {
        viewer.clearSelection({ source: 'ui' });
        viewer.clearIsolation({ source: 'ui' });
        const sysDisplay = viewer.displayOf(target.system);
        if (sysDisplay !== 'opaque' && sysDisplay !== 'mixed') {
          await viewer.showSystem(target.system, { source: 'ui' });
        }
        viewer.frameAll();
      }
    } catch (error) {
      this.reportError(error);
    } finally {
      if (this.quiz.targetId === qSession) {
        this.quiz = { ...this.quiz, loadingTarget: false };
      }
    }
  }

  private answerQuizIdentify(choiceId: string) {
    if (!this.quiz.active || this.quiz.answered || !this.quiz.targetId) return;
    const ok = choiceId === this.quiz.targetId;
    const streak = ok ? this.quiz.streak + 1 : 0;
    const next: QuizState = {
      ...this.quiz,
      selectedChoice: choiceId,
      answered: true,
      revealed: true,
      isCorrect: ok,
      correct: this.quiz.correct + (ok ? 1 : 0),
      total: this.quiz.total + 1,
      streak,
      bestStreak: Math.max(this.quiz.bestStreak, streak),
    };
    this.quiz = next;
    this.saveQuizStats(next);
  }

  private handleQuizLocateClick(clickedId: string) {
    if (!this.quiz.active || this.quiz.mode !== 'locate' || this.quiz.answered || !this.quiz.targetId) return;
    const ok = clickedId === this.quiz.targetId;
    const streak = ok ? this.quiz.streak + 1 : 0;
    const next: QuizState = {
      ...this.quiz,
      selectedChoice: clickedId,
      answered: true,
      revealed: true,
      isCorrect: ok,
      correct: this.quiz.correct + (ok ? 1 : 0),
      total: this.quiz.total + 1,
      streak,
      bestStreak: Math.max(this.quiz.bestStreak, streak),
    };
    this.quiz = next;
    this.saveQuizStats(next);
  }

  private async revealQuizAnswer() {
    if (!this.quiz.active || !this.quiz.targetId) return;
    const next: QuizState = {
      ...this.quiz,
      answered: true,
      revealed: true,
      isCorrect: false,
      total: this.quiz.answered ? this.quiz.total : this.quiz.total + 1,
      streak: 0,
    };
    this.quiz = next;
    this.saveQuizStats(next);
    if (this.viewerValue) {
      await this.run(() => this.viewerValue!.selectStructure(this.quiz.targetId!, { source: 'ui', ensureVisible: true }));
    }
  }

  private stopQuiz() {
    this.quiz = {
      ...this.quiz,
      active: false,
      answered: false,
      revealed: false,
      loadingTarget: false,
    };
  }

  private renderBookmarksContent(catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    const valid = catalog
      ? this.bookmarks.filter((id) => {
          const node = catalog.get(id);
          return Boolean(node && isStructureVisibleForSex(catalog.index, node, this.currentSex));
        })
      : [];
    return html`${valid.length
      ? html`<div class="bookmarks-head">
            <span class="muted">${valid.length}</span>
            <button
              type="button"
              class="btn small ghost"
              @click=${() => {
                this.bookmarks = [];
                writeStorageJson(BOOKMARKS_KEY, []);
              }}
            >
              ${s.clearPins}
            </button>
          </div>
          <ul class="bookmarks-list">
            ${valid.map((id) => {
              const node = catalog!.get(id)!;
              const sysColor = catalog!.system(node.system)?.color;
              const side = node.side === 'left' || node.side === 'right' ? ` (${s.sides[node.side]})` : '';
              return html`<li class="bookmark-row">
                <button
                  type="button"
                  class="bookmark-go"
                  @click=${() => {
                    if (!viewer) {
                      this.selection = [id];
                      this.expandedCards = new Set([id]);
                      return;
                    }
                    void this.run(() => viewer.selectStructure(id, { source: 'ui', ensureVisible: true }));
                    this.closePanelIfNarrow();
                  }}
                >
                  ${sysColor ? html`<span class="sys-swatch" aria-hidden="true" ${cssProps({ background: sysColor })}></span>` : nothing}
                  <span class="bookmark-text">
                    <span class="bookmark-name">${catalog!.names.label(id, this.currentLang)}${side}</span>
                    <span class="bookmark-sys">${catalog!.names.label(node.system, this.currentLang)}</span>
                  </span>
                </button>
                <button
                  type="button"
                  class="btn small ghost icon-only"
                  aria-label=${`${s.pinRemove}: ${catalog!.names.label(id, this.currentLang)}`}
                  @click=${() => this.toggleBookmark(id)}
                >
                  ${icons.close}
                </button>
              </li>`;
            })}
          </ul>`
      : html`<p class="empty-hint">${icons.bookmark}<span>${s.pinsEmpty}</span></p>`}`;
  }

  private renderBookmarksTab(catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    return html`<div class="panel-subview">${this.renderBookmarksContent(catalog, viewer, s)}</div>`;
  }

  private renderQuizTab(catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    const q = this.quiz;
    const systems = catalog ? catalog.manifest.systems.filter((sys) => sys.id !== 'insertions') : [];
    const targetName = catalog && q.targetId ? this.quizLabel(catalog, q.targetId) : '';
    return html`<div class="panel-subview quiz-panel">
      <div class="quiz-card">
        <h3>${s.quizTitle}</h3>
        <div class="quiz-modes" role="group" aria-label=${s.quizTitle}>
          <button
            type="button"
            class="quiz-mode-btn"
            aria-pressed=${String(q.mode === 'identify')}
            @click=${() => {
              this.quiz = { ...this.quiz, mode: 'identify' };
              if (this.quiz.active) void this.nextQuizQuestion();
            }}
          >
            ${s.quizModeIdentify}
          </button>
          <button
            type="button"
            class="quiz-mode-btn"
            aria-pressed=${String(q.mode === 'locate')}
            @click=${() => {
              this.quiz = { ...this.quiz, mode: 'locate' };
              if (this.quiz.active) void this.nextQuizQuestion();
            }}
          >
            ${s.quizModeLocate}
          </button>
        </div>
        <label class="quiz-label">
          <span>${s.quizSystem}</span>
          <select
            class="quiz-select"
            .value=${q.system}
            @change=${(e: Event) => {
              this.quiz = { ...this.quiz, system: (e.target as HTMLSelectElement).value };
              if (this.quiz.active) void this.nextQuizQuestion();
            }}
          >
            <option value="all">${s.quizAllSystems}</option>
            ${systems.map(
              (sys) => html`<option value=${sys.id}>${catalog!.names.label(sys.id, this.currentLang)}</option>`,
            )}
          </select>
        </label>
        <div class="quiz-score">
          <span>${s.quizScore(q.correct, q.total, q.streak)}</span>
        </div>
        ${!q.active
          ? html`<button
              type="button"
              class="btn primary"
              ?disabled=${!viewer || !catalog}
              @click=${() => {
                void this.nextQuizQuestion();
                this.closePanelIfNarrow();
              }}
            >
              ${icons.quiz}<span>${s.quizStart}</span>
            </button>`
          : html`<div class="quiz-actions">
              <button type="button" class="btn small primary" ?disabled=${q.loadingTarget} @click=${() => void this.nextQuizQuestion()}>
                ${s.quizNext}
              </button>
              ${!q.answered
                ? html`<button type="button" class="btn small" ?disabled=${q.loadingTarget} @click=${() => void this.revealQuizAnswer()}>
                    ${s.quizReveal}
                  </button>`
                : nothing}
              <button type="button" class="btn small ghost" @click=${() => this.stopQuiz()}>${s.quizStop}</button>
            </div>`}
      </div>
      ${q.active && catalog
        ? html`<div class="quiz-card">
            <p class="quiz-prompt">
              ${q.loadingTarget
                ? s.quizLoading
                : q.mode === 'identify'
                  ? s.quizPromptIdentify
                  : q.targetId
                    ? s.quizPromptLocate(targetName)
                    : ''}
            </p>
            ${q.mode === 'identify' && q.choices.length
              ? html`<div class="quiz-choices">
                  ${q.choices.map((cid) => {
                    const state = !q.answered
                      ? 'idle'
                      : cid === q.targetId
                        ? 'correct'
                        : cid === q.selectedChoice
                          ? 'wrong'
                          : 'idle';
                    return html`<button
                      type="button"
                      class="quiz-choice"
                      data-state=${state}
                      ?disabled=${q.answered || q.loadingTarget}
                      @click=${() => this.answerQuizIdentify(cid)}
                    >
                      ${this.quizLabel(catalog, cid)}
                    </button>`;
                  })}
                </div>`
              : nothing}
            ${q.answered && q.targetId
              ? html`<p class="quiz-feedback" data-ok=${String(Boolean(q.isCorrect))}>
                  ${q.isCorrect ? s.quizCorrect : s.quizIncorrect(targetName)}
                </p>`
              : nothing}
          </div>`
        : nothing}
    </div>`;
  }

  private renderLabels3dLayer(viewer: AtlasViewer) {
    if (!this.labels3dEnabled || this.projectedLabels.length === 0) return nothing;
    const s = this.text;
    return html`<div class="labels3d-layer" role="group" aria-label=${s.labels3d}>
      <svg class="labels3d-svg" aria-hidden="true">
        ${this.projectedLabels.map(
          (p) => svg`
            <line
              x1=${p.ax}
              y1=${p.ay}
              x2=${p.lx + 12}
              y2=${p.ly}
              stroke=${p.selected ? '#60a5fa' : 'rgba(255, 255, 255, 0.65)'}
              stroke-width="1.5"
            />
            <circle
              cx=${p.ax}
              cy=${p.ay}
              r="3.5"
              fill=${p.selected ? '#60a5fa' : '#f9fafb'}
              stroke="#0e1320"
              stroke-width="1.2"
            />
          `,
        )}
      </svg>
      ${this.projectedLabels.map(
        (p) => html`<button
          type="button"
          class="label3d-pin"
          data-selected=${String(p.selected)}
          ${cssProps({ left: `${p.lx}px`, top: `${p.ly}px` })}
          @click=${() => void this.run(() => viewer.selectStructure(p.id, { source: 'ui', ensureVisible: true }))}
        >
          ${p.label}
        </button>`,
      )}
    </div>`;
  }

  private renderDrawLayer() {
    return html`<canvas
      class="draw-canvas"
      data-active=${String(this.drawActive)}
      @pointerdown=${this.onDrawPointerDown}
      @pointermove=${this.onDrawPointerMove}
      @pointerup=${this.onDrawPointerUp}
      @pointercancel=${this.onDrawPointerUp}
    ></canvas>`;
  }

  private renderDrawToolbar(s: UiStrings) {
    return html`<div class="draw-toolbar glass" role="toolbar" aria-label=${s.drawMode}>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(this.drawTool === 'pen')}
        aria-label=${s.drawFreehand}
        title=${s.drawFreehand}
        @click=${() => (this.drawTool = 'pen')}
      >
        ${icons.pen}
      </button>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(this.drawTool === 'arrow')}
        aria-label=${s.drawArrow}
        title=${s.drawArrow}
        @click=${() => (this.drawTool = 'arrow')}
      >
        ${icons.arrowTool}
      </button>
      <button
        type="button"
        class="studio-btn"
        aria-pressed=${String(this.drawTool === 'circle')}
        aria-label=${s.drawCircle}
        title=${s.drawCircle}
        @click=${() => (this.drawTool = 'circle')}
      >
        ${icons.circleTool}
      </button>
      <span class="studio-sep" aria-hidden="true"></span>
      ${DRAW_COLORS.map(
        (c) => html`<button
          type="button"
          class="color-swatch"
          aria-pressed=${String(this.drawColor === c)}
          aria-label=${c}
          ${cssProps({ background: c })}
          @click=${() => (this.drawColor = c)}
        ></button>`,
      )}
      <span class="studio-sep" aria-hidden="true"></span>
      <button
        type="button"
        class="studio-btn"
        ?disabled=${this.drawStrokes.length === 0}
        aria-label=${s.drawUndo}
        title=${s.drawUndo}
        @click=${() => {
          this.drawStrokes = this.drawStrokes.slice(0, -1);
          this.redrawDrawCanvas();
        }}
      >
        ${icons.undo}
      </button>
      <button
        type="button"
        class="studio-btn"
        ?disabled=${this.drawStrokes.length === 0}
        aria-label=${s.drawClear}
        title=${s.drawClear}
        @click=${() => {
          this.drawStrokes = [];
          this.redrawDrawCanvas();
        }}
      >
        ${icons.trash}
      </button>
      <button type="button" class="studio-btn" aria-label=${s.close} title=${s.close} @click=${() => (this.drawActive = false)}>
        ${icons.close}
      </button>
    </div>`;
  }

  private renderSnapshotDialog() {
    const s = this.text;
    const snap = this.snapshotState;
    return html`<dialog class="snapshot-dialog" aria-labelledby="snapshot-title" @close=${() => (this.snapshotState = null)}>
      <div class="dialog-head">
        <h2 id="snapshot-title">${s.screenshotTitle}</h2>
        <button
          type="button"
          class="btn icon-only"
          aria-label=${s.close}
          @click=${(e: Event) => ((e.target as HTMLElement).closest('dialog') as HTMLDialogElement).close()}
        >
          ${icons.close}
        </button>
      </div>
      <div class="dialog-body snapshot-controls">
        <div class="snapshot-preview-wrap">
          ${snap?.dataUrl ? html`<img src=${snap.dataUrl} alt=${s.screenshotTitle} />` : nothing}
        </div>
        <div class="seg-switch" role="group" aria-label=${s.screenshotTitle}>
          <button
            type="button"
            class="seg-btn"
            aria-pressed=${String(!snap?.transparent)}
            @click=${() => void this.updateSnapshotOptions({ transparent: false })}
          >
            ${s.screenshotBgCurrent}
          </button>
          <button
            type="button"
            class="seg-btn"
            aria-pressed=${String(Boolean(snap?.transparent))}
            @click=${() => void this.updateSnapshotOptions({ transparent: true })}
          >
            ${s.screenshotBgTransparent}
          </button>
        </div>
        <label class="toggle-row">
          <span>${s.screenshotIncludeOverlays}</span>
          <input
            class="switch"
            type="checkbox"
            role="switch"
            .checked=${Boolean(snap?.includeOverlays)}
            @change=${(e: Event) => void this.updateSnapshotOptions({ includeOverlays: (e.target as HTMLInputElement).checked })}
          />
        </label>
        <button type="button" class="btn primary" ?disabled=${!snap?.dataUrl} @click=${() => this.downloadSnapshot()}>
          ${icons.download}<span>${s.screenshotDownload}</span>
        </button>
      </div>
    </dialog>`;
  }

  private async openSourcesDialog() {
    this.sourcesOpen = true;
    this.settingsOpen = false;
    await this.updateComplete;
    (this.renderRoot.querySelector('dialog.sources') as HTMLDialogElement | null)?.showModal();
  }

  private renderSourcesDialog() {
    const s = this.text;
    const assets = this.catalogValue?.manifest.assets ?? [];
    const dataVersion = this.catalogValue?.manifest.version ?? DEFAULT_DATA_VERSION;
    return html`<dialog class="sources" aria-labelledby="sources-title" @close=${() => (this.sourcesOpen = false)}>
      <div class="dialog-head">
        <h2 id="sources-title">${s.aboutApp}</h2>
        <button
          type="button"
          class="btn icon-only"
          aria-label=${s.close}
          @click=${(e: Event) => ((e.target as HTMLElement).closest('dialog') as HTMLDialogElement).close()}
        >
          ${icons.close}
        </button>
      </div>
      <div class="dialog-body">
        <div class="about-hero">
          ${icons.brandMark}
          <div>
            <p class="about-hero-title">${s.brandTitle}</p>
            <p class="about-hero-sub">${s.brandSubtitle} · v${dataVersion}</p>
          </div>
          <span class="about-pill" title=${s.offlineStatusHint}>${s.offlineStatusLabel}</span>
        </div>
        <p>${s.sourcesIntro}</p>
        ${assets.map(
          (asset) => html`<article class="asset">
            <h3>${asset.title || asset.id}</h3>
            <dl>
              <dt>${s.licence}</dt>
              <dd>${asset.license.name}</dd>
              ${asset.authors.length
                ? html`<dt>${s.author}</dt>
                    <dd>${asset.authors.join(', ')}</dd>`
                : nothing}
              ${asset.source?.name
                ? html`<dt>${s.source}</dt>
                    <dd>${asset.source.name}</dd>`
                : nothing}
              ${asset.attribution
                ? html`<dt>${s.attribution}</dt>
                    <dd>${asset.attribution}</dd>`
                : nothing}
            </dl>
          </article>`,
        )}
        <article class="asset">
          <h3>${s.codeLicence}</h3>
          <p class="muted">${s.codeLicenceText}</p>
        </article>
      </div>
    </dialog>`;
  }

  private async applyBodyRegion(region: BodyRegionPreset) {
    const viewer = this.viewerValue;
    const catalog = this.catalogValue;
    if (!viewer || !catalog) return;
    const validIds = region.ids.filter((id) => {
      const node = catalog.get(id);
      return Boolean(node && isStructureVisibleForSex(catalog.index, node, this.currentSex));
    });
    if (validIds.length === 0) return;
    await this.run(async () => {
      viewer.clearIsolation({ source: 'ui' });
      await viewer.showStructure(validIds[0]!, { source: 'ui', focus: false });
      if (validIds.length > 1) {
        await viewer.addStructures(validIds.slice(1), { source: 'ui', select: false, focus: false });
      }
      viewer.clearSelection({ source: 'ui' });
      viewer.focus(validIds);
    });
    this.closePanelIfNarrow();
  }

  private renderSystemsTab(catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    if (!catalog) return nothing;
    const systems = [...catalog.manifest.systems].sort((a, b) => a.order - b.order);
    if (!this.browsedSystem) {
      return html`<div class="panel-subview">
        <div class="systems-grid">
          ${systems.map((sys) => {
            const state = viewer ? viewer.displayOf(sys.id) : 'absent';
            const active = state === 'opaque' || state === 'ghost' || state === 'mixed';
            const label = catalog.names.label(sys.id, this.currentLang);
            const icon = SYSTEM_ICONS[sys.id] ?? icons.layersAll;
            const rootNode = catalog.get(sys.id);
            const groupCount = rootNode
              ? rootNode.children.filter((child) => isStructureVisibleForSex(catalog.index, child, this.currentSex)).length
              : 0;
            return html`<div class="sys-card" data-active=${String(active)}>
              <button type="button" class="sys-card-body" @click=${() => this.openSystemBrowser(sys.id)} aria-label=${`${s.exploreParts}: ${label}`}>
                <span class="sys-card-icon" aria-hidden="true" ${cssProps({ color: sys.color })}>${icon}</span>
                <span class="sys-card-text">
                  <span class="sys-card-title">${label}</span>
                  <span class="sys-card-meta">${s.partsCount(groupCount)}</span>
                </span>
              </button>
              <button
                type="button"
                class="sys-mini-btn sys-card-toggle"
                data-active=${String(active)}
                aria-pressed=${String(active)}
                ?disabled=${!viewer}
                aria-label=${s.toggleSystemHint(label, active)}
                title=${s.toggleSystemHint(label, active)}
                @click=${() => this.toggleSystemLayer(sys.id)}
              >
                ${active ? icons.eye : icons.eyeOff}
              </button>
            </div>`;
          })}
        </div>
        <div class="regions-section">
          <p class="panel-section-label">${s.bodyRegionsTitle}</p>
          <div class="regions-grid">
            ${BODY_REGIONS.map(
              (region) => html`<button
                type="button"
                class="region-btn"
                ?disabled=${!viewer}
                @click=${() => void this.applyBodyRegion(region)}
              >
                ${s[region.labelKey]}
              </button>`,
            )}
          </div>
        </div>
      </div>`;
    }

    const sys = systems.find((item) => item.id === this.browsedSystem);
    const parentId = this.browsedGroupId ?? this.browsedSystem;
    const parentNode = catalog.get(parentId);
    if (!sys || !parentNode || !isStructureVisibleForSex(catalog.index, parentNode, this.currentSex)) {
      if (this.browsedGroupId) this.browsedGroupId = null;
      else this.browsedSystem = null;
      return nothing;
    }

    const query = this.sysFilter.trim().toLowerCase();
    const visibleDescendants = () => {
      const out: NonNullable<ReturnType<AtlasCatalog['get']>>[] = [];
      const stack = [...parentNode.children].reverse();
      while (stack.length > 0) {
        const child = stack.pop()!;
        if (!isStructureVisibleForSex(catalog.index, child, this.currentSex)) continue;
        const label = catalog.names.label(child.id, this.currentLang).toLowerCase();
        const latin = (catalog.names.entry(child.id, 'la')?.name ?? '').toLowerCase();
        if (label.includes(query) || latin.includes(query)) out.push(child);
        for (let i = child.children.length - 1; i >= 0; i--) stack.push(child.children[i]!);
      }
      return out.slice(0, 120);
    };
    const items = query
      ? visibleDescendants()
      : parentNode.children.filter((child) => isStructureVisibleForSex(catalog.index, child, this.currentSex));

    const sysIcon = SYSTEM_ICONS[sys.id] ?? icons.layersAll;
    return html`<div class="panel-subview">
      <div class="sys-browser-head">
        <div class="sys-browser-nav">
          <button
            type="button"
            class="btn small ghost"
            @click=${() => {
              if (this.browsedGroupId && parentNode.parent && parentNode.parent.id !== this.browsedSystem) {
                this.browsedGroupId = parentNode.parent.id;
              } else if (this.browsedGroupId) {
                this.browsedGroupId = null;
              } else {
                this.browsedSystem = null;
                this.sysFilter = '';
              }
            }}
          >
            ${icons.chevronLeft}<span>${this.browsedGroupId ? catalog.names.label(parentNode.parent?.id ?? sys.id, this.currentLang) : s.backToSystems}</span>
          </button>
          <span class="sys-card-meta">${items.length}</span>
        </div>
        <div class="sys-browser-title-row">
          <span class="sys-card-icon" ${cssProps({ color: sys.color })}>${sysIcon}</span>
          <h3>${catalog.names.label(parentNode.id, this.currentLang)}</h3>
        </div>
        <div class="sys-browser-actions">
          <button
            type="button"
            class="btn small"
            ?disabled=${!viewer}
            @click=${() => {
              if (!viewer) return;
              void this.run(() => viewer.addStructures([parentNode.id], { source: 'ui', select: false, focus: viewer.sceneIsEmpty }));
              this.closePanelIfNarrow();
            }}
          >
            ${icons.plus}<span>${s.addLayer}</span>
          </button>
          <button
            type="button"
            class="btn small"
            ?disabled=${!viewer}
            @click=${() => {
              if (!viewer) return;
              void this.run(() => viewer.showStructure(parentNode.id, { source: 'ui' }));
              this.closePanelIfNarrow();
            }}
          >
            ${icons.isolate}<span>${s.isolateLayer}</span>
          </button>
        </div>
        <input
          class="sys-filter-input"
          type="search"
          .value=${this.sysFilter}
          placeholder=${s.searchPlaceholder}
          aria-label=${s.searchPlaceholder}
          @input=${(e: Event) => (this.sysFilter = (e.target as HTMLInputElement).value)}
        />
      </div>
      ${items.length
        ? html`<ul class="parts-list">
            ${items.map((node) => {
              const display = viewer ? viewer.displayOf(node.id) : 'absent';
              const active = display === 'opaque' || display === 'ghost' || display === 'mixed';
              const hasChildren = node.children.some((c) => isStructureVisibleForSex(catalog.index, c, this.currentSex));
              const name = catalog.names.label(node.id, this.currentLang);
              const side = node.side === 'left' || node.side === 'right' ? ` (${s.sides[node.side]})` : '';
              return html`<li class="part-row">
                <button
                  type="button"
                  class="part-go"
                  @click=${() => {
                    if (hasChildren && !query) {
                      this.browsedGroupId = node.id;
                      return;
                    }
                    if (!viewer) {
                      this.selection = [node.id];
                      this.expandedCards = new Set([node.id]);
                      return;
                    }
                    void this.run(() => viewer.selectStructure(node.id, { source: 'ui', ensureVisible: true }));
                    this.closePanelIfNarrow();
                  }}
                >
                  <span class="part-name">${name}${side}</span>
                  <span class="part-meta">
                    ${hasChildren ? s.partsCount(node.children.length) : s.kindLabels[node.kind]}
                  </span>
                </button>
                <button
                  type="button"
                  class="sys-mini-btn"
                  data-active=${String(active)}
                  aria-pressed=${String(active)}
                  ?disabled=${!viewer}
                  aria-label=${active ? `${s.hide}: ${name}` : `${s.show}: ${name}`}
                  title=${active ? s.hide : s.addLayer}
                  @click=${() => {
                    if (!viewer) return;
                    if (active) viewer.hide([node.id], { source: 'ui' });
                    else void this.run(() => viewer.addStructures([node.id], { source: 'ui', focus: false }));
                  }}
                >
                  ${active ? icons.eye : icons.eyeOff}
                </button>
                <button
                  type="button"
                  class="sys-mini-btn"
                  ?disabled=${!viewer}
                  aria-label=${`${s.fade}: ${name}`}
                  title=${s.fade}
                  @click=${() => {
                    if (!viewer) return;
                    void this.run(async () => {
                      if (!active) await viewer.addStructures([node.id], { source: 'ui', focus: false });
                      viewer.fade([node.id], { source: 'ui', toggle: true });
                    });
                  }}
                >
                  ${icons.ghost}
                </button>
                <button
                  type="button"
                  class="sys-mini-btn"
                  ?disabled=${!viewer}
                  aria-label=${`${s.isolateLayer}: ${name}`}
                  title=${s.isolateLayer}
                  @click=${() => {
                    if (!viewer) return;
                    void this.run(() => viewer.showStructure(node.id, { source: 'ui' }));
                    this.closePanelIfNarrow();
                  }}
                >
                  ${icons.isolate}
                </button>
                ${hasChildren
                  ? html`<button
                      type="button"
                      class="sys-mini-btn"
                      aria-label=${`${s.exploreParts}: ${name}`}
                      title=${s.exploreParts}
                      @click=${() => {
                        this.sysFilter = '';
                        this.browsedGroupId = node.id;
                      }}
                    >
                      ${icons.chevronRight}
                    </button>`
                  : nothing}
              </li>`;
            })}
          </ul>`
        : html`<p class="empty-hint">${icons.search}<span>${s.searchEmpty}</span></p>`}
    </div>`;
  }

  private saveCurrentView() {
    const viewer = this.viewerValue;
    const catalog = this.catalogValue;
    if (!viewer) return;
    const s = this.text;
    const state = viewer.getState();
    const fallbackName = viewer.primarySelection && catalog
      ? catalog.names.label(viewer.primarySelection, this.currentLang)
      : `${s.tabViews} ${this.savedViews.length + 1}`;
    const name = this.newViewName.trim() || fallbackName;
    const record: SavedAnatomyView = {
      id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
      name,
      createdAt: Date.now(),
      sex: this.currentSex,
      state,
      sceneCount: viewer.visibleCount,
    };
    const next = [record, ...this.savedViews].slice(0, 40);
    this.savedViews = next;
    this.newViewName = '';
    writeStorageJson(SAVED_VIEWS_KEY, next);
  }

  private async openSavedView(view: SavedAnatomyView) {
    const viewer = this.viewerValue;
    if (!viewer) return;
    await this.run(() => viewer.setState(view.state, { source: 'ui' }));
    this.closePanelIfNarrow();
  }

  private deleteSavedView(id: string) {
    const next = this.savedViews.filter((v) => v.id !== id);
    this.savedViews = next;
    writeStorageJson(SAVED_VIEWS_KEY, next);
  }

  private renderViewsContent(_catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    return html`<form
        class="views-save-form"
        @submit=${(e: Event) => {
          e.preventDefault();
          this.saveCurrentView();
        }}
      >
        <input
          type="text"
          .value=${this.newViewName}
          placeholder=${s.savedViewPlaceholder}
          aria-label=${s.savedViewPlaceholder}
          @input=${(e: Event) => (this.newViewName = (e.target as HTMLInputElement).value)}
        />
        <button type="submit" class="btn small primary" ?disabled=${!viewer}>
          ${icons.plus}<span>${s.saveCurrentView}</span>
        </button>
      </form>
      ${this.savedViews.length
        ? html`<ul class="views-list">
            ${this.savedViews.map(
              (v) => html`<li class="view-card">
                <div class="view-card-info">
                  <span class="view-card-title">${v.name}</span>
                  <span class="view-card-meta">
                    ${v.sex === 'female' ? s.sexFemaleShort : s.sexMaleShort} · ${new Date(v.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <div class="view-card-actions">
                  <button type="button" class="btn small" ?disabled=${!viewer} @click=${() => void this.openSavedView(v)}>
                    ${s.openView}
                  </button>
                  <button
                    type="button"
                    class="btn small ghost icon-only"
                    aria-label=${`${s.deleteView}: ${v.name}`}
                    title=${s.deleteView}
                    @click=${() => this.deleteSavedView(v.id)}
                  >
                    ${icons.trash}
                  </button>
                </div>
              </li>`,
            )}
          </ul>`
        : html`<p class="empty-hint">${icons.sceneSave}<span>${s.viewsEmpty}</span></p>`}`;
  }

  private renderViewsTab(catalog: AtlasCatalog | null, viewer: AtlasViewer | null, s: UiStrings) {
    return html`<div class="panel-subview">${this.renderViewsContent(catalog, viewer, s)}</div>`;
  }

  /** Left column: systems browser, structure tree, saved items, and quiz. */
  private renderPanel() {
    const s = this.text;
    const catalog = this.catalogValue;
    const viewer = this.viewerValue;
    const pinCount = catalog
      ? this.bookmarks.filter((id) => {
          const node = catalog.get(id);
          return Boolean(node && isStructureVisibleForSex(catalog.index, node, this.currentSex));
        }).length
      : 0;
    const viewCount = this.savedViews.length;
    const savedCount = pinCount + viewCount;
    const panelTitle =
      this.panelTab === 'systems' ? s.tabSystems : this.panelTab === 'tree' ? s.tabTree : this.panelTab === 'saved' ? s.tabSaved : s.tabQuiz;
    return html`<aside
      class="panel"
      id="panel"
      ?data-open=${this.panelOpen}
      aria-label=${s.panelSections}
      @keydown=${this.onPanelKeyDown}
      @pointerdown=${this.onPanelPointerDown}
      @pointerup=${this.onPanelPointerUp}
      @pointercancel=${this.onPanelPointerCancel}
    >
      <div class="panel-head">
        <h2>${panelTitle}</h2>
        <button class="btn ghost icon-only close-panel" aria-label=${s.close} @click=${() => this.togglePanel(false)}>${icons.close}</button>
      </div>
      <div class="visibility-status">${this.renderVisibilityStatus()}</div>
      ${catalog
        ? html`<div class="panel-navigation">
            <div class="panel-tabs" role="tablist" aria-label=${s.panelSections}>
              <button type="button" class="panel-tab" role="tab" aria-selected=${String(this.panelTab === 'systems')} @click=${() => (this.panelTab = 'systems')}>
                <span class="panel-tab-icon" aria-hidden="true">${icons.grid}</span><span class="panel-tab-label">${s.tabSystems}</span>
              </button>
              <button type="button" class="panel-tab" role="tab" aria-selected=${String(this.panelTab === 'tree')} @click=${() => (this.panelTab = 'tree')}>
                <span class="panel-tab-icon" aria-hidden="true">${icons.layersAll}</span><span class="panel-tab-label">${s.tabTree}</span>
              </button>
              <button type="button" class="panel-tab" role="tab" aria-selected=${String(this.panelTab === 'saved')} @click=${() => (this.panelTab = 'saved')}>
                <span class="panel-tab-icon" aria-hidden="true">${icons.bookmark}</span><span class="panel-tab-label">${s.tabSaved}</span>${savedCount ? html`<span class="panel-tab-count" aria-label=${String(savedCount)}>${savedCount}</span>` : nothing}
              </button>
              <button type="button" class="panel-tab" role="tab" aria-selected=${String(this.panelTab === 'quiz')} @click=${() => (this.panelTab = 'quiz')}>
                <span class="panel-tab-icon" aria-hidden="true">${icons.quiz}</span><span class="panel-tab-label">${s.tabQuiz}</span>
              </button>
            </div>
          </div>`
        : nothing}
      ${this.panelTab === 'systems' ? this.renderSystemsTab(catalog, viewer, s) : nothing}
      ${this.panelTab === 'tree'
        ? html`<div class="tree-toolbar">
            <p class="tree-toolbar-hint">${s.treeLabel}</p>
            <button
              type="button"
              class="tree-filter-btn"
              aria-pressed=${String(this.treeVisibleOnly)}
              @click=${() => (this.treeVisibleOnly = !this.treeVisibleOnly)}
            >
              ${icons.filterEye}<span>${s.treeVisibleOnly}</span>
            </button>
          </div>`
        : nothing}
      <svitylo-anatomy-tree
        ?hidden=${this.panelTab !== 'tree'}
        .catalog=${catalog}
        .lang=${this.currentLang}
        .latin=${this.currentLatin}
        .sex=${this.currentSex}
        .strings=${s}
        .visibleOnly=${this.treeVisibleOnly}
        .provider=${this.webgl2 ? this.provider : null}
        .selected=${viewer ? viewer.selection : this.selection}
        .revision=${this.revision}
        @tree-select=${this.onTreeSelect}
        @tree-visibility=${this.onTreeVisibility}
      ></svitylo-anatomy-tree>
      ${this.panelTab === 'saved'
        ? html`<div class="panel-subview saved-panel">
            <div class="seg-switch saved-switch" role="group" aria-label=${s.tabSaved}>
              <button type="button" class="seg-btn" aria-pressed=${String(this.savedTab === 'pins')} @click=${() => (this.savedTab = 'pins')}>
                ${icons.bookmark}<span>${s.tabPins}</span>${pinCount ? html`<span class="seg-count">${pinCount}</span>` : nothing}
              </button>
              <button type="button" class="seg-btn" aria-pressed=${String(this.savedTab === 'views')} @click=${() => (this.savedTab = 'views')}>
                ${icons.sceneSave}<span>${s.tabViews}</span>${viewCount ? html`<span class="seg-count">${viewCount}</span>` : nothing}
              </button>
            </div>
            ${this.savedTab === 'pins' ? this.renderBookmarksContent(catalog, viewer, s) : this.renderViewsContent(catalog, viewer, s)}
          </div>`
        : nothing}
      ${this.panelTab === 'quiz' ? this.renderQuizTab(catalog, viewer, s) : nothing}
      <div class="panel-status">${this.statusInPanel ? html`${this.renderProgress()}${this.renderNotice()}` : nothing}</div>
      <div
        class="resize-handle"
        role="separator"
        aria-orientation="vertical"
        aria-label=${s.panelWidth}
        aria-valuemin="220"
        aria-valuemax="520"
        aria-valuenow=${this.leftWidth ?? 300}
        tabindex="0"
        @pointerdown=${this.onResizePointerDown}
        @pointermove=${this.onResizePointerMove}
        @pointerup=${this.onResizePointerUp}
        @pointercancel=${this.onResizePointerUp}
        @keydown=${this.onResizeKeyDown}
      ></div>
    </aside>`;
  }

  protected override render() {
    if (this.isEmbed && !this.activated) return this.renderPlaceholder();
    const s = this.text;
    void this.revision;
    const selected = (this.viewerValue ? this.viewerValue.selection : this.selection).length;
    return html`<div
      class="shell"
      lang=${this.uiLanguage}
      aria-label=${s.appLabel}
      ?data-left-collapsed=${this.leftCollapsed}
      ?data-right-collapsed=${this.rightCollapsed || selected === 0}
      ?data-sheet-open=${this.narrow && this.sheetOpen && selected > 0}
      ${cssProps(this.leftWidth ? { '--_left-size': `${this.leftWidth}px` } : {})}
    >
      ${this.renderHeader()}
      <div
        class="panel-backdrop"
        ?data-open=${this.narrow && this.panelOpen}
        aria-hidden="true"
        @click=${() => this.togglePanel(false)}
      ></div>
      ${this.renderPanel()} ${this.renderStage()} ${this.renderSelection()}
      ${this.renderSnapshotDialog()} ${this.renderSourcesDialog()}
      <div class="sr-only announcer" role="status" aria-live="polite">${this.announcement}</div>
    </div>`;
  }
}

export function defineSvityloAnatomy(tag = 'svitylo-anatomy'): void {
  // The inner elements are registered here, not by importing their modules: a bundler drops an
  // import without names from a module that `sideEffects` in package.json does not list.
  defineAtlasInfo();
  defineAtlasSearch();
  defineAtlasTree();
  if (!customElements.get(tag)) customElements.define(tag, tag === 'svitylo-anatomy' ? SvityloAnatomyElement : class extends SvityloAnatomyElement {});
}


