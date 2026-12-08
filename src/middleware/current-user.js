import { findUserRoleById } from '../models/users.js';
import {
    countUnreadSuggestionUpdates,
} from '../models/suggestions.js';

export async function currentUser(req, res, next) {
    res.locals.currentUser = null;
    res.locals.unreadSuggestionCount = 0;

    if (req.session.userId) {
        const role = await findUserRoleById(req.session.userId);

        if (role) {
            res.locals.currentUser = {
                id: req.session.userId,
                firstName: req.session.firstName,
                role,
            };

            res.locals.unreadSuggestionCount =
                await countUnreadSuggestionUpdates(req.session.userId);
        }
    }

    return next();
}