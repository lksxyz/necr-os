import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { findOS, formatMB, imageBytes, loadsInParts, osList, type RetroOS } from '#lib/os.ts';

describe('catalog data', () => {
	it('is not empty', () => {
		expect(osList.length).toBeGreaterThan(0);
	});

	it('has unique, URL-safe slugs', () => {
		const slugs = osList.map((os) => os.slug);
		expect(new Set(slugs).size).toBe(slugs.length);
		for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
	});

	it('uses a plausible integer release year', () => {
		for (const os of osList) {
			expect(Number.isInteger(os.year)).toBe(true);
			expect(os.year).toBeGreaterThanOrEqual(1970);
			expect(os.year).toBeLessThanOrEqual(2026);
		}
	});

	it('has an https source URL, and non-empty text fields without em dashes', () => {
		for (const os of osList) {
			expect(new URL(os.source).protocol).toBe('https:');
			for (const field of [os.name, os.maker, os.license, os.note, os.hint]) {
				expect(field.trim().length).toBeGreaterThan(0);
				expect(field).not.toContain('\u2014');
			}
		}
	});

	it('has valid boot media and split-image metadata', () => {
		for (const os of osList) {
			const { fda, cdrom, hda, bzimage } = os.boot;
			expect(fda ?? cdrom ?? hda ?? bzimage).toBeDefined();
			for (const img of [fda, cdrom, hda, bzimage]) if (img) expect(img.size).toBeGreaterThan(0);
			if (hda?.partSize !== undefined) {
				expect(Number.isInteger(hda.partSize)).toBe(true);
				expect(hda.partSize).toBeGreaterThan(0);
				expect(hda.partSize).toBeLessThanOrEqual(hda.size);
				expect(hda.size % hda.partSize).toBe(0);
				expect(hda.url).toMatch(/\/\.bin$/);
			}
			expect(os.boot.memoryMB).toBeGreaterThan(0);
		}
	});
});

describe('findOS', () => {
	it('returns the machine for every catalog slug', () => {
		for (const os of osList) expect(findOS(os.slug)).toBe(os);
	});

	it('returns undefined for any slug not in the catalog', () => {
		const known = new Set(osList.map((os) => os.slug));
		fc.assert(
			fc.property(fc.string(), (slug) => {
				fc.pre(!known.has(slug));
				expect(findOS(slug)).toBeUndefined();
			})
		);
	});
});

describe('imageBytes', () => {
	it('changes by exactly the size of a replaced boot image', () => {
		const medium = fc.constantFrom<'fda' | 'cdrom' | 'hda' | 'bzimage'>('fda', 'cdrom', 'hda', 'bzimage');
		fc.assert(
			fc.property(medium, fc.integer({ min: 1, max: 4_000_000_000 }), (key, bytes) => {
				const withoutImage: RetroOS = { ...osList[0], boot: { memoryMB: 1 } };
				const withImage: RetroOS = {
					...withoutImage,
					boot: { ...withoutImage.boot, [key]: { url: '/images/property.img', size: bytes } }
				};
				expect(imageBytes(withImage) - imageBytes(withoutImage)).toBe(bytes);
			})
		);
	});
});

describe('loadsInParts', () => {
	it('changes only when a hard disk gains a positive part size', () => {
		fc.assert(
			fc.property(fc.integer({ min: 1, max: 4_000_000_000 }), fc.integer({ min: 1, max: 4_000_000_000 }), (size, partSize) => {
				const whole: RetroOS = {
					...osList[0],
					boot: { memoryMB: 1, hda: { url: '/images/property.img', size } }
				};
				const split: RetroOS = { ...whole, boot: { ...whole.boot, hda: { ...whole.boot.hda!, partSize } } };
				expect(loadsInParts(whole)).toBe(false);
				expect(loadsInParts(split)).toBe(true);
			})
		);
	});
});

describe('formatMB', () => {
	it('prints a plain non-negative number within rounding distance of the true size', () => {
		fc.assert(
			fc.property(fc.integer({ min: 0, max: 4_000_000_000 }), (bytes) => {
				const text = formatMB(bytes);
				expect(text).toMatch(/^\d+(\.\d)?$/);
				const mb = bytes / 1048576;
				expect(Math.abs(Number(text) - mb)).toBeLessThanOrEqual(0.5);
			})
		);
	});

	it('is monotonic', () => {
		fc.assert(
			fc.property(fc.integer({ min: 0, max: 2_000_000_000 }), fc.integer({ min: 0, max: 2_000_000_000 }), (a, b) => {
				const [lo, hi] = a <= b ? [a, b] : [b, a];
				expect(Number(formatMB(lo))).toBeLessThanOrEqual(Number(formatMB(hi)));
			})
		);
	});
});
