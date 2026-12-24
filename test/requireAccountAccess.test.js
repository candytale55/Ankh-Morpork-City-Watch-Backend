const assert = require('node:assert/strict');
const test = require('node:test');
const { requireAccountAccess } = require('../src/middlewares/requireAccountAccess');

for (const [label, user, expected] of [
    ['account owner', { _id: 'target-id', role: 'user' }, true],
    ['administrator', { _id: 'admin-id', role: 'admin' }, true],
    ['another user', { _id: 'other-id', role: 'user' }, false],
    ['unauthenticated request', undefined, false]
]) {
    test(`account upload authorization: ${label}`, () => {
        let statusCode;
        let nextCalled = false;
        const res = {
            status(code) { statusCode = code; return this; },
            json() { return this; }
        };

        requireAccountAccess(
            { user, params: { id: 'target-id' } },
            res,
            () => { nextCalled = true; }
        );
        assert.equal(nextCalled, expected);
        assert.equal(statusCode, expected ? undefined : 403);
    });
}
