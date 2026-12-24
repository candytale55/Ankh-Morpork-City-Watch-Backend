const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Readable, Writable } = require('node:stream');
const { createCloudinaryStorage } = require('../src/middlewares/file');

const handle = (storage, stream = Readable.from([Buffer.from('image')])) =>
    new Promise((resolve, reject) =>
        storage._handleFile({}, { stream }, (err, info) => err ? reject(err) : resolve(info))
    );

for (const folder of ['agentPortrait', 'userPortrait']) {
    test('Cloudinary storage preserves upload contract for ' + folder, async () => {
        let bytes = '';
        const sdk = { uploader: {
            upload_stream(options, cb) {
                assert.equal(options.folder, folder);
                assert.equal(options.resource_type, 'image');
                assert.deepEqual(options.allowed_formats, ['jpg', 'png', 'jpeg', 'gif', 'webp', 'jfif']);
                return new Writable({
                    write(chunk, encoding, done) { bytes += chunk.toString(); done(); },
                    final(done) {
                        cb(null, { secure_url: 'https://example.test/image', public_id: folder + '/id', bytes: 5 });
                        done();
                    }
                });
            }
        }};
        assert.deepEqual(await handle(createCloudinaryStorage(folder, sdk)), {
            path: 'https://example.test/image', filename: folder + '/id', size: 5
        });
        assert.equal(bytes, 'image');
    });
}

test('Cloudinary errors are passed to Multer', async () => {
    const sdk = { uploader: { upload_stream(options, cb) {
        return new Writable({ write(chunk, encoding, done) { done(); },
            final(done) { cb(new Error('upload rejected')); done(); } });
    }}};
    await assert.rejects(handle(createCloudinaryStorage('userPortrait', sdk)), /upload rejected/);
});

test('stream errors are passed to Multer', async () => {
    const sdk = { uploader: { upload_stream() {
        return new Writable({ write(chunk, encoding, done) { done(); } });
    }}};
    const stream = new Readable({ read() { this.destroy(new Error('broken stream')); } });
    await assert.rejects(handle(createCloudinaryStorage('userPortrait', sdk), stream), /broken stream/);
});

test('Multer cleanup destroys the same Cloudinary public ID', async () => {
    let removed;
    const sdk = { uploader: { async destroy(id) { removed = id; return { result: 'ok' }; } }};
    const storage = createCloudinaryStorage('agentPortrait', sdk);
    await new Promise((resolve, reject) => storage._removeFile({}, { filename: 'agentPortrait/id' },
        err => err ? reject(err) : resolve()));
    assert.equal(removed, 'agentPortrait/id');
});
