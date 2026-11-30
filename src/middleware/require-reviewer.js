import { findUserRoleById } from '../models/users.js';

export async function requireReviewer(req, res, next) {
    const role = await findUserRoleById(req.session.userId);

    if (role !== 'contributor' && role !== 'admin') {
        return res.status(403).render('error', {
            message: 'You don’t have access to the review queue.',
        });
    }

    return next();
}