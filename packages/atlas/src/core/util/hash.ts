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
/**
 * SHA-256 as lower-case hex, or `null` when Web Crypto is unavailable
 * (insecure origins); callers then rely on size checks only.
 */
export async function sha256Hex(bytes: Uint8Array): Promise<string | null> {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return null;
  const digest = new Uint8Array(await subtle.digest('SHA-256', bytes as Uint8Array<ArrayBuffer>));
  let hex = '';
  for (const b of digest) hex += b.toString(16).padStart(2, '0');
  return hex;
}

/**
 * Verifies file integrity. CRLF normalization is opt-in for text files affected by
 * Windows git-autocrlf. When Web Crypto is unavailable, falls back to the declared byte size.
 */
export async function verifyIntegrity(
  bytes: Uint8Array,
  expectedSha256: string,
  expectedBytes: number,
  options: { allowCrLfNormalization?: boolean } = {},
): Promise<boolean> {
  const digest = await sha256Hex(bytes);
  if (digest === null) return bytes.byteLength === expectedBytes;
  if (bytes.byteLength === expectedBytes && digest === expectedSha256) return true;
  if (!options.allowCrLfNormalization) return false;

  let hasCr = false;
  for (let i = 0; i < bytes.length; i++) {
    if (bytes[i] === 13) {
      hasCr = true;
      break;
    }
  }
  if (!hasCr) return false;
  const lf = new Uint8Array(bytes.length);
  let j = 0;
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]!;
    if (b === 13 && bytes[i + 1] === 10) continue;
    lf[j++] = b;
  }
  const normalized = lf.subarray(0, j);
  return normalized.byteLength === expectedBytes && (await sha256Hex(normalized)) === expectedSha256;
}
