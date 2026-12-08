import { listPublishedResources } from '../models/resources.js';

export async function showResourceLibrary(req, res) {
    const search = typeof req.query.search === 'string'
        ? req.query.search.trim()
        : '';

    if (search.length > 100) {
        return res.status(400).render('resources', {
            resources: [],
            search,
            searchError: 'Keep your search to 100 characters or fewer.',
        });
    }

    const resources = await listPublishedResources(
        req.session.userId,
        search
    );

    return res.render('resources', {
        resources,
        search,
        searchError: null,
    });
}