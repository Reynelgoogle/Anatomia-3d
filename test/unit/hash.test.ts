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
 * WITHOUT WARRANTY OF ANY KIND, express or implied. See the License for the
 * specific language governing rights and limitations under the License.
 *
 * The Original Code is Svitylo 3D Anatomy Atlas.
 * The Original Developer is the Initial Developer.
 * The Initial Developer of the Original Code is authorOd.
 * All portions of the code written by authorOd are Copyright (c) 2026 authorOd.
 * All Rights Reserved.
 * Contributor(s): see the source history and accompanying copyright notices.
 */
import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyIntegrity } from '../../packages/atlas/src/core/util/hash.js';

const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

describe('verifyIntegrity', () => {
  it('accepts CRLF checkout bytes only when text normalization is enabled', async () => {
    const source = new TextEncoder().encode('{"key":"value"}\n');
    const checkout = new TextEncoder().encode('{"key":"value"}\r\n');

    await expect(verifyIntegrity(checkout, sha256(source), source.byteLength)).resolves.toBe(false);
    await expect(verifyIntegrity(checkout, sha256(source), source.byteLength, { allowCrLfNormalization: true })).resolves.toBe(true);
  });

  it('normalizes only when explicitly enabled and requires the declared size', async () => {
    const source = new Uint8Array([0x41, 0x0a, 0x42]);
    const altered = new Uint8Array([0x41, 0x0d, 0x0a, 0x42]);

    await expect(verifyIntegrity(altered, sha256(source), source.byteLength)).resolves.toBe(false);
    await expect(verifyIntegrity(altered, sha256(source), source.byteLength, { allowCrLfNormalization: true })).resolves.toBe(true);
    await expect(verifyIntegrity(altered, sha256(source), source.byteLength + 1, { allowCrLfNormalization: true })).resolves.toBe(false);
  });
});
