// Configures Multer storage for uploading agent and user images to Cloudinary.
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const { pipeline } = require('node:stream');

const allowedFormats = ['jpg', 'png', 'jpeg', 'gif', 'webp', 'jfif'];

// Multer's storage-engine contract. Keep the existing file.path/file.filename
// fields used by the controllers and the original Cloudinary folders.
const createCloudinaryStorage = (folder, sdk = cloudinary) => ({
    _handleFile(req, file, callback) {
        let finished = false;
        const done = (err, info) => {
            if (finished) return;
            finished = true;
            callback(err, info);
        };
        try {
            const upload = sdk.uploader.upload_stream({
                folder,
                resource_type: 'image',
                allowed_formats: allowedFormats
            }, (err, result) => {
                if (err) return done(err);
                if (!result || !result.secure_url || !result.public_id) {
                    return done(new Error('Cloudinary returned incomplete upload metadata'));
                }
                done(null, {
                    path: result.secure_url,
                    filename: result.public_id,
                    size: result.bytes
                });
            });
            pipeline(file.stream, upload, err => {
                if (err) done(err);
            });
        } catch (err) {
            done(err);
        }
    },
    _removeFile(req, file, callback) {
        Promise.resolve()
            .then(() => sdk.uploader.destroy(file.filename))
            .then(() => callback(null), callback);
    }
});

const uploadAgent = multer({ storage: createCloudinaryStorage('agentPortrait') });
const uploadUser = multer({ storage: createCloudinaryStorage('userPortrait') });

module.exports = { uploadAgent, uploadUser, createCloudinaryStorage };
