// Enforces account ownership or administrator access before file uploads.
const requireAccountAccess = (req, res, next) => {
    const isAdmin = req.user?.role === 'admin';
    const isSameUser = req.user?._id?.toString() === req.params.id;

    if (!isAdmin && !isSameUser) {
        return res.status(403).json("Error: Forbidden - Users can only update their own account");
    }

    return next();
};

module.exports = { requireAccountAccess };
