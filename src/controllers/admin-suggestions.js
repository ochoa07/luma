import {
    listApprovedSuggestions,
    publishSuggestion,
} from '../models/suggestions.js';
import { parseId } from '../utils/parse-id.js';

export async function showApprovedSuggestions(req, res) {
    const suggestions = await listApprovedSuggestions();

    return res.render('admin-suggestions', { suggestions });
}

export async function submitPublication(req, res) {
    const id = parseId(req.params.id);

    if (id === null) {
        return res.status(404).render('404');
    }

    const published = await publishSuggestion(id, req.session.userId);

    if (!published) {
        return res.status(409).render('error', {
            message: 'This suggestion is no longer available to publish. Return to the approved suggestions list and refresh it.',
        });
    }

    return res.redirect(303, '/admin/suggestions');
}