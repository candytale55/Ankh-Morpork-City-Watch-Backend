// Tests that public user registration accepts only the intended fields.
const assert = require('node:assert/strict');
const test = require('node:test');

const userModelPath = require.resolve('../src/api/models/User');
const caseModelPath = require.resolve('../src/api/models/Case');
const deleteFilePath = require.resolve('../src/utils/deleteFile');
const emailPath = require.resolve('../src/utils/sendResetPasswordEmail');

let constructorData;
let userToDelete;
let caseUpdateCall;
let shouldFailImageDeletion = false;

// Mimics the User model methods used by the registration controller.
function User(data) {
    constructorData = { ...data };
    Object.assign(this, data);
    this.save = async () => this;
}

User.findOne = async () => null;
User.findById = () => ({
    select: async () => userToDelete
});

require.cache[userModelPath] = { exports: User };
require.cache[caseModelPath] = {
    exports: {
        updateMany: async (...args) => {
            caseUpdateCall = args;
        }
    }
};
// Lets deletion tests simulate a Cloudinary cleanup failure.
const deleteFile = async () => {
    if (shouldFailImageDeletion) {
        throw new Error('Cloudinary file not found');
    }
};
require.cache[deleteFilePath] = { exports: { deleteFile } };
require.cache[emailPath] = { exports: { sendResetPasswordEmail: async () => {} } };

const { register, deleteUser, updateUser, login, forgotPassword } = require('../src/api/controllers/user.controller');

// Creates the minimal Express response object needed by the controller.
const createResponse = () => ({
    statusCode: null,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

test('register ignores role and case assignments supplied by the client', async () => {
    const res = createResponse();

    await register({
        body: {
            name: 'New User',
            email: ' New.User@Example.com ',
            password: 'secure-password',
            role: 'admin',
            assignedCases: ['case-id'],
            resetPasswordToken: 'malicious-token'
        }
    }, res);

    assert.equal(res.statusCode, 201);
    assert.deepEqual(constructorData, {
        name: 'New User',
        email: 'new.user@example.com',
        password: 'secure-password',
        role: 'user',
        assignedCases: []
    });
});

test('deletes the account and unlinks cases when Cloudinary cleanup fails', async () => {
    let accountWasDeleted = false;
    userToDelete = {
        image: 'https://res.cloudinary.com/demo/image/upload/v1/user.jpg',
        deleteOne: async () => {
            accountWasDeleted = true;
        }
    };
    caseUpdateCall = null;
    shouldFailImageDeletion = true;
    const originalWarn = console.warn;
    console.warn = () => {};

    try {
        const res = createResponse();
        await deleteUser({
            params: { id: 'user-id' },
            user: { _id: 'user-id', role: 'user' }
        }, res);

        assert.equal(res.statusCode, 200);
        assert.equal(accountWasDeleted, true);
        assert.deepEqual(caseUpdateCall, [
            { assignedTo: 'user-id' },
            { $pull: { assignedTo: 'user-id' } }
        ]);
    } finally {
        shouldFailImageDeletion = false;
        console.warn = originalWarn;
    }
});

// Profile edits must not bypass the dedicated role, password or assignment routes.
test('updates only public profile fields and the uploaded image', async (t) => {
    let receivedUpdate;
    t.mock.method(User, 'findById', () => ({
        select: async () => ({ image: 'old-image' })
    }));
    User.findByIdAndUpdate = (id, data, options) => {
        receivedUpdate = { id, data, options };
        return { select: async () => ({ _id: id, ...data }) };
    };
    t.after(() => { delete User.findByIdAndUpdate; });

    const res = createResponse();
    await updateUser({
        params: { id: 'user-id' },
        user: { _id: 'user-id', role: 'user' },
        body: {
            name: 'Updated name',
            email: ' User@Example.com ',
            password: 'unsafe',
            assignedCases: ['case-id'],
            resetPasswordToken: 'untrusted',
            resetPasswordExpires: '2099-01-01',
            image: 'untrusted-url',
            $set: { role: 'admin' }
        },
        file: { path: 'new-image' }
    }, res);

    assert.equal(res.statusCode, 200);
    assert.deepEqual(receivedUpdate, {
        id: 'user-id',
        data: { name: 'Updated name', email: 'user@example.com', image: 'new-image' },
        options: { new: true, runValidators: true }
    });
});

test('login and password recovery look up normalized email addresses', async (t) => {
    const lookups = [];
    t.mock.method(User, 'findOne', async (query) => {
        lookups.push(query);
        return null;
    });
    const loginResponse = createResponse();
    await login({ body: { email: ' User@Example.com ', password: 'test-password' } }, loginResponse);
    assert.equal(loginResponse.statusCode, 400);

    const resetResponse = createResponse();
    await forgotPassword({ body: { email: ' User@Example.com ' } }, resetResponse);
    assert.equal(resetResponse.statusCode, 200);
    assert.deepEqual(lookups, [
        { email: 'user@example.com' },
        { email: 'user@example.com' }
    ]);
});

test('rejects non-string and blank emails without running account lookups', async (t) => {
    let calls = 0;
    t.mock.method(User, 'findOne', async () => { calls++; return null; });
    for (const email of [{ $ne: null }, '   ']) {
        const loginResponse = createResponse();
        await login({ body: { email, password: 'test-password' } }, loginResponse);
        assert.equal(loginResponse.statusCode, 400);
        const resetResponse = createResponse();
        await forgotPassword({ body: { email } }, resetResponse);
        assert.equal(resetResponse.statusCode, 400);
    }
    assert.equal(calls, 0);
});

test('profile update rejects blank email before writing to the database', async (t) => {
    t.mock.method(User, 'findById', () => ({ select: async () => ({ _id: 'user-id' }) }));
    const res = createResponse();
    await updateUser({
        params: { id: 'user-id' },
        user: { _id: 'user-id', role: 'user' },
        body: { email: '   ' }
    }, res);
    assert.equal(res.statusCode, 400);
    assert.match(res.body, /Email is required/);
});
