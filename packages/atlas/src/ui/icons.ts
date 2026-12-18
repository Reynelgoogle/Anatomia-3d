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
import { svg, type SVGTemplateResult } from 'lit';

const icon = (paths: SVGTemplateResult) =>
  svg`<svg class="icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${paths}</svg>`;

export const icons = {
  brandMark: svg`<svg class="icon brand-mark" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none">
    <path d="M12 2.5 20 7v10l-8 4.5L4 17V7l8-4.5Z" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"></path>
    <path d="M12 2.5v19M4 7l8 4.5L20 7" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"></path>
    <circle cx="12" cy="11.5" r="2.6" fill="#35A7D8" stroke="#36B9E8" stroke-width="1.2"></circle>
  </svg>`,
  menu: icon(svg`<line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line>`),
  search: icon(svg`<circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.5" y2="16.5"></line>`),
  eye: icon(svg`<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"></path><circle cx="12" cy="12" r="3"></circle>`),
  eyeOff: icon(svg`<path d="M3 3l18 18"></path><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a17.6 17.6 0 0 1-3.2 4.2"></path><path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"></path><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"></path>`),
  eyeAdd: icon(svg`<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" stroke-dasharray="3 3"></path><line x1="12" y1="9" x2="12" y2="15"></line><line x1="9" y1="12" x2="15" y2="12"></line>`),
  chevronRight: icon(svg`<polyline points="9 6 15 12 9 18"></polyline>`),
  chevronDown: icon(svg`<polyline points="6 9 12 15 18 9"></polyline>`),
  chevronUp: icon(svg`<polyline points="6 15 12 9 18 15"></polyline>`),
  minus: icon(svg`<line x1="5" y1="12" x2="19" y2="12"></line>`),
  plus: icon(svg`<line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>`),
  close: icon(svg`<line x1="6" y1="6" x2="18" y2="18"></line><line x1="18" y1="6" x2="6" y2="18"></line>`),
  share: icon(svg`<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"></line><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"></line>`),
  reset: icon(svg`<path d="M3 12a9 9 0 1 0 3-6.7"></path><polyline points="3 3 3 9 9 9"></polyline>`),
  cameraReset: icon(svg`<path d="M3 12a9 9 0 1 0 3-6.7"></path><polyline points="3 3 3 8.5 8.5 8.5"></polyline><circle cx="12" cy="12" r="2.2"></circle>`),
  workspaceReset: icon(svg`<rect x="3" y="4" width="18" height="16" rx="2"></rect><line x1="9" y1="4" x2="9" y2="20"></line><line x1="15" y1="4" x2="15" y2="20"></line>`),
  fullscreen: icon(svg`<polyline points="4 9 4 4 9 4"></polyline><polyline points="15 4 20 4 20 9"></polyline><polyline points="20 15 20 20 15 20"></polyline><polyline points="9 20 4 20 4 15"></polyline>`),
  exitFullscreen: icon(svg`<polyline points="9 4 9 9 4 9"></polyline><polyline points="20 9 15 9 15 4"></polyline><polyline points="15 20 15 15 20 15"></polyline><polyline points="4 15 9 15 9 20"></polyline>`),
  focus: icon(svg`<circle cx="12" cy="12" r="3"></circle><path d="M3 8V5a2 2 0 0 1 2-2h3M16 3h3a2 2 0 0 1 2 2v3M21 16v3a2 2 0 0 1-2 2h-3M8 21H5a2 2 0 0 1-2-2v-3"></path>`),
  zoomIn: icon(svg`<circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.5" y2="16.5"></line><line x1="11" y1="8" x2="11" y2="14"></line><line x1="8" y1="11" x2="14" y2="11"></line>`),
  zoomOut: icon(svg`<circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.5" y2="16.5"></line><line x1="8" y1="11" x2="14" y2="11"></line>`),
  cube: icon(svg`<path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z"></path><polyline points="3.5 7 12 11.5 20.5 7"></polyline><line x1="12" y1="11.5" x2="12" y2="21.5"></line>`),
  ghost: icon(svg`<rect x="3" y="3" width="13" height="13" rx="2" opacity="0.5"></rect><rect x="8" y="8" width="13" height="13" rx="2"></rect>`),
  isolate: icon(svg`<circle cx="12" cy="12" r="4"></circle><circle cx="12" cy="12" r="9" stroke-dasharray="2 3"></circle>`),
  info: icon(svg`<circle cx="12" cy="12" r="9"></circle><line x1="12" y1="11" x2="12" y2="16"></line><circle cx="12" cy="7.5" r="0.6" fill="currentColor"></circle>`),
  book: icon(svg`<path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5A2.5 2.5 0 0 0 4 21.5z"></path><path d="M4 19.5V21.5"></path><line x1="8" y1="7" x2="16" y2="7"></line>`),
  download: icon(svg`<path d="M12 3v12"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="4" y1="20" x2="20" y2="20"></line>`),
  layersAll: icon(svg`<polygon points="12 3 21 8 12 13 3 8 12 3"></polygon><polyline points="3 13 12 18 21 13"></polyline><polyline points="3 17.5 12 22 21 17.5"></polyline>`),
  rotateLeft: icon(svg`<path d="M4 12a8 8 0 1 0 2.3-5.7"></path><polyline points="4 3 4 8 9 8"></polyline>`),
  rotateRight: icon(svg`<path d="M20 12a8 8 0 1 1-2.3-5.7"></path><polyline points="20 3 20 8 15 8"></polyline>`),
  panelLeftClose: icon(svg`<path d="M8 10 6 12l2 2M11 5v14m-7 0h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z"></path>`),
  panelLeftOpen: icon(svg`<path d="m6 10 2 2-2 2M11 5v14m-7 0h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z"></path>`),
  panelRightClose: icon(svg`<g transform="matrix(-1 0 0 1 24 0)"><path d="M8 10 6 12l2 2M11 5v14m-7 0h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z"></path></g>`),
  panelRightOpen: icon(svg`<g transform="matrix(-1 0 0 1 24 0)"><path d="m6 10 2 2-2 2M11 5v14m-7 0h16a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1Z"></path></g>`),
  settings: icon(svg`<circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>`),
  fit: icon(svg`<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"></path><rect x="8.5" y="8.5" width="7" height="7" rx="1.5"></rect>`),
  warning: icon(svg`<path d="M12 3l10 18H2z"></path><line x1="12" y1="10" x2="12" y2="14"></line><circle cx="12" cy="17.5" r="0.6" fill="currentColor"></circle>`),
  globe: icon(svg`<circle cx="12" cy="12" r="9"></circle><ellipse cx="12" cy="12" rx="4" ry="9"></ellipse><line x1="3" y1="12" x2="21" y2="12"></line>`),
  pointer: icon(svg`<path d="M5 3l14 8.5-6.2 1.9L10.3 20z"></path>`),
  dissect: icon(svg`<path d="M18.5 3.5a2.1 2.1 0 0 1 3 3L9 19l-5 1.5L5.5 15.5z"></path><line x1="14" y1="8" x2="17" y2="11"></line>`),
  undo: icon(svg`<path d="M9 14L4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"></path>`),
  slice: icon(svg`<rect x="4" y="4" width="16" height="16" rx="2" stroke-dasharray="3 2"></rect><line x1="2" y1="12" x2="22" y2="12"></line><circle cx="12" cy="12" r="2.2" fill="currentColor"></circle>`),
  bookmark: icon(svg`<path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z"></path>`),
  bookmarkFilled: icon(svg`<path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1z" fill="currentColor"></path>`),
  quiz: icon(svg`<path d="M12 3L2 8.5 12 14l10-5.5z"></path><path d="M6 11.5v5c0 2 2.7 3.5 6 3.5s6-1.5 6-3.5v-5"></path><line x1="21" y1="9" x2="21" y2="16"></line>`),
  link: icon(svg`<path d="M10 13a5 5 0 0 0 7.5.5l2-2a5 5 0 0 0-7-7l-1.2 1.2"></path><path d="M14 11a5 5 0 0 0-7.5-.5l-2 2a5 5 0 0 0 7 7l1.2-1.2"></path>`),
  sysRegions: icon(svg`<circle cx="12" cy="5.5" r="2.5"></circle><path d="M8 10h8l1 5.5-2 .5v5H9v-5l-2-.5z"></path>`),
  sysMuscular: icon(svg`<path d="M6 17c1-4 3-9 6-9s5 5 6 9"></path><path d="M8.5 17c.5-3 2-6 3.5-6s3 3 3.5 6"></path><path d="M6 17c2 2 10 2 12 0"></path>`),
  sysSkeletal: icon(svg`<path d="M7.5 4a2.5 2.5 0 0 0 0 5H9v6H7.5a2.5 2.5 0 0 0 0 5 2.5 2.5 0 0 0 2.5-2h4a2.5 2.5 0 0 0 2.5 2 2.5 2.5 0 0 0 0-5H15V9h1.5a2.5 2.5 0 0 0 0-5 2.5 2.5 0 0 0-2.5 2h-4A2.5 2.5 0 0 0 7.5 4z"></path>`),
  sysJoints: icon(svg`<circle cx="12" cy="12" r="3"></circle><path d="M12 3v5M12 16v5M7 6l3 3M14 15l3 3"></path>`),
  sysCardio: icon(svg`<path d="M12 20s-6.5-4.4-8-8.5C2.8 8.3 4.8 5 8 5c2 0 3.3 1.1 4 2.4C12.7 6.1 14 5 16 5c3.2 0 5.2 3.3 4 6.5C18.5 15.6 12 20 12 20z"></path>`),
  sysVisceral: icon(svg`<path d="M8 4v4c0 2.2-3 2.5-3 6a4 4 0 0 0 4 4h1v-3"></path><path d="M16 4v4c0 2.2 3 2.5 3 6a4 4 0 0 1-4 4h-1"></path><circle cx="12" cy="12" r="2.2"></circle>`),
  sysNervous: icon(svg`<path d="M9.5 4.5a3.5 3.5 0 0 0-3 5.3A3.5 3.5 0 0 0 9 16h3V4.5z"></path><path d="M14.5 4.5a3.5 3.5 0 0 1 3 5.3A3.5 3.5 0 0 1 15 16h-3V4.5z"></path><line x1="12" y1="16" x2="12" y2="21"></line>`),
  sysLymphoid: icon(svg`<circle cx="12" cy="6" r="2"></circle><circle cx="6.5" cy="15.5" r="2"></circle><circle cx="17.5" cy="15.5" r="2"></circle><path d="M12 8v4l-4 2.5M12 12l4 2.5"></path>`),
  sysInsertions: icon(svg`<circle cx="7" cy="7" r="2.5"></circle><circle cx="17" cy="17" r="2.5"></circle><line x1="9" y1="9" x2="15" y2="15" stroke-dasharray="2 2"></line>`),
  maleSymbol: icon(svg`<circle cx="10" cy="14" r="5"></circle><line x1="13.6" y1="10.4" x2="19" y2="5"></line><polyline points="14 5 19 5 19 10"></polyline>`),
  femaleSymbol: icon(svg`<circle cx="12" cy="9" r="5"></circle><line x1="12" y1="14" x2="12" y2="21"></line><line x1="9" y1="18" x2="15" y2="18"></line>`),
  grid: icon(svg`<rect x="3" y="3" width="8" height="8" rx="1.5"></rect><rect x="13" y="3" width="8" height="8" rx="1.5"></rect><rect x="3" y="13" width="8" height="8" rx="1.5"></rect><rect x="13" y="13" width="8" height="8" rx="1.5"></rect>`),
  chevronLeft: icon(svg`<polyline points="15 6 9 12 15 18"></polyline>`),
  tag3d: icon(svg`<path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path><circle cx="7" cy="7" r="1.5" fill="currentColor"></circle>`),
  camera: icon(svg`<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path><circle cx="12" cy="13" r="4"></circle>`),
  pen: icon(svg`<path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"></path>`),
  arrowTool: icon(svg`<line x1="5" y1="19" x2="19" y2="5"></line><polyline points="10 5 19 5 19 14"></polyline>`),
  circleTool: icon(svg`<circle cx="12" cy="12" r="8"></circle>`),
  trash: icon(svg`<polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>`),
  sceneSave: icon(svg`<rect x="3" y="4" width="18" height="16" rx="2"></rect><circle cx="12" cy="12" r="3"></circle><line x1="7" y1="8" x2="7.01" y2="8"></line>`),
  filterEye: icon(svg`<polygon points="3 5 21 5 14 13 14 19 10 21 10 13 3 5"></polygon>`),
  depthPeel: icon(svg`<polygon points="12 2 22 7 12 12 2 7 12 2"></polygon><polyline points="2 12 12 17 22 12"></polyline><polyline points="2 17 12 22 22 17"></polyline>`),
  tools: icon(svg`<line x1="4" y1="21" x2="4" y2="14"></line><line x1="4" y1="10" x2="4" y2="3"></line><line x1="12" y1="21" x2="12" y2="12"></line><line x1="12" y1="8" x2="12" y2="3"></line><line x1="20" y1="21" x2="20" y2="16"></line><line x1="20" y1="12" x2="20" y2="3"></line><line x1="1" y1="14" x2="7" y2="14"></line><line x1="9" y1="8" x2="15" y2="8"></line><line x1="17" y1="16" x2="23" y2="16"></line>`),
};

export const SYSTEM_ICONS: Record<string, ReturnType<typeof icon>> = {
  regions: icons.sysRegions,
  muscular: icons.sysMuscular,
  skeletal: icons.sysSkeletal,
  joints: icons.sysJoints,
  cardiovascular: icons.sysCardio,
  visceral: icons.sysVisceral,
  nervous: icons.sysNervous,
  lymphoid: icons.sysLymphoid,
  insertions: icons.sysInsertions,
};

