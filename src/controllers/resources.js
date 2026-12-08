import { listPublishedResources } from '../models/resources.js';

export async function showResourceLibrary(req, res) {
    const resources = await listPublishedResources(req.session.userId);

    return res.render('resources', { resources });
}