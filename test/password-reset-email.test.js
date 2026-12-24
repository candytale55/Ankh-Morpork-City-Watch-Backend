const { test } = require('node:test');
const assert = require('node:assert/strict');
const nodemailer = require('nodemailer');
const { sendResetPasswordEmail } = require('../src/utils/sendResetPasswordEmail');

test('password reset supports configured SMTP and Ethereal without disabling TLS verification', async t => {
    const keys = ['SMTP_HOST','SMTP_PORT','SMTP_USER','SMTP_PASS','SMTP_FROM','SMTP_SECURE'];
    const previous = Object.fromEntries(keys.map(k => [k, process.env[k]]));
    t.after(() => {
        for (const k of keys) {
            if (previous[k] === undefined) delete process.env[k];
            else process.env[k] = previous[k];
        }
    });
    for (const k of keys) delete process.env[k];
    const transports = [], messages = [];
    t.mock.method(nodemailer, 'createTestAccount', async () => ({
        user: 'test@example.test', pass: 'test', smtp: { host: 'smtp.ethereal.email', port: 587, secure: false }
    }));
    t.mock.method(nodemailer, 'createTransport', options => {
        transports.push(options);
        return { sendMail: async message => { messages.push(message); return {}; } };
    });
    t.mock.method(nodemailer, 'getTestMessageUrl', () => 'https://example.test/preview');
    const user = { name: 'Test User', email: 'user@example.test' };
    const resetUrl = 'https://example.test/reset';
    assert.equal(await sendResetPasswordEmail(user, resetUrl), 'https://example.test/preview');
    assert.equal(transports[0].host, 'smtp.ethereal.email');
    assert.notEqual(transports[0].tls?.rejectUnauthorized, false);
    assert.equal(messages[0].to, user.email);
    assert.ok(messages[0].text.includes(resetUrl));
    Object.assign(process.env, {
        SMTP_HOST: 'smtp.example.test', SMTP_PORT: '465', SMTP_USER: 'sender@example.test',
        SMTP_PASS: 'private-test', SMTP_SECURE: 'true', SMTP_FROM: 'from@example.test'
    });
    await sendResetPasswordEmail(user, resetUrl);
    assert.equal(transports[1].host, 'smtp.example.test');
    assert.equal(transports[1].secure, true);
    assert.equal(transports[1].port, 465);
    assert.ok(messages[1].from.includes('from@example.test'));
    assert.equal(nodemailer.createTestAccount.mock.callCount(), 1);
});
