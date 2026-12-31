import { hash, verify } from '@node-rs/argon2';
import { createHash, randomBytes } from 'node:crypto';

export function hashPassword(password: string): Promise<string> {
	return hash(password);
}

export function verifyPassword(encoded: string, password: string): Promise<boolean> {
	return verify(encoded, password);
}

export function newToken(): string {
	return randomBytes(32).toString('base64url');
}
export function validToken(token: string): boolean {
	return (
		/^[A-Za-z0-9_-]{43}$/.test(token) &&
		Buffer.from(token, 'base64url').toString('base64url') === token
	);
}
export function tokenDigest(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}
