import 'fake-indexeddb/auto';
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { deleteState, loadState, saveState, stateInfo } from './stateStore.ts';

const slug = fc.string({ minLength: 1, maxLength: 32 });
const buffer = fc.uint8Array({ maxLength: 8192 });

describe('saved states', () => {
	it('round-trips arbitrary binary states and reports their metadata', async () => {
		await fc.assert(
			fc.asyncProperty(slug, buffer, async (key, bytes) => {
				const before = Date.now();
				try {
					await saveState(key, bytes.slice().buffer as ArrayBuffer);
					const saved = await loadState(key);
					const info = await stateInfo(key);
					expect(saved).not.toBeNull();
					expect(new Uint8Array(saved!.buffer)).toEqual(bytes);
					expect(saved!.savedAt).toBeGreaterThanOrEqual(before);
					expect(saved!.savedAt).toBeLessThanOrEqual(Date.now());
					expect(info).toEqual({ savedAt: saved!.savedAt, size: bytes.byteLength });
				} finally {
					await deleteState(key);
				}
			}),
			{ numRuns: 50 }
		);
	});

	it('deletes one state without changing another', async () => {
		await fc.assert(
			fc.asyncProperty(fc.uniqueArray(slug, { minLength: 2, maxLength: 2 }), buffer, buffer, async ([first, second], a, b) => {
				try {
					await saveState(first, a.slice().buffer as ArrayBuffer);
					await saveState(second, b.slice().buffer as ArrayBuffer);
					await deleteState(first);
					expect(await loadState(first)).toBeNull();
					expect(new Uint8Array((await loadState(second))!.buffer)).toEqual(b);
				} finally {
					await deleteState(first);
					await deleteState(second);
				}
			}),
			{ numRuns: 25 }
		);
	});
});
