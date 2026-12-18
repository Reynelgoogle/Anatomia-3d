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
import type { AtlasErrorCode } from '../core/errors.js';
import type { ReviewStatus } from '../schema/index.js';

export type UiLang = 'uk' | 'en' | 'es';

export interface UiStrings {
  appLabel: string;
  loading: string;
  loadAll: string;
  loadAllHint: string;
  emptyTitle: string;
  emptyText: string;
  searchPlaceholder: string;
  searchLabel: string;
  searchEmpty: string;
  searchResults: (n: number) => string;
  noGeometry: string;
  notLoaded: string;
  loadingShort: string;
  failedShort: string;
  systems: string;
  panelSections: string;
  treeLabel: string;
  expand: string;
  collapse: string;
  show: string;
  hide: string;
  showHidden: (n: number) => string;
  isolate: string;
  /** Tooltip of "Isolate" for the whole selection / for one structure. */
  isolateSelectionHint: string;
  isolateHint: string;
  clearIsolation: string;
  isolatedStatus: string;
  hideSelectionHint: string;
  /** Tooltip of the pressed whole-selection "Hide": shows the selection again. */
  showSelectionHint: string;
  hideHint: string;
  /** "Centre": the camera on the whole selection. */
  focus: string;
  focusHint: string;
  /** "Zoom to": the camera on one structure (its card). */
  zoomTo: string;
  zoomToHint: string;
  close: string;
  /** Surroundings level of the selection: the stepper in the selection block. */
  surroundingsDepth: string;
  /** The stepper while nothing is selected. */
  surroundingsNoSelection: string;
  /** Level 0: only the selection is shown. */
  selectionOnly: string;
  lessSurroundings: string;
  moreSurroundings: string;
  wholeBody: string;
  surroundingsLevelOf: (level: number, total: number) => string;
  /** The same on the camera bar of narrow layouts (the group label names the surroundings). */
  surroundingsLevelShort: (level: number, total: number) => string;
  /** Transparency of everything that is not selected: the slider on the camera bar. */
  transparency: string;
  /** The slider at its left end (opaque). */
  transparencyNone: string;
  transparencyOn: (percent: number) => string;
  transparencyOff: string;
  wholeSelection: string;
  camera: string;
  views: string;
  view: Record<'anterior' | 'posterior' | 'left' | 'right' | 'superior' | 'inferior', string>;
  zoomIn: string;
  zoomOut: string;
  fitAll: string;
  reset: string;
  share: string;
  shareTitle: string;
  shareCopy: string;
  shareCopied: string;
  shareNative: string;
  shareTooLarge: string;
  shareDownloadJson: string;
  shareUnavailable: string;
  economy: string;
  economyHint: string;
  termLanguage: string;
  languageHint: string;
  latinToggle: string;
  latinHint: string;
  settings: string;
  showStructuresPanel: string;
  hideStructuresPanel: string;
  showInfoPanel: string;
  hideInfoPanel: string;
  panelWidth: string;
  langNames: Record<'uk' | 'la' | 'en' | 'es', string>;
  sexLabel: string;
  sexMale: string;
  sexFemale: string;
  sexMaleShort: string;
  sexFemaleShort: string;
  sexHint: string;
  themeLabel: string;
  themeAuto: string;
  themeLight: string;
  themeDark: string;
  fullscreen: string;
  exitFullscreen: string;
  menu: string;
  info: string;
  selectedCount: (n: number) => string;
  nothingSelected: string;
  selectionEmptyHint: string;
  details: string;
  embedTitle: string;
  embedStart: string;
  embedStartLabel: (title: string) => string;
  embedOpen: string;
  embedOpenHint: string;
  clearSelection: string;
  deselect: string;
  sources: string;
  sourcesTitle: string;
  sourcesIntro: string;
  licence: string;
  author: string;
  source: string;
  /** Card details: what the atlas corrected in the structure (resolved issues). */
  corrected: string;
  changes: string;
  attribution: string;
  permissionBasis: string;
  audit: string;
  auditStatus: Record<'pending' | 'approved' | 'rejected', string>;
  included: string;
  excluded: string;
  commercialUse: Record<'allowed' | 'not-allowed' | 'unknown', string>;
  codeLicence: string;
  codeLicenceText: string;
  releaseDocuments: string;
  progress: (loaded: number, total: number, mbLoaded: string, mbTotal: string) => string;
  cancel: string;
  cancelled: string;
  resume: string;
  retry: string;
  dismiss: string;
  partialLoad: string;
  sides: Record<'left' | 'right' | 'median' | 'bilateral', string>;
  synonyms: string;
  path: string;
  review: string;
  anatomyReview: string;
  translationReview: string;
  reviewStatus: Record<ReviewStatus, string>;
  /** Screen reader suffix of an unreviewed Ukrainian name (the word "draft" is never shown). */
  draft: string;
  draftLegend: string;
  draftSample: string;
  nameFallback: string;
  missingName: string;
  knownIssues: string;
  gap: string;
  gapReasons: Record<'licence' | 'missing' | 'excluded', string>;
  geometry: string;
  reviewNotice: string;
  selected: (name: string) => string;
  deselected: (name: string) => string;
  selectionCleared: string;
  viewportLabel: string;
  webgl2Title: string;
  webgl2Text: string;
  contextLostTitle: string;
  contextLostText: string;
  restore: string;
  brandLabel: string;
  errors: Partial<Record<AtlasErrorCode, string>>;
  errorGeneric: string;
  unknownIdsInLink: (ids: string) => string;
  /** @deprecated Not shown since 1.2.0: links open in the loaded data, whatever version made them. */
  otherVersion: (version: string) => string;
  modeToolbar: string;
  modeSelect: string;
  modeSelectHint: string;
  modeFade: string;
  modeFadeHint: string;
  modeHide: string;
  modeHideHint: string;
  undoDissect: string;
  restoreAll: string;
  fade: string;
  unfade: string;
  crossSection: string;
  crossSectionHint: string;
  planeSagittal: string;
  planeAxial: string;
  planeCoronal: string;
  planeFrom: string;
  planeTo: string;
  resetPlanes: string;
  systemsDock: string;
  quickStart: string;
  toggleSystemHint: (name: string, active: boolean) => string;
  isolateSystem: string;
  tabTree: string;
  tabPins: string;
  tabSaved: string;
  tabQuiz: string;
  pinsEmpty: string;
  pinAdd: string;
  pinRemove: string;
  clearPins: string;
  systemLabel: string;
  laterality: string;
  kindLabels: Record<'system' | 'group' | 'structure', string>;
  substructures: (n: number) => string;
  attachments: string;
  showAttachments: string;
  compassLabel: string;
  axisShort: Record<'anterior' | 'posterior' | 'left' | 'right' | 'superior' | 'inferior', string>;
  quizTitle: string;
  quizModeIdentify: string;
  quizModeLocate: string;
  quizSystem: string;
  quizAllSystems: string;
  quizStart: string;
  quizNext: string;
  quizReveal: string;
  quizStop: string;
  quizPromptIdentify: string;
  quizPromptLocate: (name: string) => string;
  quizCorrect: string;
  quizIncorrect: (answer: string) => string;
  quizScore: (correct: number, total: number, streak: number) => string;
  quizHiddenMask: string;
  quizLoading: string;
  tabSystems: string;
  tabViews: string;
  exploreParts: string;
  backToSystems: string;
  addLayer: string;
  isolateLayer: string;
  bodyRegionsTitle: string;
  regionHeadNeck: string;
  regionThorax: string;
  regionAbdomen: string;
  regionPelvis: string;
  regionUpperLimb: string;
  regionLowerLimb: string;
  partsCount: (n: number) => string;
  treeVisibleOnly: string;
  treeVisibleEmpty: string;
  depthPeel: string;
  depthFull: string;
  depthNoSuperficial: string;
  depthDeepMuscles: string;
  depthSkeletonOrgans: string;
  depthCore: string;
  labels3d: string;
  labels3dHint: string;
  savedViewPlaceholder: string;
  saveCurrentView: string;
  viewsEmpty: string;
  openView: string;
  deleteView: string;
  drawMode: string;
  drawHint: string;
  drawFreehand: string;
  drawArrow: string;
  drawCircle: string;
  drawUndo: string;
  drawClear: string;
  screenshot: string;
  screenshotHint: string;
  screenshotTitle: string;
  screenshotBgCurrent: string;
  screenshotBgTransparent: string;
  screenshotIncludeOverlays: string;
  screenshotDownload: string;
  studyMode: string;
  studySummary: string;
  studyFunction: string;
  studyRelations: string;
  studyClinical: string;
  tools: string;
  toolsHint: string;
  infoTabStudy: string;
  infoTabParts: string;
  modeActiveFade: string;
  modeActiveHide: string;
  modeDone: string;
  brandTitle: string;
  brandSubtitle: string;
  aboutApp: string;
  offlineStatusLabel: string;
  offlineStatusHint: string;
  cameraReset: string;
  rotateLeft: string;
  rotateRight: string;
  resetLayout: string;
  standardViews: string;
}

const uk: UiStrings = {
  appLabel: '3D-атлас анатомії людини',
  loading: 'Завантаження метаданих…',
  loadAll: 'Завантажити все',
  loadAllHint: 'Завантажує все тіло в поточній якості. Можна також вибрати систему чи орган у дереві або пошуком.',
  emptyTitle: 'Модель ще не завантажена',
  emptyText: 'Виберіть систему або структуру в дереві чи пошуком — або завантажте все тіло.',
  searchPlaceholder: 'Пошук структури…',
  searchLabel: 'Пошук за назвою або синонімом (українською, іспанською, латиною, англійською)',
  searchEmpty: 'Нічого не знайдено',
  searchResults: (n) => `Знайдено: ${n}`,
  noGeometry: 'немає геометрії',
  notLoaded: 'не завантажено',
  loadingShort: 'завантажується',
  failedShort: 'помилка завантаження',
  systems: 'Системи',
  panelSections: 'Розділи атласу',
  treeLabel: 'Системи та структури',
  expand: 'Розгорнути',
  collapse: 'Згорнути',
  show: 'Показати',
  hide: 'Сховати',
  showHidden: (n) => `Показати приховане (${n})`,
  isolate: 'Ізолювати',
  isolateSelectionHint: 'Показати лише вибране',
  isolateHint: 'Показати лише цю структуру',
  clearIsolation: 'Скасувати ізоляцію',
  isolatedStatus: 'Показано лише ізольоване',
  hideSelectionHint: 'Сховати все вибране',
  showSelectionHint: 'Показати все вибране знову',
  hideHint: 'Сховати цю структуру',
  focus: 'Центр',
  focusHint: 'Навести камеру на все вибране',
  zoomTo: 'Наблизити',
  zoomToHint: 'Навести камеру на цю структуру',
  close: 'Закрити',
  surroundingsDepth: 'Рівень оточення',
  surroundingsNoSelection: 'Спершу виберіть структуру',
  selectionOnly: 'Лише вибране',
  lessSurroundings: 'Менше оточення',
  moreSurroundings: 'Більше оточення',
  wholeBody: 'Усе тіло',
  surroundingsLevelOf: (level, total) => `Рівень оточення ${level} із ${total}`,
  surroundingsLevelShort: (level, total) => `Рівень ${level} із ${total}`,
  transparency: 'Прозорість оточення',
  transparencyNone: 'вимкнено',
  transparencyOn: (percent) => `Прозорість оточення: ${percent}%`,
  transparencyOff: 'Прозорість оточення вимкнено',
  wholeSelection: 'Усе вибране',
  camera: 'Камера',
  views: 'Ракурс',
  view: { anterior: 'Спереду', posterior: 'Ззаду', left: 'Ліворуч', right: 'Праворуч', superior: 'Зверху', inferior: 'Знизу' },
  zoomIn: 'Збільшити',
  zoomOut: 'Зменшити',
  fitAll: 'Загальний вигляд',
  reset: 'Скинути',
  share: 'Поділитися',
  shareTitle: 'Посилання на цей вигляд',
  shareCopy: 'Копіювати',
  shareCopied: 'Посилання скопійовано',
  shareNative: 'Надіслати…',
  shareTooLarge: 'Цей вигляд завеликий для посилання. Можна зберегти його як JSON-файл.',
  shareDownloadJson: 'Завантажити JSON',
  shareUnavailable: 'Не вдалося сформувати посилання.',
  economy: 'Економний режим',
  economyHint: 'Спрощена геометрія, нижча роздільність і простіші ефекти. Системи не приховуються.',
  termLanguage: 'Мова',
  languageHint: 'Мова інтерфейсу й назв структур',
  latinToggle: 'Показувати латину',
  latinHint: 'Латинська назва — під назвою поточною мовою',
  settings: 'Налаштування',
  showStructuresPanel: 'Показати панель структур',
  hideStructuresPanel: 'Сховати панель структур',
  showInfoPanel: 'Показати панель вибраного',
  hideInfoPanel: 'Сховати панель вибраного',
  panelWidth: 'Ширина панелі структур',
  langNames: { uk: 'Українська', la: 'Latina', en: 'English', es: 'Español' },
  sexLabel: 'Анатомічна стать',
  sexMale: 'Чоловіча',
  sexFemale: 'Жіноча',
  sexMaleShort: 'Чол.',
  sexFemaleShort: 'Жін.',
  sexHint: 'Перемкнути чоловічу та жіночу анатомію',
  themeLabel: 'Тема оформлення',
  themeAuto: 'Авто',
  themeLight: 'Світла',
  themeDark: 'Темна',
  fullscreen: 'На весь екран',
  exitFullscreen: 'Вийти з повноекранного режиму',
  menu: 'Структури',
  info: 'Інформація',
  selectedCount: (n) => `Вибрано: ${n}`,
  nothingSelected: 'Нічого не вибрано',
  selectionEmptyHint: 'Виберіть структуру на моделі, у дереві або через пошук.',
  details: 'Докладніше',
  embedTitle: '3D-модель',
  embedStart: 'Показати 3D',
  embedStartLabel: (title) => `Показати 3D: ${title}`,
  embedOpen: 'Відкрити',
  embedOpenHint: 'Відкрити повний атлас на весь екран',
  clearSelection: 'Скасувати вибір',
  deselect: 'Зняти вибір',
  sources: 'Джерела та ліцензії',
  sourcesTitle: 'Джерела та ліцензії',
  sourcesIntro: 'Моделі та назви походять із наведених джерел; їхні ліцензії зберігаються і не замінюються ліцензією коду атласу.',
  licence: 'Ліцензія',
  author: 'Автори',
  source: 'Джерело',
  corrected: 'Виправлено в атласі',
  changes: 'Зміни',
  attribution: 'Атрибуція',
  permissionBasis: 'Підстава дозволу',
  audit: 'Аудит ліцензії',
  auditStatus: { pending: 'очікує перевірки', approved: 'підтверджено', rejected: 'відхилено' },
  included: 'включено',
  excluded: 'не включено',
  commercialUse: { allowed: 'дозволено', 'not-allowed': 'не дозволено', unknown: 'не підтверджено' },
  codeLicence: 'Код атласу',
  codeLicenceText:
    'Svitylo 3D Anatomy Atlas — CPAL-1.0. © 2026 authorOd. Ліцензія вимагає атрибуції Svitylo та надання вихідного коду у передбачених нею випадках. Вихідний код постачається з пакетом; зміни також підпадають під CPAL. Дані мають окремі ліцензії.',
  releaseDocuments: 'Документи релізу даних',
  progress: (loaded, total, mbLoaded, mbTotal) => `Завантаження: ${loaded} з ${total} файлів (${mbLoaded} з ${mbTotal} МБ)`,
  cancel: 'Скасувати',
  cancelled: 'Завантаження скасовано. Показано вже завантажену частину.',
  resume: 'Продовжити',
  retry: 'Повторити',
  dismiss: 'Закрити повідомлення',
  partialLoad: 'Частину файлів не вдалося завантажити.',
  sides: { left: 'лівий', right: 'правий', median: 'серединний', bilateral: 'обидва боки' },
  synonyms: 'Синоніми',
  path: 'Розташування в дереві',
  review: 'Перевірка',
  anatomyReview: 'Анатомічна перевірка',
  translationReview: 'Переклад',
  reviewStatus: { unreviewed: 'не перевірено', reviewed: 'перевірено', 'needs-correction': 'потребує виправлення' },
  draft: 'переклад не перевірено',
  draftLegend: 'переклад ще не перевірено фахівцем',
  draftSample: 'Назва',
  nameFallback: 'Української назви ще немає — показано англійську.',
  missingName: 'Назва відсутня',
  knownIssues: 'Відомі зауваження',
  gap: 'Геометрія відсутня в цьому релізі',
  gapReasons: {
    licence: 'не включено через ліцензійні обмеження джерела',
    missing: 'немає в джерелі даних',
    excluded: 'виключено з релізу',
  },
  geometry: 'Геометрія',
  reviewNotice:
    'Дані не пройшли повної незалежної анатомічної рецензії. «Не перевірено» не означає «помилково».',
  selected: (name) => `Вибрано: ${name}`,
  deselected: (name) => `Знято вибір: ${name}`,
  selectionCleared: 'Вибір знято',
  viewportLabel: '3D-перегляд. Стрілки — обертання, Shift+стрілки — зсув, + і − — масштаб, F — центр на вибраному, Esc — скасувати вибір.',
  webgl2Title: 'WebGL2 недоступний',
  webgl2Text: 'Цей браузер або пристрій не підтримує WebGL2, тому 3D-перегляд неможливий. Дерево структур, пошук і назви доступні.',
  contextLostTitle: 'Графічний контекст втрачено',
  contextLostText: 'Вигляд збережено. Відновлення може знову завантажити дані в пам’ять відеокарти.',
  restore: 'Відновити',
  brandLabel: 'Svitylo — відкрити сайт у новій вкладці',
  errors: {
    MANIFEST_UNAVAILABLE: 'Не вдалося завантажити метадані атласу.',
    MANIFEST_INVALID: 'Метадані атласу пошкоджені або мають неправильний формат.',
    SCHEMA_UNSUPPORTED: 'Ця версія даних не підтримується бібліотекою.',
    DATA_URL_INVALID: 'Неправильна адреса даних атласу.',
    DATA_VERSION_UNAVAILABLE: 'Потрібна версія даних недоступна на цьому сайті.',
    DATA_MISMATCH: 'Посилання створене для інших даних.',
    FILE_UNAVAILABLE: 'Файл моделі недоступний.',
    FILE_INTEGRITY: 'Файл моделі пошкоджений (контрольна сума не збігається).',
    FORMAT_UNSUPPORTED: 'Файл моделі має непідтримуваний формат.',
    UNKNOWN_ID: 'Структуру не знайдено.',
    STATE_INVALID: 'Посилання містить неправильний стан вигляду.',
    STATE_MALFORMED: 'Посилання пошкоджене.',
    STATE_TOO_LARGE: 'Стан вигляду завеликий.',
    STATE_UNSUPPORTED_VERSION: 'Посилання створене новішою версією атласу.',
    WEBGL2_UNAVAILABLE: 'WebGL2 недоступний.',
    CONTEXT_LOST: 'Графічний контекст втрачено.',
  },
  errorGeneric: 'Сталася помилка.',
  unknownIdsInLink: (ids) => `Посилання містить структури, яких немає в цих даних: ${ids}`,
  otherVersion: (version) => `Показано дані версії ${version}, з якою створено посилання.`,
  modeToolbar: 'Інструменти препарування',
  modeSelect: 'Вибір',
  modeSelectHint: 'Натисніть для вибору або двічі для наближення',
  modeFade: 'Приглушити',
  modeFadeHint: 'Натисніть на структуру, щоб зробити її напівпрозорою',
  modeHide: 'Препарувати',
  modeHideHint: 'Натисніть на структуру, щоб сховати її шар за шаром',
  undoDissect: 'Скасувати дію',
  restoreAll: 'Показати все',
  fade: 'Приглушити',
  unfade: 'Зробити непрозорим',
  crossSection: 'Анатомічний зріз',
  crossSectionHint: 'Площини 3D-зрізу для огляду внутрішніх структур',
  planeSagittal: 'Сагітальна (X)',
  planeAxial: 'Аксіальна / Поперечна (Y)',
  planeCoronal: 'Корональна / Фронтальна (Z)',
  planeFrom: 'Від',
  planeTo: 'До',
  resetPlanes: 'Скинути зрізи',
  systemsDock: 'Шари систем',
  quickStart: 'Швидкий старт за системою',
  toggleSystemHint: (name, active) => (active ? `Сховати систему: ${name}` : `Показати систему: ${name}`),
  isolateSystem: 'Ізолювати систему',
  tabTree: 'Структури',
  tabPins: 'Закладки',
  tabSaved: 'Збережене',
  tabQuiz: '3D-тест',
  pinsEmpty: 'Поки немає закладок. Натисніть значок закладки на картці структури для швидкого доступу.',
  pinAdd: 'Додати в закладки',
  pinRemove: 'Видалити із закладок',
  clearPins: 'Очистити закладки',
  systemLabel: 'Система',
  laterality: 'Латеральність',
  kindLabels: { system: 'Система', group: 'Анатомічна група', structure: 'Структура' },
  substructures: (n) => `Підструктури (${n})`,
  attachments: 'Місця прикріплення',
  showAttachments: 'Показати прикріплення',
  compassLabel: 'Анатомічна орієнтація',
  axisShort: { anterior: 'П', posterior: 'З', left: 'Л', right: 'Пр', superior: 'В', inferior: 'Н' },
  quizTitle: '3D-тест з анатомії',
  quizModeIdentify: 'Визначити виділене',
  quizModeLocate: 'Знайти на 3D-моделі',
  quizSystem: 'Система для тесту',
  quizAllSystems: 'Усе тіло',
  quizStart: 'Почати тест',
  quizNext: 'Наступне питання',
  quizReveal: 'Показати відповідь',
  quizStop: 'Завершити',
  quizPromptIdentify: 'Яка структура виділена на 3D-моделі?',
  quizPromptLocate: (name) => `Знайдіть і натисніть на: ${name}`,
  quizCorrect: 'Правильно!',
  quizIncorrect: (answer) => `Неправильно. Правильна відповідь: ${answer}`,
  quizScore: (correct, total, streak) => `Рахунок: ${correct}/${total} · Серія: ${streak}`,
  quizHiddenMask: 'Структуру приховано (режим тесту)',
  quizLoading: 'Підготовка структури…',
  tabSystems: 'Системи',
  tabViews: 'Сцени',
  exploreParts: 'Деталі',
  backToSystems: 'Усі системи',
  addLayer: 'Додати',
  isolateLayer: 'Лише це',
  bodyRegionsTitle: 'Ділянки тіла',
  regionHeadNeck: 'Голова та шия',
  regionThorax: 'Грудна клітка',
  regionAbdomen: 'Живіт',
  regionPelvis: 'Таз',
  regionUpperLimb: 'Верхня кінцівка',
  regionLowerLimb: 'Нижня кінцівка',
  partsCount: (n) => `${n} груп`,
  treeVisibleOnly: 'Лише видимі',
  treeVisibleEmpty: 'За поточним фільтром немає видимих структур.',
  depthPeel: 'Шари',
  depthFull: 'Усе тіло',
  depthNoSuperficial: 'Без покривів і фасцій',
  depthDeepMuscles: 'Опорно-руховий',
  depthSkeletonOrgans: 'Скелет і органи',
  depthCore: 'Скелет і судини',
  labels3d: 'Мітки 3D',
  labels3dHint: 'Показувати плаваючі мітки над вибраними та збереженими структурами',
  savedViewPlaceholder: 'Назва сцени або препарування…',
  saveCurrentView: 'Зберегти',
  viewsEmpty: 'Немає збережених сцен. Налаштуйте 3D-вигляд і збережіть його тут для швидкого відкриття офлайн.',
  openView: 'Відкрити',
  deleteView: 'Видалити',
  drawMode: 'Малювання',
  drawHint: 'Малювати позначки поверх 3D-моделі',
  drawFreehand: 'Олівець',
  drawArrow: 'Стрілка',
  drawCircle: 'Коло',
  drawUndo: 'Крок назад',
  drawClear: 'Очистити',
  screenshot: 'Знімок',
  screenshotHint: 'Зберегти зображення PNG 3D-сцени',
  screenshotTitle: 'Знімок 3D-сцени',
  screenshotBgCurrent: 'Поточний фон',
  screenshotBgTransparent: 'Прозорий фон',
  screenshotIncludeOverlays: 'Включити 3D-мітки та нотатки',
  screenshotDownload: 'Завантажити PNG',
  studyMode: 'Режим навчання',
  studySummary: 'Опис',
  studyFunction: 'Функція',
  studyRelations: 'Анатомічні зв’язки',
  studyClinical: 'Клінічна примітка',
  tools: 'Інструменти',
  toolsHint: 'Мітки 3D, малювання та знімок екрана',
  infoTabStudy: 'Навчання',
  infoTabParts: 'Будова і деталі',
  modeActiveFade: 'Режим приглушення: торкніться структури',
  modeActiveHide: 'Режим препарування: торкніться структури, щоб сховати',
  modeDone: 'Готово',
  brandTitle: 'Anatomy 3D',
  brandSubtitle: 'Анатомічна студія',
  aboutApp: 'Про Anatomy 3D',
  offlineStatusLabel: 'Автономний режим',
  offlineStatusHint: '3D-моделі та довідник зберігаються локально',
  cameraReset: 'Скинути камеру',
  rotateLeft: 'Повернути ліворуч',
  rotateRight: 'Повернути праворуч',
  resetLayout: 'Скинути робочий простір',
  standardViews: 'Стандартні ракурси',
};

const en: UiStrings = {
  appLabel: '3D atlas of human anatomy',
  loading: 'Loading metadata…',
  loadAll: 'Load everything',
  loadAllHint: 'Loads the whole body at the current quality. You can also pick a system or structure in the tree or with search.',
  emptyTitle: 'No model loaded yet',
  emptyText: 'Pick a system or structure in the tree or with search — or load the whole body.',
  searchPlaceholder: 'Search a structure…',
  searchLabel: 'Search by name or synonym (Ukrainian, Spanish, Latin, English)',
  searchEmpty: 'No results',
  searchResults: (n) => `${n} results`,
  noGeometry: 'no geometry',
  notLoaded: 'not loaded',
  loadingShort: 'loading',
  failedShort: 'failed to load',
  systems: 'Systems',
  panelSections: 'Atlas sections',
  treeLabel: 'Systems and structures',
  expand: 'Expand',
  collapse: 'Collapse',
  show: 'Show',
  hide: 'Hide',
  showHidden: (n) => `Show hidden (${n})`,
  isolate: 'Isolate',
  isolateSelectionHint: 'Show only the selection',
  isolateHint: 'Show only this structure',
  clearIsolation: 'End isolation',
  isolatedStatus: 'Only the isolated structures are shown',
  hideSelectionHint: 'Hide the whole selection',
  showSelectionHint: 'Show the selection again',
  hideHint: 'Hide this structure',
  focus: 'Centre',
  focusHint: 'Point the camera at the whole selection',
  zoomTo: 'Zoom to',
  zoomToHint: 'Point the camera at this structure',
  close: 'Close',
  surroundingsDepth: 'Surroundings level',
  surroundingsNoSelection: 'Select a structure first',
  selectionOnly: 'Only the selection',
  lessSurroundings: 'Less surroundings',
  moreSurroundings: 'More surroundings',
  wholeBody: 'Whole body',
  surroundingsLevelOf: (level, total) => `Surroundings level ${level} of ${total}`,
  surroundingsLevelShort: (level, total) => `Level ${level} of ${total}`,
  transparency: 'Surroundings transparency',
  transparencyNone: 'off',
  transparencyOn: (percent) => `Surroundings transparency: ${percent}%`,
  transparencyOff: 'Surroundings transparency off',
  wholeSelection: 'Whole selection',
  camera: 'Camera',
  views: 'View',
  view: { anterior: 'Anterior', posterior: 'Posterior', left: 'Left', right: 'Right', superior: 'Superior', inferior: 'Inferior' },
  zoomIn: 'Zoom in',
  zoomOut: 'Zoom out',
  fitAll: 'Overall view',
  reset: 'Reset',
  share: 'Share',
  shareTitle: 'Link to this view',
  shareCopy: 'Copy',
  shareCopied: 'Link copied',
  shareNative: 'Send…',
  shareTooLarge: 'This view is too large for a link. You can save it as a JSON file.',
  shareDownloadJson: 'Download JSON',
  shareUnavailable: 'The link could not be created.',
  economy: 'Economy mode',
  economyHint: 'Simplified geometry, lower resolution and cheaper effects. Systems are not hidden.',
  termLanguage: 'Language',
  languageHint: 'Language of the interface and structure names',
  latinToggle: 'Show Latin names',
  latinHint: 'The Latin name goes under the name in the current language',
  settings: 'Settings',
  showStructuresPanel: 'Show the structures panel',
  hideStructuresPanel: 'Hide the structures panel',
  showInfoPanel: 'Show the selection panel',
  hideInfoPanel: 'Hide the selection panel',
  panelWidth: 'Width of the structures panel',
  langNames: { uk: 'Українська', la: 'Latina', en: 'English', es: 'Español' },
  sexLabel: 'Anatomical sex',
  sexMale: 'Male',
  sexFemale: 'Female',
  sexMaleShort: 'Male',
  sexFemaleShort: 'Female',
  sexHint: 'Switch between male and female anatomy',
  themeLabel: 'Appearance',
  themeAuto: 'Auto',
  themeLight: 'Light',
  themeDark: 'Dark',
  fullscreen: 'Fullscreen',
  exitFullscreen: 'Exit fullscreen',
  menu: 'Structures',
  info: 'Information',
  selectedCount: (n) => `Selected: ${n}`,
  nothingSelected: 'Nothing selected',
  selectionEmptyHint: 'Pick a structure on the model, in the tree or with search.',
  details: 'Details',
  embedTitle: '3D model',
  embedStart: 'Show 3D',
  embedStartLabel: (title) => `Show 3D: ${title}`,
  embedOpen: 'Open',
  embedOpenHint: 'Open the full atlas on the whole screen',
  clearSelection: 'Clear selection',
  deselect: 'Deselect',
  sources: 'Sources and licences',
  sourcesTitle: 'Sources and licences',
  sourcesIntro: 'Models and names come from the sources below; their licences are kept and are not replaced by the atlas code licence.',
  licence: 'Licence',
  author: 'Authors',
  source: 'Source',
  corrected: 'Corrected in this atlas',
  changes: 'Changes',
  attribution: 'Attribution',
  permissionBasis: 'Permission basis',
  audit: 'Licence audit',
  auditStatus: { pending: 'pending', approved: 'approved', rejected: 'rejected' },
  included: 'included',
  excluded: 'not included',
  commercialUse: { allowed: 'allowed', 'not-allowed': 'not allowed', unknown: 'not confirmed' },
  codeLicence: 'Atlas code',
  codeLicenceText:
    'Svitylo 3D Anatomy Atlas — CPAL-1.0. © 2026 authorOd. The licence requires Svitylo attribution and source availability in the circumstances it specifies. Source is included with the package; modifications remain subject to CPAL. Data has separate licences.',
  releaseDocuments: 'Data release documents',
  progress: (loaded, total, mbLoaded, mbTotal) => `Loading: ${loaded} of ${total} files (${mbLoaded} of ${mbTotal} MB)`,
  cancel: 'Cancel',
  cancelled: 'Loading cancelled. The part loaded so far is shown.',
  resume: 'Continue',
  retry: 'Retry',
  dismiss: 'Dismiss',
  partialLoad: 'Some files could not be loaded.',
  sides: { left: 'left', right: 'right', median: 'median', bilateral: 'both sides' },
  synonyms: 'Synonyms',
  path: 'Position in the tree',
  review: 'Review',
  anatomyReview: 'Anatomical review',
  translationReview: 'Translation',
  reviewStatus: { unreviewed: 'unreviewed', reviewed: 'reviewed', 'needs-correction': 'needs correction' },
  draft: 'unreviewed translation',
  draftLegend: 'translation not reviewed by an expert yet',
  draftSample: 'Name',
  nameFallback: 'No Ukrainian name yet — the English name is shown.',
  missingName: 'Name missing',
  knownIssues: 'Known issues',
  gap: 'No geometry in this release',
  gapReasons: { licence: 'not included because of source licence terms', missing: 'not in the source data', excluded: 'excluded from the release' },
  geometry: 'Geometry',
  reviewNotice: 'The data has not had a complete independent anatomical review. “Unreviewed” does not mean “wrong”.',
  selected: (name) => `Selected: ${name}`,
  deselected: (name) => `Deselected: ${name}`,
  selectionCleared: 'Selection cleared',
  viewportLabel: '3D view. Arrows rotate, Shift+arrows pan, + and − zoom, F centres on the selection, Esc clears the selection.',
  webgl2Title: 'WebGL2 is not available',
  webgl2Text: 'This browser or device does not support WebGL2, so the 3D view cannot be shown. The structure tree, search and names remain available.',
  contextLostTitle: 'Graphics context lost',
  contextLostText: 'The view is kept. Restoring may upload the data to the graphics memory again.',
  restore: 'Restore',
  brandLabel: 'Svitylo — open the website in a new tab',
  errors: {
    MANIFEST_UNAVAILABLE: 'The atlas metadata could not be loaded.',
    MANIFEST_INVALID: 'The atlas metadata is damaged or has a wrong format.',
    SCHEMA_UNSUPPORTED: 'This data version is not supported by the library.',
    DATA_URL_INVALID: 'The atlas data address is invalid.',
    DATA_VERSION_UNAVAILABLE: 'The required data version is not available on this site.',
    DATA_MISMATCH: 'The link was made for different data.',
    FILE_UNAVAILABLE: 'A model file is unavailable.',
    FILE_INTEGRITY: 'A model file is damaged (checksum mismatch).',
    FORMAT_UNSUPPORTED: 'A model file has an unsupported format.',
    UNKNOWN_ID: 'Structure not found.',
    STATE_INVALID: 'The link contains an invalid view state.',
    STATE_MALFORMED: 'The link is damaged.',
    STATE_TOO_LARGE: 'The view state is too large.',
    STATE_UNSUPPORTED_VERSION: 'The link was made by a newer version of the atlas.',
    WEBGL2_UNAVAILABLE: 'WebGL2 is not available.',
    CONTEXT_LOST: 'Graphics context lost.',
  },
  errorGeneric: 'Something went wrong.',
  unknownIdsInLink: (ids) => `The link references structures that are not in this data: ${ids}`,
  otherVersion: (version) => `Showing data version ${version}, which the link was made with.`,
  modeToolbar: 'Dissection tools',
  modeSelect: 'Select',
  modeSelectHint: 'Click to select or double-click to zoom in',
  modeFade: 'Fade',
  modeFadeHint: 'Click any structure to turn it translucent',
  modeHide: 'Dissect',
  modeHideHint: 'Click any structure to peel and hide it layer by layer',
  undoDissect: 'Undo',
  restoreAll: 'Show all',
  fade: 'Fade',
  unfade: 'Make opaque',
  crossSection: 'Cross-section',
  crossSectionHint: '3D clipping planes to inspect interior structures',
  planeSagittal: 'Sagittal (X)',
  planeAxial: 'Axial / Transverse (Y)',
  planeCoronal: 'Coronal / Frontal (Z)',
  planeFrom: 'Min',
  planeTo: 'Max',
  resetPlanes: 'Reset planes',
  systemsDock: 'System layers',
  quickStart: 'Quick start by system',
  toggleSystemHint: (name, active) => (active ? `Hide system: ${name}` : `Show system: ${name}`),
  isolateSystem: 'Isolate system',
  tabTree: 'Structures',
  tabPins: 'Bookmarks',
  tabSaved: 'Saved',
  tabQuiz: '3D Quiz',
  pinsEmpty: 'No bookmarks yet. Use the bookmark icon on any structure card to save quick access.',
  pinAdd: 'Add bookmark',
  pinRemove: 'Remove bookmark',
  clearPins: 'Clear bookmarks',
  systemLabel: 'System',
  laterality: 'Laterality',
  kindLabels: { system: 'System', group: 'Anatomical group', structure: 'Structure' },
  substructures: (n) => `Substructures (${n})`,
  attachments: 'Muscle attachments',
  showAttachments: 'Show attachments',
  compassLabel: 'Anatomical orientation',
  axisShort: { anterior: 'A', posterior: 'P', left: 'L', right: 'R', superior: 'S', inferior: 'I' },
  quizTitle: '3D Anatomy Quiz',
  quizModeIdentify: 'Identify highlighted',
  quizModeLocate: 'Locate in 3D',
  quizSystem: 'System scope',
  quizAllSystems: 'Whole body',
  quizStart: 'Start quiz',
  quizNext: 'Next question',
  quizReveal: 'Reveal answer',
  quizStop: 'End quiz',
  quizPromptIdentify: 'Which structure is highlighted on the 3D model?',
  quizPromptLocate: (name) => `Find and click: ${name}`,
  quizCorrect: 'Correct!',
  quizIncorrect: (answer) => `Not quite. Answer: ${answer}`,
  quizScore: (correct, total, streak) => `Score: ${correct}/${total} · Streak: ${streak}`,
  quizHiddenMask: 'Structure hidden (Quiz mode)',
  quizLoading: 'Preparing structure…',
  tabSystems: 'Systems',
  tabViews: 'Views',
  exploreParts: 'Browse parts',
  backToSystems: 'All systems',
  addLayer: 'Add layer',
  isolateLayer: 'Show only',
  bodyRegionsTitle: 'Body regions',
  regionHeadNeck: 'Head & Neck',
  regionThorax: 'Thorax',
  regionAbdomen: 'Abdomen',
  regionPelvis: 'Pelvis',
  regionUpperLimb: 'Upper Limb',
  regionLowerLimb: 'Lower Limb',
  partsCount: (n) => `${n} groups`,
  treeVisibleOnly: 'Visible only',
  treeVisibleEmpty: 'No visible structures match this filter.',
  depthPeel: 'Layers',
  depthFull: 'Full body',
  depthNoSuperficial: 'No skin / fascia',
  depthDeepMuscles: 'Musculoskeletal',
  depthSkeletonOrgans: 'Skeleton & organs',
  depthCore: 'Skeleton & vessels',
  labels3d: '3D Labels',
  labels3dHint: 'Show floating 3D callout labels on selected and bookmarked parts',
  savedViewPlaceholder: 'Name this view or dissection…',
  saveCurrentView: 'Save view',
  viewsEmpty: 'No saved views yet. Arrange a 3D scene and save it here for instant offline recall.',
  openView: 'Open',
  deleteView: 'Delete',
  drawMode: 'Draw',
  drawHint: 'Draw 2D annotations over the 3D scene',
  drawFreehand: 'Pen',
  drawArrow: 'Arrow',
  drawCircle: 'Circle',
  drawUndo: 'Undo stroke',
  drawClear: 'Clear',
  screenshot: 'Snapshot',
  screenshotHint: 'Export an HD PNG image of the 3D scene',
  screenshotTitle: '3D Snapshot',
  screenshotBgCurrent: 'Current background',
  screenshotBgTransparent: 'Transparent background',
  screenshotIncludeOverlays: 'Include 3D labels & annotations',
  screenshotDownload: 'Download PNG',
  studyMode: 'Study Mode',
  studySummary: 'Overview',
  studyFunction: 'Function',
  studyRelations: 'Anatomical relations',
  studyClinical: 'Clinical note',
  tools: 'Tools',
  toolsHint: '3D labels, whiteboard & PNG snapshot',
  infoTabStudy: 'Study',
  infoTabParts: 'Anatomy & parts',
  modeActiveFade: 'Fade mode: tap a structure to make it translucent',
  modeActiveHide: 'Dissect mode: tap a structure to hide it',
  modeDone: 'Done',
  brandTitle: 'Anatomy 3D',
  brandSubtitle: 'Anatomical Studio',
  aboutApp: 'About Anatomy 3D',
  offlineStatusLabel: 'Offline ready',
  offlineStatusHint: '3D models and anatomy database stored locally',
  cameraReset: 'Reset camera',
  rotateLeft: 'Rotate left',
  rotateRight: 'Rotate right',
  resetLayout: 'Reset workspace layout',
  standardViews: 'Standard views',
};

const es: UiStrings = {
  appLabel: 'Atlas 3D de anatomía humana',
  loading: 'Cargando metadatos…',
  loadAll: 'Cargar todo',
  loadAllHint: 'Carga todo el cuerpo con la calidad actual. También puede elegir un sistema o estructura en el árbol o mediante la búsqueda.',
  emptyTitle: 'Aún no se ha cargado ningún modelo',
  emptyText: 'Seleccione un sistema o estructura en el árbol o en la búsqueda — o cargue todo el cuerpo.',
  searchPlaceholder: 'Buscar una estructura…',
  searchLabel: 'Buscar por nombre o sinónimo (español, inglés, latín, ucraniano)',
  searchEmpty: 'Sin resultados',
  searchResults: (n) => (n === 1 ? '1 resultado' : `${n} resultados`),
  noGeometry: 'sin geometría',
  notLoaded: 'no cargado',
  loadingShort: 'cargando',
  failedShort: 'error al cargar',
  systems: 'Sistemas',
  panelSections: 'Secciones del atlas',
  treeLabel: 'Sistemas y estructuras',
  expand: 'Expandir',
  collapse: 'Contraer',
  show: 'Mostrar',
  hide: 'Ocultar',
  showHidden: (n) => `Mostrar ocultos (${n})`,
  isolate: 'Aislar',
  isolateSelectionHint: 'Mostrar solo la selección',
  isolateHint: 'Mostrar solo esta estructura',
  clearIsolation: 'Finalizar aislamiento',
  isolatedStatus: 'Solo se muestran las estructuras aisladas',
  hideSelectionHint: 'Ocultar toda la selección',
  showSelectionHint: 'Mostrar la selección de nuevo',
  hideHint: 'Ocultar esta estructura',
  focus: 'Centrar',
  focusHint: 'Apuntar la cámara a toda la selección',
  zoomTo: 'Acercar',
  zoomToHint: 'Apuntar la cámara a esta estructura',
  close: 'Cerrar',
  surroundingsDepth: 'Nivel de entorno',
  surroundingsNoSelection: 'Seleccione una estructura primero',
  selectionOnly: 'Solo la selección',
  lessSurroundings: 'Menos entorno',
  moreSurroundings: 'Más entorno',
  wholeBody: 'Todo el cuerpo',
  surroundingsLevelOf: (level, total) => `Nivel de entorno ${level} de ${total}`,
  surroundingsLevelShort: (level, total) => `Nivel ${level} de ${total}`,
  transparency: 'Transparencia del entorno',
  transparencyNone: 'desactivada',
  transparencyOn: (percent) => `Transparencia del entorno: ${percent}%`,
  transparencyOff: 'Transparencia del entorno desactivada',
  wholeSelection: 'Toda la selección',
  camera: 'Cámara',
  views: 'Vista',
  view: { anterior: 'Anterior', posterior: 'Posterior', left: 'Izquierda', right: 'Derecha', superior: 'Superior', inferior: 'Inferior' },
  zoomIn: 'Acercar',
  zoomOut: 'Alejar',
  fitAll: 'Vista general',
  reset: 'Restablecer',
  share: 'Compartir',
  shareTitle: 'Enlace a esta vista',
  shareCopy: 'Copiar',
  shareCopied: 'Enlace copiado',
  shareNative: 'Enviar…',
  shareTooLarge: 'Esta vista es demasiado grande para un enlace. Puede guardarla como archivo JSON.',
  shareDownloadJson: 'Descargar JSON',
  shareUnavailable: 'No se pudo crear el enlace.',
  economy: 'Modo ligero',
  economyHint: 'Geometría simplificada, menor resolución y efectos más ligeros. No se ocultan sistemas.',
  termLanguage: 'Idioma',
  languageHint: 'Idioma de la interfaz y de los nombres de las estructuras',
  latinToggle: 'Mostrar nombres en latín',
  latinHint: 'El nombre en latín aparece debajo del nombre en el idioma actual',
  settings: 'Configuración',
  showStructuresPanel: 'Mostrar el panel de estructuras',
  hideStructuresPanel: 'Ocultar el panel de estructuras',
  showInfoPanel: 'Mostrar el panel de selección',
  hideInfoPanel: 'Ocultar el panel de selección',
  panelWidth: 'Ancho del panel de estructuras',
  langNames: { uk: 'Українська', la: 'Latina', en: 'English', es: 'Español' },
  sexLabel: 'Sexo anatómico',
  sexMale: 'Hombre',
  sexFemale: 'Mujer',
  sexMaleShort: 'Hombre',
  sexFemaleShort: 'Mujer',
  sexHint: 'Cambiar entre anatomía masculina y femenina',
  themeLabel: 'Apariencia',
  themeAuto: 'Auto',
  themeLight: 'Claro',
  themeDark: 'Oscuro',
  fullscreen: 'Pantalla completa',
  exitFullscreen: 'Salir de pantalla completa',
  menu: 'Estructuras',
  info: 'Información',
  selectedCount: (n) => `Seleccionado: ${n}`,
  nothingSelected: 'Nada seleccionado',
  selectionEmptyHint: 'Seleccione una estructura en el modelo, en el árbol o mediante la búsqueda.',
  details: 'Detalles',
  embedTitle: 'Modelo 3D',
  embedStart: 'Mostrar 3D',
  embedStartLabel: (title) => `Mostrar 3D: ${title}`,
  embedOpen: 'Abrir',
  embedOpenHint: 'Abrir el atlas completo en pantalla completa',
  clearSelection: 'Limpiar selección',
  deselect: 'Deseleccionar',
  sources: 'Fuentes y licencias',
  sourcesTitle: 'Fuentes y licencias',
  sourcesIntro: 'Los modelos y los nombres proceden de las fuentes siguientes; sus licencias se conservan y no son sustituidas por la licencia del código del atlas.',
  licence: 'Licencia',
  author: 'Autores',
  source: 'Fuente',
  corrected: 'Corregido en este atlas',
  changes: 'Cambios',
  attribution: 'Atribución',
  permissionBasis: 'Base del permiso',
  audit: 'Auditoría de licencia',
  auditStatus: { pending: 'pendiente', approved: 'aprobado', rejected: 'rechazado' },
  included: 'incluido',
  excluded: 'no incluido',
  commercialUse: { allowed: 'permitido', 'not-allowed': 'no permitido', unknown: 'no confirmado' },
  codeLicence: 'Código del atlas',
  codeLicenceText:
    'Svitylo 3D Anatomy Atlas — CPAL-1.0. © 2026 authorOd. La licencia exige atribución a Svitylo y disponibilidad del código fuente en los casos que especifica. El código fuente se incluye con el paquete; las modificaciones siguen sujetas a CPAL. Los datos tienen licencias independientes.',
  releaseDocuments: 'Documentos de la versión de datos',
  progress: (loaded, total, mbLoaded, mbTotal) => `Cargando: ${loaded} de ${total} archivos (${mbLoaded} de ${mbTotal} MB)`,
  cancel: 'Cancelar',
  cancelled: 'Carga cancelada. Se muestra la parte cargada hasta ahora.',
  resume: 'Continuar',
  retry: 'Reintentar',
  dismiss: 'Cerrar aviso',
  partialLoad: 'No se pudieron cargar algunos archivos.',
  sides: { left: 'izquierdo', right: 'derecho', median: 'mediano', bilateral: 'ambos lados' },
  synonyms: 'Sinónimos',
  path: 'Posición en el árbol',
  review: 'Revisión',
  anatomyReview: 'Revisión anatómica',
  translationReview: 'Traducción',
  reviewStatus: { unreviewed: 'sin revisar', reviewed: 'revisado', 'needs-correction': 'requiere corrección' },
  draft: 'traducción sin revisar',
  draftLegend: 'traducción aún no revisada por un especialista',
  draftSample: 'Nombre',
  nameFallback: 'Aún no hay nombre en este idioma — se muestra el nombre en inglés.',
  missingName: 'Nombre no disponible',
  knownIssues: 'Incidencias conocidas',
  gap: 'Sin geometría en esta versión',
  gapReasons: {
    licence: 'no incluido por los términos de licencia de la fuente',
    missing: 'no está en los datos de origen',
    excluded: 'excluido de la versión',
  },
  geometry: 'Geometría',
  reviewNotice: 'Los datos no han pasado una revisión anatómica independiente completa. «Sin revisar» no significa «erróneo».',
  selected: (name) => `Seleccionado: ${name}`,
  deselected: (name) => `Deseleccionado: ${name}`,
  selectionCleared: 'Selección borrada',
  viewportLabel: 'Vista 3D. Flechas rotan, Shift+flechas desplazan, + y − acercan o alejan, F centra en la selección, Esc borra la selección.',
  webgl2Title: 'WebGL2 no está disponible',
  webgl2Text: 'Este navegador o dispositivo no es compatible con WebGL2, por lo que no se puede mostrar la vista 3D. El árbol de estructuras, la búsqueda y los nombres siguen disponibles.',
  contextLostTitle: 'Se perdió el contexto gráfico',
  contextLostText: 'La vista se conserva. Restaurar puede volver a subir los datos a la memoria gráfica.',
  restore: 'Restaurar',
  brandLabel: 'Svitylo — abrir el sitio web en una nueva pestaña',
  errors: {
    MANIFEST_UNAVAILABLE: 'No se pudieron cargar los metadatos del atlas.',
    MANIFEST_INVALID: 'Los metadatos del atlas están dañados o tienen un formato incorrecto.',
    SCHEMA_UNSUPPORTED: 'Esta versión de datos no es compatible con la biblioteca.',
    DATA_URL_INVALID: 'La dirección de datos del atlas no es válida.',
    DATA_VERSION_UNAVAILABLE: 'La versión de datos requerida no está disponible en este sitio.',
    DATA_MISMATCH: 'El enlace se creó para otros datos.',
    FILE_UNAVAILABLE: 'Un archivo del modelo no está disponible.',
    FILE_INTEGRITY: 'Un archivo del modelo está dañado (la suma de verificación no coincide).',
    FORMAT_UNSUPPORTED: 'Un archivo del modelo tiene un formato no compatible.',
    UNKNOWN_ID: 'Estructura no encontrada.',
    STATE_INVALID: 'El enlace contiene un estado de vista no válido.',
    STATE_MALFORMED: 'El enlace está dañado.',
    STATE_TOO_LARGE: 'El estado de vista es demasiado grande.',
    STATE_UNSUPPORTED_VERSION: 'El enlace fue creado por una versión más reciente del atlas.',
    WEBGL2_UNAVAILABLE: 'WebGL2 no está disponible.',
    CONTEXT_LOST: 'Se perdió el contexto gráfico.',
  },
  errorGeneric: 'Ocurrió un error.',
  unknownIdsInLink: (ids) => `El enlace hace referencia a estructuras que no están en estos datos: ${ids}`,
  otherVersion: (version) => `Mostrando la versión de datos ${version}, con la que se creó el enlace.`,
  modeToolbar: 'Herramientas de disección',
  modeSelect: 'Seleccionar',
  modeSelectHint: 'Clic para seleccionar o doble clic para acercar',
  modeFade: 'Desvanecer',
  modeFadeHint: 'Haga clic en una estructura para hacerla translúcida',
  modeHide: 'Disecar',
  modeHideHint: 'Haga clic en una estructura para ocultarla capa por capa',
  undoDissect: 'Deshacer',
  restoreAll: 'Mostrar todo',
  fade: 'Desvanecer',
  unfade: 'Opacar',
  crossSection: 'Corte anatómico',
  crossSectionHint: 'Planos de corte en 3D para inspeccionar el interior',
  planeSagittal: 'Sagital (X)',
  planeAxial: 'Axial / Transversal (Y)',
  planeCoronal: 'Coronal / Frontal (Z)',
  planeFrom: 'Desde',
  planeTo: 'Hasta',
  resetPlanes: 'Restablecer cortes',
  systemsDock: 'Capas por sistema',
  quickStart: 'Inicio rápido por sistema',
  toggleSystemHint: (name, active) => (active ? `Ocultar sistema: ${name}` : `Mostrar sistema: ${name}`),
  isolateSystem: 'Aislar sistema',
  tabTree: 'Estructuras',
  tabPins: 'Marcadores',
  tabSaved: 'Guardados',
  tabQuiz: 'Quiz 3D',
  pinsEmpty: 'Aún no tiene marcadores. Use el icono de marcador en cualquier tarjeta para guardar acceso rápido.',
  pinAdd: 'Guardar marcador',
  pinRemove: 'Quitar marcador',
  clearPins: 'Limpiar marcadores',
  systemLabel: 'Sistema',
  laterality: 'Lateralidad',
  kindLabels: { system: 'Sistema', group: 'Grupo anatómico', structure: 'Estructura' },
  substructures: (n) => `Subestructuras (${n})`,
  attachments: 'Inserciones musculares',
  showAttachments: 'Ver inserciones',
  compassLabel: 'Orientación anatómica',
  axisShort: { anterior: 'A', posterior: 'P', left: 'I', right: 'D', superior: 'S', inferior: 'Inf' },
  quizTitle: 'Evaluación anatómica 3D',
  quizModeIdentify: 'Identificar estructura',
  quizModeLocate: 'Localizar en 3D',
  quizSystem: 'Sistema a evaluar',
  quizAllSystems: 'Todo el cuerpo',
  quizStart: 'Iniciar pregunta',
  quizNext: 'Siguiente',
  quizReveal: 'Mostrar respuesta',
  quizStop: 'Finalizar',
  quizPromptIdentify: '¿Qué estructura está resaltada en el modelo 3D?',
  quizPromptLocate: (name) => `Encuentre y haga clic en: ${name}`,
  quizCorrect: '¡Correcto!',
  quizIncorrect: (answer) => `Incorrecto. Respuesta: ${answer}`,
  quizScore: (correct, total, streak) => `Puntuación: ${correct}/${total} · Racha: ${streak}`,
  quizHiddenMask: 'Estructura oculta (Modo Quiz)',
  quizLoading: 'Preparando estructura…',
  tabSystems: 'Sistemas',
  tabViews: 'Escenas',
  exploreParts: 'Ver partes',
  backToSystems: 'Todos los sistemas',
  addLayer: 'Añadir',
  isolateLayer: 'Solo esto',
  bodyRegionsTitle: 'Regiones corporales',
  regionHeadNeck: 'Cabeza y cuello',
  regionThorax: 'Tórax',
  regionAbdomen: 'Abdomen',
  regionPelvis: 'Pelvis',
  regionUpperLimb: 'Miembro superior',
  regionLowerLimb: 'Miembro inferior',
  partsCount: (n) => `${n} grupos`,
  treeVisibleOnly: 'Solo visibles',
  treeVisibleEmpty: 'No hay estructuras visibles en la escena con este filtro.',
  depthPeel: 'Capas',
  depthFull: 'Cuerpo completo',
  depthNoSuperficial: 'Sin piel ni fascias',
  depthDeepMuscles: 'Músculo-esquelético',
  depthSkeletonOrgans: 'Esqueleto y vísceras',
  depthCore: 'Esqueleto y vasos',
  labels3d: 'Etiquetas',
  labels3dHint: 'Mostrar etiquetas flotantes 3D sobre las piezas seleccionadas y guardadas',
  savedViewPlaceholder: 'Nombre de la escena o disección…',
  saveCurrentView: 'Guardar',
  viewsEmpty: 'Aún no hay escenas guardadas. Prepare una disección 3D y guárdela aquí para abrirla sin conexión.',
  openView: 'Abrir',
  deleteView: 'Eliminar',
  drawMode: 'Pizarra',
  drawHint: 'Dibujar anotaciones sobre la vista 3D',
  drawFreehand: 'Lápiz',
  drawArrow: 'Flecha',
  drawCircle: 'Círculo',
  drawUndo: 'Deshacer trazo',
  drawClear: 'Limpiar',
  screenshot: 'Captura',
  screenshotHint: 'Guardar imagen PNG en alta calidad de la escena 3D',
  screenshotTitle: 'Captura de imagen 3D',
  screenshotBgCurrent: 'Fondo actual',
  screenshotBgTransparent: 'Fondo transparente',
  screenshotIncludeOverlays: 'Incluir etiquetas 3D y anotaciones',
  screenshotDownload: 'Descargar PNG',
  studyMode: 'Modo Estudio',
  studySummary: 'Resumen anatómico',
  studyFunction: 'Función principal',
  studyRelations: 'Relaciones anatómicas',
  studyClinical: 'Dato clínico',
  tools: 'Herramientas',
  toolsHint: 'Etiquetas 3D, pizarra y captura PNG',
  infoTabStudy: 'Estudio',
  infoTabParts: 'Anatomía y partes',
  modeActiveFade: 'Modo desvanecer: toque una pieza para hacerla translúcida',
  modeActiveHide: 'Modo disecar: toque una pieza para ocultarla',
  modeDone: 'Listo',
  brandTitle: 'Anatomy 3D',
  brandSubtitle: 'Estudio Anatómico',
  aboutApp: 'Acerca de Anatomy 3D',
  offlineStatusLabel: 'Modo sin conexión',
  offlineStatusHint: 'Modelos 3D y base anatómica almacenados localmente',
  cameraReset: 'Restablecer cámara',
  rotateLeft: 'Rotar izquierda',
  rotateRight: 'Rotar derecha',
  resetLayout: 'Restaurar espacio de trabajo',
  standardViews: 'Vistas estándar',
};

export const UI_STRINGS: Record<UiLang, UiStrings> = { uk, en, es };

export function resolveStrings(lang: UiLang, overrides?: Partial<UiStrings>): UiStrings {
  return { ...(UI_STRINGS[lang] ?? en), ...(overrides ?? {}) };
}
