const PRIVATE_V4 =
	/^(?:(?:10|127|0)\.(?:\d{1,3}\.){2}\d{1,3}|169\.254\.(?:\d{1,3}\.)\d{1,3}|192\.168\.(?:\d{1,3}\.)\d{1,3}|172\.(?:1[6-9]|2\d|3[01])\.(?:\d{1,3}\.)\d{1,3})$/;

export function isBlockedHost(host: string) {
	const normalized = host.toLowerCase();
	return (
		PRIVATE_V4.test(normalized) ||
		normalized === 'localhost' ||
		normalized.endsWith('.local') ||
		normalized.includes(':')
	);
}

export function encodePacket(type: number, stream: number, payload: Uint8Array) {
	const packet = new Uint8Array(5 + payload.length);
	packet[0] = type;
	new DataView(packet.buffer).setUint32(1, stream, true);
	packet.set(payload, 5);
	return packet;
}
