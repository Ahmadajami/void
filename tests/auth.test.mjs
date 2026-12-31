import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword, operatorLogin } from '../src/lib/server/auth/credentials.ts';
import { can, newSession, tokenDigest } from '../src/lib/server/auth/session.ts';

test('operator names cannot collide with phone identities', () => {
	assert.equal(operatorLogin(' Test.Owner '), 'test.owner');
	for (const name of ['+963123456', '12345', 'a', 'foo bar'])
		assert.equal(operatorLogin(name), null);
});
test('salted passwords preserve whitespace and Arabic', async () => {
	const value = ' كلمة مرور طويلة للاختبار ';
	const digest = await hashPassword(value);
	assert.notEqual(digest, await hashPassword(value));
	assert.ok(await verifyPassword(digest, value));
	assert.equal(await verifyPassword(digest, value.trim()), false);
	assert.equal(await verifyPassword('invalid', value), false);
	for (const password of ['short', 'a'.repeat(129)])
		await assert.rejects(hashPassword(password), RangeError);
});
test('distinct opaque tokens and absolute expiry', () => {
	for (const [kind, hours] of [
		['operator', 12],
		['member', 720]
	]) {
		const session = newSession(kind, new Date(0));
		assert.equal(session.expiresAt.getTime(), hours * 3600000);
		assert.equal(tokenDigest(session.token), session.tokenDigest);
		assert.notEqual(session.token, newSession(kind).token);
	}
});
test('permission changes take effect on the next context', () => {
	const actor = { accountId: 'test', role: 'staff', permissions: ['orders.process'] };
	assert.ok(can(actor, 'orders.process'));
	assert.ok(!can(actor, 'history.read'));
	assert.ok(!can({ ...actor, permissions: [] }, 'orders.process'));
	assert.ok(can({ ...actor, role: 'owner' }, 'history.read'));
	assert.ok(!can(null, 'history.read'));
});
