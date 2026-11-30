import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { encodePacket, isBlockedHost } from './protocol.ts';

const octet = fc.integer({ min: 0, max: 255 });
const privateIPv4 = fc.oneof(
	fc.tuple(fc.constant(10), octet, octet, octet),
	fc.tuple(fc.constant(127), octet, octet, octet),
	fc.tuple(fc.constant(0), octet, octet, octet),
	fc.tuple(fc.constant(169), fc.constant(254), octet, octet),
	fc.tuple(fc.constant(192), fc.constant(168), octet, octet),
	fc.tuple(fc.constant(172), fc.integer({ min: 16, max: 31 }), octet, octet)
).map((parts) => parts.join('.'));
const label = fc
	.array(fc.constantFrom(...'abcdefghijklmnopqrstuvwxyz0123456789'), { minLength: 1, maxLength: 24 })
	.map((characters) => characters.join(''));

describe('encodePacket', () => {
	it('round-trips every header and payload byte', () => {
		fc.assert(
			fc.property(fc.integer({ min: 0, max: 255 }), fc.integer({ min: 0, max: 0xffffffff }), fc.uint8Array(), (type, stream, payload) => {
				const encoded = encodePacket(type, stream, payload);
				expect(encoded).toHaveLength(payload.length + 5);
				expect(encoded[0]).toBe(type);
				expect(new DataView(encoded.buffer).getUint32(1, true)).toBe(stream);
				expect(encoded.subarray(5)).toEqual(payload);
			})
		);
	});
});

describe('isBlockedHost', () => {
	it('blocks every address in the private IPv4 ranges', () => {
		fc.assert(
			fc.property(privateIPv4, (host) => {
				expect(isBlockedHost(host)).toBe(true);
			})
		);
	});

	it('blocks local names and IPv6 addresses regardless of case', () => {
		fc.assert(
			fc.property(label, octet, (name, suffix) => {
				expect(isBlockedHost(`${name}.LOCAL`)).toBe(true);
				expect(isBlockedHost(`2001:db8::${suffix.toString(16)}`)).toBe(true);
			})
		);
		expect(isBlockedHost('LOCALHOST')).toBe(true);
	});

	it('allows ordinary public DNS names', () => {
		fc.assert(
			fc.property(label, (name) => {
				expect(isBlockedHost(`${name}.example.com`)).toBe(false);
			})
		);
	});
});
