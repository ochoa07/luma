import { findUserRoleById } from '../models/users.js';

export async function currentUser(req, res, next) {
    res.locals.currentUser = null;

    if (req.session.userId) {
        const role = await findUserRoleById(req.session.userId);

        if (role) {
            res.locals.currentUser = {
                id: req.session.userId,
                firstName: req.session.firstName,
                role,
            };
        }
    }

    return next();
}